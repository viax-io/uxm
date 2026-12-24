import { useId, useRef, useState, type CSSProperties } from 'react';

import { hexToHsl, retintHue } from '@/lib/contrast';
import type { BrandConfig } from '@/lib/types';
import type { PreviewProps, PreviewShellContext, PreviewTranslate } from '@/previews/types';
import { flatShadowTokens, isShadowColorToken, shadowTokens, themeTokens, type ShadowToken, type ThemeToken } from '@/tokens';
import {
  Badge, ButtonGroup, ButtonPrimary, ButtonSecondary, ButtonTertiary, Card, Cluster,
  ColorInputPopover, Dialog, Disclosure, FormField, Icon, IconButton, InlineAction, Modal,
  ResponsiveGrid, SectionHeader, Select, Stack, Tabs, TextInput,
} from '@/ui';

import {
  ASSETS, FONT_OPTIONS, HEADING_CASE_OPTIONS, HEADING_TRACKING_OPTIONS, LINE_HEIGHT_OPTIONS, MEDIUM_WEIGHT_OPTIONS, MONO_FONT_OPTIONS, NUMERIC_FONT_OPTIONS, ROLES, SCALE_OPTIONS, WEIGHT_OPTIONS,
} from './brand-settings-options';

type TypeTab = 'body' | 'headings';

/** Dot marking a tab whose group holds a non-default value — a setting made on
 *  the hidden tab would otherwise leave no trace on this screen. Rides in
 *  `TabsOption.icon`, which Tabs renders as its own sibling span: a wrapper
 *  here would put a block box inside the label span, and `<button>`/`<span>`
 *  both take phrasing content only. */
const dirtyDot = (dirty: boolean) =>
  (dirty ? <Badge mode="dot" type="accent" aria-hidden /> : undefined);

type UploadKind = 'logo' | 'icon' | 'favicon';
type IdentityTab = 'light' | 'dark';

const ACCEPT_MAP: Record<UploadKind, string> = {
  logo: 'image/svg+xml,image/png,image/webp,image/jpeg',
  icon: 'image/svg+xml,image/png,image/webp',
  favicon: 'image/png,image/x-icon,image/vnd.microsoft.icon,image/svg+xml',
};

const BRAND_FIELD = (k: UploadKind, tab: IdentityTab) =>
  `${k}Url${tab === 'dark' ? 'Dark' : ''}` as const;
const REMOTE_KIND = (k: UploadKind, tab: IdentityTab) =>
  `${k}${tab === 'dark' ? 'Dark' : ''}`;

type Asset = (typeof ASSETS)[number];

/**
 * One asset row: preview frame, URL field, upload button. Three near-identical
 * blocks before this — the only differences are in ASSETS above.
 *
 * FormField's direct child is the `Cluster`, not the field, so its usual
 * `cloneElement` wiring can't reach the control — the id and the hint are
 * associated by hand below. The Cluster carries its OWN id so FormField skips
 * the injection (`childId ? {} : { id: controlId }`) and the field keeps sole
 * ownership of `fieldId`; two elements sharing it made `<label for>` resolve to
 * the Cluster and stopped the label focusing the field.
 */
function AssetRow({
  asset, tab, value, fallbackSrc, hint, uploading, onUrlChange, onPick, t,
}: {
  asset: Asset;
  /** Chrome translator, handed down from the shell — see PreviewTranslate. */
  t: PreviewTranslate;
  tab: IdentityTab;
  value: string;
  fallbackSrc?: string;
  hint: string;
  uploading: boolean;
  onUrlChange: (v: string) => void;
  onPick: (file: File) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  // Explicit id so the label and hint can be wired by hand: the control sits
  // inside a Cluster (preview + field + button share one row), and FormField's
  // cloneElement only reaches its DIRECT child. `fieldId` belongs to the input
  // alone — the Cluster takes `-row` so FormField does not inject a duplicate.
  const fieldId = useId();
  const src = value || fallbackSrc;
  return (
    <FormField label={t(asset.title)} hint={hint} htmlFor={fieldId}>
      <Cluster id={`${fieldId}-row`} gap={12} align="center">
        <Preview box={asset.box} dim={tab === 'dark'}>
          {src && (
            <PreviewImg
              key={src}
              src={src}
              alt={t('{asset} preview', { asset: t(asset.title) })}
              style={asset.imgStyle}
            />
          )}
        </Preview>
        {/* Stack, not `style` on TextInput: a clearable TextInput wraps itself
            in a `display:block` div, and TextInput forwards `style` to the
            inner <input> — so the flex has to go on something that IS the flex
            item. Stack stretches its child, which the input fills at 100%. */}
        <Stack gap={0} style={{ flex: 1, minWidth: 0 }}>
          <TextInput
            id={fieldId}
            aria-describedby={`${fieldId}-hint`}
            value={value}
            placeholder={fallbackSrc}
            onChange={(e) => onUrlChange(e.target.value)}
          />
        </Stack>
        {/* Not a UI control — the visible affordance is the button beside it. */}
        <input
          ref={fileRef}
          type="file"
          accept={ACCEPT_MAP[asset.kind]}
          hidden
          onChange={(e) => e.target.files?.[0] && onPick(e.target.files[0])}
        />
        <ButtonSecondary onClick={() => fileRef.current?.click()} disabled={uploading}>
          {uploading ? t('Uploading…') : t('Upload')}
        </ButtonSecondary>
      </Cluster>
    </FormField>
  );
}

/** The colour-format contract shared by the Identity brand-colour row and the
 *  expert token list — one definition so the two can never disagree about what
 *  a valid hex is. (`parseColor` also accepts 4/8-digit alpha forms; widen HERE
 *  if the editors ever should.) */
const isValidHex = (v: string) => /^#[0-9A-Fa-f]{6}$/.test(v) || /^#[0-9A-Fa-f]{3}$/.test(v);

/**
 * Identity-level brand colour — the one token promoted out of the expert list
 * (curated by the `identity` flag on the catalog, not a list here). Follows the
 * asset-row grammar: frame-sized swatch, field, action button on the right.
 *
 * Explicit commit: a popover pick or typed hex STAGES a draft, and only Apply
 * re-tints the accent ramp — in BOTH themes, without the expert list's confirm
 * modal, because here the button already is the confirmation. Undo is "Reset
 * palette", which clears every accent-group override in both themes.
 * The base is defined against LIGHT; dark derives via the hue re-tint.
 */
function BrandColorRow({ shell }: { shell: PreviewShellContext }) {
  const { brand, setBrand } = shell;
  // Chrome only. Specimen text (`$48.2K`, "Quarterly performance review") is
  // deliberately NOT translated — it shows where copy lands and at what size,
  // and a translated sample would imply the library picks a real app's wording.
  const t = shell.t ?? ((source: string) => source);
  const tToken = shell.tToken ?? ((name: string) => name);
  // Any `identity`-flagged token renders; only the accent one carries the ramp
  // retint. Silently requiring `group === 'accent'` here would make the catalog
  // flag a no-op with no signal for every other group.
  const token = themeTokens.find((tok) => tok.identity);
  const fansOut = token?.group === 'accent';
  const fieldId = useId();
  const [draft, setDraft] = useState<string | null>(null);
  if (!token) return null;

  const effective = (brand.tokens?.light?.[token.cssVar] ?? token.hex).toUpperCase();
  // The draft stays RAW: uppercasing the controlled value on each keystroke
  // makes React reset the caret to the end whenever `a` becomes `A` (measured),
  // garbling mid-string edits. The CSS `textTransform` handles display and
  // `apply` uppercases once at commit — same split TokenRow uses.
  const shown = draft ?? effective;
  const validHex = isValidHex(shown);
  const staged = validHex && shown.toUpperCase() !== effective;
  const overridden = (['light', 'dark'] as const).some((t) =>
    Object.keys(brand.tokens?.[t] ?? {}).some(
      (k) => themeTokens.find((tk) => tk.cssVar === k)?.group === token.group,
    ),
  );

  const apply = () => {
    if (!staged) return;
    const hex = shown.toUpperCase();
    setBrand({
      tokens: fansOut
        ? retintAccentTokens(brand.tokens, token.cssVar, hex, 'light')
        : { ...brand.tokens, light: { ...brand.tokens?.light, [token.cssVar]: hex } },
    });
    setDraft(null);
  };

  const reset = () => {
    const next = { ...brand.tokens };
    for (const t of ['light', 'dark'] as const) {
      const map = { ...(brand.tokens?.[t] ?? {}) };
      for (const tk of themeTokens) if (tk.group === token.group) delete map[tk.cssVar];
      next[t] = Object.keys(map).length ? map : undefined;
    }
    setBrand({ tokens: next });
    setDraft(null);
  };

  return (
    <FormField
      label={t('Brand color')}
      hint={fansOut
        ? t('Apply rebuilds the whole accent palette for light and dark — including any shades fine-tuned in Color below.')
        : t('Applies to {token}. Fine-tune related tokens in Color below.', { token: tToken(token.name) })}
      htmlFor={fieldId}
    >
      <Cluster id={`${fieldId}-row`} gap={12} align="center">
        {/* Sized to sit in the same visual column as the asset frames. Shows
            the DRAFT, so a pick is visible before it is applied. */}
        <ColorInputPopover
          value={validHex ? shown.toUpperCase() : effective}
          onChange={(c) => setDraft(c.toUpperCase())}
          outputFormat="hex"
          alpha={false}
          // ColorInputPopover appends the current value to this itself.
          triggerLabel={t('Pick brand color')}
          title={t('Pick a color')}
          style={{
            '--uxm-color-input-trigger-size': '44px',
            '--uxm-color-input-border-radius': '6px',
          } as CSSProperties}
        />
        {/* Stack, not `style` on TextInput — same reason as AssetRow: a
            clearable TextInput forwards `style` to the inner <input>, so the
            flex must live on the element that IS the flex item. */}
        <Stack gap={0} style={{ flex: 1, minWidth: 0 }}>
          <TextInput
            id={fieldId}
            aria-describedby={`${fieldId}-hint`}
            value={shown}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') apply(); }}
            spellCheck={false}
            clearable={false}
            style={{
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              textTransform: 'uppercase',
            }}
          />
        </Stack>
        <ButtonSecondary onClick={apply} disabled={!staged}>
          {t('Apply')}
        </ButtonSecondary>
        {overridden && (
          <InlineAction onClick={reset} icon={<Icon glyph="refresh" size={11} />}>
            {fansOut ? t('Reset palette') : t('Reset {token}', { token: tToken(token.name) })}
          </InlineAction>
        )}
      </Cluster>
    </FormField>
  );
}

/**
 * Set the accent BASE to `baseHex` in `editedTheme` and re-tint every other
 * accent token — in BOTH themes — from its designed default to the new hue.
 * Rebuilding from defaults (not current values) keeps the result a clean
 * light→dark ramp regardless of prior overrides. Pure: returns the next
 * `tokens` value, callers `setBrand` it. Shared by the Identity brand-colour
 * knob (staged behind its Apply button) and the expert token list (behind its
 * confirm modal).
 */
function retintAccentTokens(
  tokens: BrandConfig['tokens'],
  baseVar: string,
  baseHex: string,
  editedTheme: 'light' | 'dark',
): BrandConfig['tokens'] {
  const hsl = hexToHsl(baseHex);
  if (!hsl) return tokens;
  const next = { ...tokens };
  for (const t of ['light', 'dark'] as const) {
    const map = { ...(tokens?.[t] ?? {}) };
    for (const tk of themeTokens) {
      if (tk.group !== 'accent') continue;
      if (t === editedTheme && tk.cssVar === baseVar) {
        map[tk.cssVar] = baseHex.toUpperCase();
        continue;
      }
      const base = t === 'dark' ? tk.darkHex : tk.hex;
      map[tk.cssVar] = retintHue(base, hsl.h).toUpperCase();
    }
    next[t] = Object.keys(map).length ? map : undefined;
  }
  return next;
}

export function BrandSettingsPreview({ shell }: PreviewProps) {
  const [uploading, setUploading] = useState<UploadKind | null>(null);
  const [levelsOpen, setLevelsOpen] = useState(false);
  const [typeTab, setTypeTab] = useState<TypeTab>('body');
  const [error, setError] = useState<string | null>(null);
  const [identityTab, setIdentityTab] = useState<IdentityTab>('light');

  // The brand-settings preview is shell-only: it reads and writes the host
  // app's brand state. Without `shell`, there's no state to bind to —
  // render an inert hint instead of crashing.
  if (!shell) {
    return (
      <div style={{ padding: 16, fontSize: 13, color: 'var(--color-text-muted)' }}>
        Brand Settings preview requires a host shell context (brand + setBrand).
      </div>
    );
  }

  const { brand, setBrand } = shell;
  // Chrome only. Specimen text (`$48.2K`, "Quarterly performance review") is
  // deliberately NOT translated — it shows where copy lands and at what size,
  // and a translated sample would imply the library picks a real app's wording.
  const t = shell.t ?? ((source: string) => source);

  const upload = async (file: File, kind: UploadKind, tab: IdentityTab) => {
    if (!shell.uploadAsset) {
      setError(t('Upload is unavailable in this host.'));
      return;
    }
    setUploading(kind);
    setError(null);
    try {
      const data = await shell.uploadAsset(file, REMOTE_KIND(kind, tab));
      if (!data?.url) throw new Error(t('Upload failed'));
      setBrand({ [BRAND_FIELD(kind, tab)]: data.url });
    } catch (e) {
      setError(e instanceof Error ? e.message : t('Upload failed'));
    } finally {
      setUploading(null);
    }
  };

  const inheritsHint = (kind: UploadKind, value: string, base: string) => {
    if (identityTab === 'dark' && !value) {
      return `${t(base)} ${t('Inherits the Light {asset} when empty.', { asset: kind })}`;
    }
    return t(base);
  };
  const fontFamily = brand.fontFamily ?? '';
  const headingFontFamily = brand.headingFontFamily ?? '';
  const headingFontWeight = brand.headingFontWeight ?? '';
  // Specimen helpers mirroring the real cascade: an unset role falls through to
  // the heading umbrella, which falls through to the body face; sizes multiply
  // the role factor and the base scale exactly as the atoms' calc() does.
  const specimenStack = (roleFamily: string | undefined) =>
    FONT_OPTIONS.find((f) => f.value === (roleFamily || headingFontFamily || fontFamily))?.stack
      ?? 'inherit';
  const specimenSize = (basePx: number, roleScale?: string, baseScale?: string) =>
    Math.round(basePx * Number(roleScale || 1) * Number(baseScale || 1) * 10) / 10;

  // Which tab carries a non-default value, for the dot on the tab label.
  const bodyDirty = Boolean(
    brand.fontFamily || brand.typeScale || brand.bodyLineHeight
      || brand.strongFontWeight || brand.mediumFontWeight || brand.monoFontFamily
      || brand.numericFontFamily,
  );
  const headingsDirty = Boolean(
    brand.headingFontFamily || brand.headingFontWeight || brand.headingTextTransform || brand.headingLetterSpacing
    || ROLES.some((r) => brand[r.familyKey] || brand[r.weightKey] || brand[r.scaleKey]),
  );

  return (
    <Stack gap={16} style={{ width: '100%', maxWidth: 640 }}>
      <Group
        title={t('Identity')}
        description={t('Logos, marks and the brand color shown throughout Modo. Dark assets fall back to the light ones when empty.')}
      >
        <Cluster justify="between" align="center" gap={8}>
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
            {/* One key — "Editing <mode> assets" does not survive being three
                fragments in a language that puts the mode elsewhere. */}
            {(() => {
              const [before, after] = t('Editing {mode} assets').split('{mode}');
              return (
                <>
                  {before}
                  <strong style={{ color: 'var(--color-text)' }}>
                    {t(identityTab === 'dark' ? 'Dark' : 'Light')}
                  </strong>
                  {after}
                </>
              );
            })()}
          </span>
          <LightDarkTabs value={identityTab} onChange={setIdentityTab} t={t} />
        </Cluster>

        {ASSETS.map((a) => (
          <AssetRow
            key={a.kind}
            asset={a}
            tab={identityTab}
            value={(brand[BRAND_FIELD(a.kind, identityTab)] as string | undefined) ?? ''}
            fallbackSrc={
              identityTab === 'dark'
                ? ((brand[`${a.kind}Url`] as string | undefined) || a.defaultSrc)
                : a.defaultSrc
            }
            t={t}
            hint={inheritsHint(a.kind, (brand[BRAND_FIELD(a.kind, identityTab)] as string | undefined) ?? '', a.hint)}
            uploading={uploading === a.kind}
            onUrlChange={(v) => setBrand({ [BRAND_FIELD(a.kind, identityTab)]: v || undefined })}
            onPick={(file) => upload(file, a.kind, identityTab)}
          />
        ))}

        <BrandColorRow shell={shell} />

        {error && (
          <p style={{ fontSize: 12, color: 'var(--color-danger-text)', margin: 0 }}>{error}</p>
        )}
      </Group>

      <Group
        title={t('Typography')}
        description={t('Typefaces applied across Modo. Headings are optional — they inherit the body face unless you set one. Changes apply live and persist on Publish.')}
      >
        <Stack gap={12}>
          {/* Body and Headings are independent decisions, so they get their own
              tabs rather than one long column. The dot marks a tab whose group
              differs from default — otherwise a setting made on the hidden tab
              is invisible from here. */}
          <Tabs
            value={typeTab}
            onChange={(v) => setTypeTab(v as TypeTab)}
            options={[
              { value: 'body', label: t('Body'), icon: dirtyDot(bodyDirty) },
              { value: 'headings', label: t('Headings'), icon: dirtyDot(headingsDirty) },
            ]}
          />

          {typeTab === 'body' ? (
            <Stack gap={10}>
              <FormField label={t('Typeface')} labelPosition="side">
                <Select
                  value={fontFamily}
                  onChange={(e) => setBrand({ fontFamily: e.target.value || undefined })}
                  aria-label={t('Body typeface')}
                  style={{ width: '100%' }}
                >
                  <option value="" disabled>{t('Inter (default)')}</option>
                  {FONT_OPTIONS.slice(1).map((f) => (
                    <option key={f.value} value={f.value}>{t(f.label)}</option>
                  ))}
                </Select>
              </FormField>

              <FormField
                label={t('Monospace')}
                labelPosition="side"
                hint={t('Code, IDs and record numbers.')}
              >
                <Select
                  value={brand.monoFontFamily ?? ''}
                  onChange={(e) => setBrand({ monoFontFamily: e.target.value || undefined })}
                  aria-label={t('Monospace typeface')}
                  style={{ width: '100%' }}
                >
                  <option value="" disabled>{t('System monospace (default)')}</option>
                  {MONO_FONT_OPTIONS.map((f) => (
                    <option key={f.value} value={f.value}>{f.value}</option>
                  ))}
                </Select>
              </FormField>

              <FormField
                label={t('Numbers')}
                labelPosition="side"
                hint={t('Numeric table columns and stat card values, ahead of the Display typeface.')}
              >
                <Select
                  value={brand.numericFontFamily ?? ''}
                  onChange={(e) => setBrand({ numericFontFamily: e.target.value || undefined })}
                  aria-label={t('Numbers typeface')}
                  style={{ width: '100%' }}
                >
                  <option value="" disabled>{t('Not set (default)')}</option>
                  {NUMERIC_FONT_OPTIONS.map((f) => (
                    <option key={f.value} value={f.value}>{f.value}</option>
                  ))}
                </Select>
              </FormField>

              <FormField
                label={t('Text size')}
                labelPosition="side"
                hint={t('Scales every text size in the library, headings included.')}
              >
                <Select
                  value={brand.typeScale ?? ''}
                  onChange={(e) => setBrand({ typeScale: e.target.value || undefined })}
                  aria-label={t('Base text size')}
                  style={{ width: '100%' }}
                >
                  {SCALE_OPTIONS.map((s) => (
                    <option key={s.value} value={s.value} disabled={s.value === ''}>{t(s.label)}</option>
                  ))}
                </Select>
              </FormField>

              {/* A closed set of five reads better as segments than as a popup:
                  every option is visible and costs one click, not two. */}
              <FormField
                label={t('Line height')}
                labelPosition="side"
                hint={t('Applies to multi-line body copy, not compact chrome.')}
              >
                {/* `alignSelf` rather than a wrapper: FormField's control column
                    is a flex COLUMN whose default stretch would blow this
                    inline-flex track out to full width — but a wrapper would
                    also take FormField's injected `aria-describedby` instead of
                    the control, leaving the hint unannounced. */}
                <ButtonGroup
                  style={{ alignSelf: 'start' }}
                  value={brand.bodyLineHeight ?? ''}
                  onChange={(v) => setBrand({ bodyLineHeight: v || undefined })}
                  aria-label={t('Body line height')}
                  options={LINE_HEIGHT_OPTIONS.map((o) => ({ ...o, label: t(o.label) }))}
                />
              </FormField>

              {/* The non-heading weight: buttons, active tabs, table headers,
                  panel titles. Lives on Body because headings have their own
                  Weight on the other tab and ignore this one. */}
              <FormField
                label={t('Strong weight')}
                labelPosition="side"
                hint={t('Buttons, active tabs, table headers and panel titles. Default is 600.')}
              >
                <ButtonGroup
                  style={{ alignSelf: 'start' }}
                  value={brand.strongFontWeight ?? ''}
                  onChange={(v) => setBrand({ strongFontWeight: v || undefined })}
                  aria-label={t('Strong text weight')}
                  options={WEIGHT_OPTIONS.map((o) => ({ ...o, label: t(o.label) }))}
                />
              </FormField>

              {/* One step under Strong. Kept next to it because the two only
                  read as a hierarchy together: lowering Strong alone to 500
                  makes both levels identical. */}
              <FormField
                label={t('Medium weight')}
                labelPosition="side"
                hint={t('Inactive tabs, links, form labels, tags and nav items. Default is 500 — keep it below Strong.')}
              >
                <ButtonGroup
                  style={{ alignSelf: 'start' }}
                  value={brand.mediumFontWeight ?? ''}
                  onChange={(v) => setBrand({ mediumFontWeight: v || undefined })}
                  aria-label={t('Medium text weight')}
                  options={MEDIUM_WEIGHT_OPTIONS.map((o) => ({ ...o, label: t(o.label) }))}
                />
              </FormField>
            </Stack>
          ) : (
            <Stack gap={10}>
              <FormField label={t('Typeface')} labelPosition="side">
                <Select
                  value={headingFontFamily}
                  onChange={(e) => setBrand({ headingFontFamily: e.target.value || undefined })}
                  aria-label={t('Heading typeface')}
                  style={{ width: '100%' }}
                >
                  <option value="" disabled>{t('Same as body')}</option>
                  {/* All ten, including Inter — heading-Inter over a different
                      body face is a real choice, so it isn't labelled
                      "(default)" the way the body Select's first option is. */}
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.value === 'Inter' ? 'Inter' : t(f.label)}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField
                label={t('Weight')}
                labelPosition="side"
                hint={t('Default keeps each component’s own weight.')}
              >
                <ButtonGroup
                  style={{ alignSelf: 'start' }}
                  value={headingFontWeight}
                  onChange={(v) => setBrand({ headingFontWeight: v || undefined })}
                  aria-label={t('Heading weight')}
                  options={WEIGHT_OPTIONS.map((o) => ({ ...o, label: t(o.label) }))}
                />
              </FormField>

              <FormField
                label={t('Case')}
                labelPosition="side"
                hint={t('Default keeps each title as written.')}
              >
                <ButtonGroup
                  style={{ alignSelf: 'start' }}
                  value={brand.headingTextTransform ?? ''}
                  onChange={(v) => setBrand({ headingTextTransform: v || undefined })}
                  aria-label={t('Heading case')}
                  options={HEADING_CASE_OPTIONS.map((o) => ({ ...o, label: t(o.label) }))}
                />
              </FormField>

              <FormField label={t('Tracking')} labelPosition="side">
                <ButtonGroup
                  style={{ alignSelf: 'start' }}
                  value={brand.headingLetterSpacing ?? ''}
                  onChange={(v) => setBrand({ headingLetterSpacing: v || undefined })}
                  aria-label={t('Heading tracking')}
                  options={HEADING_TRACKING_OPTIONS.map((o) => ({ ...o, label: t(o.label) }))}
                />
              </FormField>

              <Disclosure
                id="uxm-typography-levels"
                open={levelsOpen}
                onOpenChange={setLevelsOpen}
                label={t('Fine-tune levels')}
              />
              {levelsOpen && (
                <Stack id="uxm-typography-levels-panel" gap={10}>
                  <p style={{ margin: 0, fontSize: 'calc(12px * var(--type-scale, 1))', color: 'var(--color-text-muted)', lineHeight: 'var(--type-body-line-height, 1.5)' }}>
                    {t('Each level inherits the settings above until you change it here. Display covers metric values, error codes and hero headlines.')}
                  </p>
                  {/* Selects (not segments) in here: three controls share one
                      row, so the compact form is the one that fits. */}
                  {ROLES.map((r) => (
                    <FormField key={r.key} label={t(r.label)} labelPosition="side">
                      {/* Grid, not Cluster: `Select` forwards `style` to its inner
                          combobox, not to the `.uxm-listbox` wrapper a flex row
                          would lay out — so flex sizing never reaches the flex
                          child and the controls stack. Grid sizes the wrappers.
                          The grid is FormField's single child, so the injected id
                          lands here, not on a focusable control — role="group" +
                          aria-label make that a real labelled group instead of a
                          dangling association (each Select keeps its own name;
                          this FormField deliberately has no `hint`, which would
                          be unannounced on a composite — see FormField's README). */}
                      <ResponsiveGrid min="112px" gap={6} role="group" aria-label={t(r.label)}>
                        <Select
                          value={(brand[r.familyKey] as string | undefined) ?? ''}
                          onChange={(e) => setBrand({ [r.familyKey]: e.target.value || undefined })}
                          aria-label={t('{role} typeface', { role: t(r.short) })}
                          style={{ width: '100%' }}
                        >
                          <option value="" disabled>{t('Inherit typeface')}</option>
                          {FONT_OPTIONS.map((f) => (
                            <option key={f.value} value={f.value}>
                              {f.value === 'Inter' ? 'Inter' : f.label}
                            </option>
                          ))}
                        </Select>
                        <Select
                          value={(brand[r.weightKey] as string | undefined) ?? ''}
                          onChange={(e) => setBrand({ [r.weightKey]: e.target.value || undefined })}
                          aria-label={t('{role} weight', { role: t(r.short) })}
                          style={{ width: '100%' }}
                        >
                          <option value="" disabled>{t('Weight')}</option>
                          <option value="500">500</option>
                          <option value="600">600</option>
                          <option value="700">700</option>
                        </Select>
                        <Select
                          value={(brand[r.scaleKey] as string | undefined) ?? ''}
                          onChange={(e) => setBrand({ [r.scaleKey]: e.target.value || undefined })}
                          aria-label={t('{role} size', { role: t(r.short) })}
                          style={{ width: '100%' }}
                        >
                          {SCALE_OPTIONS.map((s) => (
                            <option key={s.value} value={s.value} disabled={s.value === ''}>
                              {s.value === '' ? t('Size') : s.label.replace(/ —.*$/, '')}
                            </option>
                          ))}
                        </Select>
                      </ResponsiveGrid>
                    </FormField>
                  ))}
                </Stack>
              )}
            </Stack>
          )}

          {/* Specimen mirrors the real cascade: each line resolves its own role
              first, then the heading umbrella, then the body face. */}
          {/* Surface, not the default card white: the specimen is a sample of
              the app's own body text, so it should sit on the app's surface. */}
          <Card padding={16} style={{ '--uxm-card-bg': 'var(--color-surface)' } as CSSProperties}>
            <Stack gap={0}>
              {ROLES.map((r) => (
                <p
                  key={r.key}
                  style={{
                    margin: r.key === 'display' ? 0 : '10px 0 0',
                    // The display sample is a stat card value, which follows
                    // the numbers face ahead of its own role.
                    fontFamily: r.key === 'display' && brand.numericFontFamily
                      ? `"${brand.numericFontFamily}", system-ui, sans-serif`
                      : specimenStack(brand[r.familyKey] as string | undefined),
                    fontSize: specimenSize(r.basePx, brand[r.scaleKey] as string | undefined, brand.typeScale),
                    fontWeight: Number(
                      (brand[r.weightKey] as string | undefined) || headingFontWeight || r.baseWeight,
                    ),
                    // Case and tracking reach the titles only (h1 / h2), not the
                    // display numbers, as in the atoms.
                    ...(r.key === 'display'
                      ? null
                      : {
                          textTransform: brand.headingTextTransform as CSSProperties['textTransform'],
                          letterSpacing: brand.headingLetterSpacing,
                        }),
                  }}
                >
                  {r.sample}
                </p>
              ))}
              <p
                style={{
                  margin: '12px 0 0',
                  fontFamily: FONT_OPTIONS.find((f) => f.value === fontFamily)?.stack ?? 'inherit',
                  fontSize: specimenSize(14, undefined, brand.typeScale),
                  lineHeight: brand.bodyLineHeight ? Number(brand.bodyLineHeight) : 1.5,
                }}
              >
                Body copy sets the baseline everything else is measured against. The quick brown
                fox jumps over the lazy dog.
              </p>
            </Stack>
          </Card>
        </Stack>
      </Group>

      <Group
        title={t('Color')}
        description={t('Palette overrides that cascade across Modo. Changes apply live and persist on Publish.')}
      >
        <ThemeTokensEditor shell={shell} />
      </Group>
    </Stack>
  );
}

function Group({
  title, description, children,
}: {
  title: string; description?: string; children: React.ReactNode;
}) {
  return (
    <Card
      padding={20}
      style={{
        // The panel's own card is a touch rounder than the atom's 4px default.
        '--uxm-card-radius': '10px',
        // SectionHeader's subtitle defaults to 10px muted — right for the terse
        // metadata it was built for ("Active value: 600"), too small for the
        // full sentences these groups carry. Tuned through the atom's own vars
        // rather than by hand-rolling the header again.
        '--uxm-section-header-subtitle-size': '13px',
        '--uxm-section-header-subtitle-color': 'var(--color-text)',
        // These are the panel's top-level section headings, not incidental
        // labels in a dense properties list — the atom's `--color-text-subtle`
        // default reads as too faint at that job.
        '--uxm-section-header-title-color': 'var(--color-text-muted)',
      } as CSSProperties}
    >
      <Stack gap={20}>
        {/* level=3: these sit under the shell's "Brand Settings" <h2>, and the
            atom's default <h4> would skip a level — leaving a screen-reader
            user unable to tell how the sections nest. */}
        <SectionHeader level={3} subtitle={description}>{title}</SectionHeader>
        {children}
      </Stack>
    </Card>
  );
}

// Built per render through `t` rather than held as module data: the extractor
// harvests literal translator calls in previews, and a bare object would ship English.
const groupLabels = (t: PreviewTranslate): Record<ThemeToken['group'], string> => ({
  surfaces: t('Surfaces'),
  text: t('Text'),
  borders: t('Borders'),
  accent: t('Accent'),
  highlights: t('Highlights'),
  categories: t('Categories'),
  categorical: t('Categorical'),
  semantic: t('Semantic'),
});

const GROUP_ORDER: ThemeToken['group'][] = [
  'surfaces', 'text', 'borders', 'accent', 'highlights', 'categories', 'categorical', 'semantic',
];

function groupTokens(t: PreviewTranslate): { group: ThemeToken['group']; label: string; tokens: ThemeToken[] }[] {
  const labels = groupLabels(t);
  const by: Record<string, ThemeToken[]> = {};
  for (const tok of themeTokens) (by[tok.group] ??= []).push(tok);
  return GROUP_ORDER
    .filter((g) => by[g])
    .map((g) => ({ group: g, label: labels[g], tokens: by[g] }));
}

function ThemeTokensEditor({ shell }: { shell: PreviewShellContext }) {
  const t = shell.t ?? ((source: string) => source);
  const tToken = shell.tToken ?? ((name: string) => name);
  const { theme, setTheme, brand, setBrand } = shell;
  const grouped = groupTokens(t);
  const overrides = brand.tokens?.[theme] ?? {};
  // When non-null, the recalc modal is open; holds the just-changed accent token
  // (its cssVar + new hex) to use as the base for re-tinting the rest of the group.
  const [pendingAccent, setPendingAccent] = useState<{ cssVar: string; hex: string } | null>(null);

  const setOverride = (cssVar: string, hex: string | undefined) => {
    const next = { ...(brand.tokens?.[theme] ?? {}) };
    if (hex === undefined) delete next[cssVar];
    else next[cssVar] = hex;
    setBrand({
      tokens: {
        ...brand.tokens,
        [theme]: Object.keys(next).length ? next : undefined,
      },
    });
  };

  // Re-tint the accent ramp to the base's hue across BOTH themes, so the brand
  // hue stays consistent in light and dark. Each derived shade is rebuilt from
  // its DEFAULT colour (its designed saturation + lightness step) re-tinted to
  // the base hue — NOT from its current value. This keeps the result a clean
  // light→dark ramp every time, regardless of any prior overrides, so changing
  // one accent always recomputes the others into a proper palette. The shade the
  // user just edited (in the active theme) is left untouched; everything else in
  // the group, in both themes, is recomputed in one batched update.
  const recalcAccents = (baseVar: string, baseHex: string) => {
    setPendingAccent(null);
    setBrand({ tokens: retintAccentTokens(brand.tokens, baseVar, baseHex, theme) });
  };

  const resetAll = () => {
    setBrand({
      tokens: {
        ...brand.tokens,
        [theme]: undefined,
      },
    });
  };

  const hasOverrides = Object.keys(overrides).length > 0;

  // "No shadows" is a theme-wide look, so it writes BOTH themes at once: every
  // whole shadow `none`, every shadow colour `transparent` (flatShadowTokens).
  // Flat already, the same action takes the flat values out again, colours
  // untouched. The shadow overrides "Remove" replaced are kept so "Restore"
  // puts them back instead of losing a designer's tuned shadows; that memory
  // lasts while Brand Settings stays open — after it, Restore gives the
  // library's shadows.
  const flat = flatShadowTokens();
  const isFlat = (['light', 'dark'] as const).every((th) =>
    Object.entries(flat).every(([cssVar, value]) => brand.tokens?.[th]?.[cssVar] === value));
  const beforeFlat = useRef<Partial<Record<'light' | 'dark', Record<string, string>>> | null>(null);
  const setFlat = (on: boolean) => {
    const shadowsOf = (map: Record<string, string> | undefined) =>
      Object.fromEntries(Object.entries(map ?? {}).filter(([cssVar]) => cssVar in flat));
    if (on) beforeFlat.current = { light: shadowsOf(brand.tokens?.light), dark: shadowsOf(brand.tokens?.dark) };
    const restored = on ? null : beforeFlat.current;
    const apply = (th: 'light' | 'dark') => {
      const map = brand.tokens?.[th];
      const next = Object.fromEntries(Object.entries(map ?? {}).filter(([cssVar]) => !(cssVar in flat)));
      Object.assign(next, on ? flat : restored?.[th]);
      return Object.keys(next).length ? next : undefined;
    };
    setBrand({ tokens: { ...brand.tokens, light: apply('light'), dark: apply('dark') } });
    if (!on) beforeFlat.current = null;
  };

  return (
    <section>
      {/* The reset sits beside the sentence naming its scope, not beside the
          theme switcher. It clears only the theme being edited (`[theme]:
          undefined`), so pairing it with the Light/Dark control implied it
          acted on the switch — and put a destructive action inside what reads
          as one segmented group. The label says which theme for the same
          reason: "Reset all" suggested it cleared both. */}
      <Cluster justify="between" align="center" gap={8} style={{ marginBottom: 14 }}>
        <Cluster gap={10} align="center">
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
            {(() => {
              const [before, after] = t('Editing {mode} values').split('{mode}');
              return (
                <>
                  {before}
                  <strong style={{ color: 'var(--color-text)' }}>
                    {t(theme === 'dark' ? 'Dark' : 'Light')}
                  </strong>
                  {after}
                </>
              );
            })()}
          </span>
          <InlineAction
            onClick={resetAll}
            disabled={!hasOverrides}
            icon={<Icon glyph="refresh" size={11} />}
          >
            {theme === 'dark' ? t('Reset dark values') : t('Reset light values')}
          </InlineAction>
        </Cluster>
        <LightDarkTabs value={theme} onChange={setTheme} t={t} />
      </Cluster>

      <Stack gap={14}>
        {grouped.map((g) => (
          <div key={g.group}>
            <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: 0.6, textTransform: 'uppercase', color: 'var(--color-text-muted)', marginBottom: 6 }}>
              {g.label}
            </div>
            <Stack gap={4}>
              {g.tokens.map((tok) => (
                <TokenRow
                  t={t}
                  tToken={tToken}
                  key={tok.cssVar}
                  token={tok}
                  theme={theme}
                  override={overrides[tok.cssVar]}
                  onChange={(hex) => setOverride(tok.cssVar, hex)}
                  onCommitColor={
                    // Accent tokens prompt (via modal) to re-tint the ramp to the
                    // new hue — but only once the pick is COMMITTED (popover close
                    // or hex entry), never mid-drag while onChange streams.
                    tok.group === 'accent'
                      ? (hex) => setPendingAccent({ cssVar: tok.cssVar, hex })
                      : undefined
                  }
                />
              ))}
            </Stack>
          </div>
        ))}
        <div>
          <Cluster justify="between" align="center" gap={8} style={{ marginBottom: 6 }}>
            <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: 0.6, textTransform: 'uppercase', color: 'var(--color-text-muted)' }}>
              {t('Shadows')}
            </div>
            <InlineAction onClick={() => setFlat(!isFlat)}>
              {isFlat ? t('Restore default shadows') : t('Remove shadows, light and dark')}
            </InlineAction>
          </Cluster>
          <Stack gap={4}>
            {shadowTokens.map((tok) => (
              <ShadowRow
                t={t}
                tToken={tToken}
                // Keyed by theme too: a draft typed on Light must not show on Dark.
                key={`${theme}:${tok.cssVar}`}
                token={tok}
                theme={theme}
                override={overrides[tok.cssVar]}
                onChange={(value) => setOverride(tok.cssVar, value)}
              />
            ))}
          </Stack>
        </div>
      </Stack>

      <Dialog
        open={pendingAccent !== null}
        onOpenChange={(open) => { if (!open) setPendingAccent(null); }}
      >
        <Modal size="sm" onClose={() => setPendingAccent(null)}>
          <Modal.Header>{t('Recalculate accent palette?')}</Modal.Header>
          <Modal.Body>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--color-text)', lineHeight: 1.5 }}>
              {(() => {
                const found = themeTokens.find((tok) => tok.cssVar === pendingAccent?.cssVar);
                const name = found ? tToken(found.name) : t('an accent color');
                // One key, not three fragments: word order around the token name
                // is language-specific and a concatenation cannot express it.
                const [before, after] = t(
                  'You changed {token}. Re-tint the rest of the accent ramp — in both light and '
                  + 'dark — to its hue? Each shade keeps its own lightness and saturation; only '
                  + 'the hue follows the color you just set.',
                ).split('{token}');
                return <>{before}<strong>{name}</strong>{after}</>;
              })()}
            </p>
          </Modal.Body>
          <Modal.Footer>
            <ButtonTertiary onClick={() => setPendingAccent(null)}>{t('Keep as is')}</ButtonTertiary>
            <ButtonPrimary onClick={() => { if (pendingAccent) recalcAccents(pendingAccent.cssVar, pendingAccent.hex); }}>
              {t('Recalculate')}
            </ButtonPrimary>
          </Modal.Footer>
        </Modal>
      </Dialog>
    </section>
  );
}

/**
 * One elevation token: a sample showing the shadow, its name, and the value as
 * text (a shadow has layers, offsets and spread no picker covers). A value the
 * browser can't parse is dropped on commit rather than saved, and an empty
 * field resets the token, so the saved theme only ever holds a real shadow.
 */
function ShadowRow({
  token, theme, override, onChange, t, tToken,
}: {
  token: ShadowToken;
  theme: 'light' | 'dark';
  override: string | undefined;
  t: PreviewTranslate;
  tToken: (name: string) => string;
  onChange: (value: string | undefined) => void;
}) {
  const fallback = theme === 'dark' ? token.dark : token.light;
  const name = tToken(token.name);
  const effective = override ?? fallback;
  const isOverridden = override !== undefined;
  const [draft, setDraft] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);
  // An invalid value stays in the field as a draft, so reset has to clear it
  // as well as the override; it also enables reset for that draft alone.
  const canReset = isOverridden || draft !== null;
  const reset = () => {
    setDraft(null);
    setInvalid(false);
    onChange(undefined);
  };
  // Card Shadow Color and Shadow Ink are colours atoms compose their shadows
  // from; the rest are whole box-shadows.
  const isColor = isShadowColorToken(token.cssVar);

  const commit = (raw: string) => {
    const v = raw.trim().replace(/\s+/g, ' ');
    if (v !== '' && typeof CSS !== 'undefined' && !CSS.supports(isColor ? 'color' : 'box-shadow', v)) {
      // Kept in the field, marked, so the typo can be fixed rather than lost.
      setInvalid(true);
      return;
    }
    setDraft(null);
    setInvalid(false);
    onChange(v === '' || v === fallback ? undefined : v);
  };

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '20px 1fr 18px',
        alignItems: 'center',
        columnGap: 8,
        rowGap: 4,
        padding: '4px 6px',
        borderRadius: 4,
        fontSize: 12,
      }}
    >
      <span
        aria-hidden
        style={{
          width: 16,
          height: 16,
          margin: 2,
          borderRadius: 3,
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          // Ink is mixed in at each surface's own strength, so the sample
          // mixes it too rather than painting a solid black shadow.
          boxShadow: isColor
            ? `0 3px 6px ${token.cssVar === '--shadow-ink' ? `color-mix(in srgb, ${effective} 30%, transparent)` : effective}`
            : effective,
        }}
      />
      <span style={{ color: 'var(--color-text)', fontWeight: isOverridden ? 600 : 400, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {name}
        <span style={{ marginLeft: 6, color: 'var(--color-text-muted)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 11 }}>
          {token.cssVar}
        </span>
      </span>
      <IconButton
        // Mouse down doesn't take focus, so the field's blur (which commits
        // the draft) can't run first and leave its error behind.
        onMouseDown={(e) => e.preventDefault()}
        onClick={reset}
        disabled={!canReset}
        title={t('Reset to default')}
        aria-label={t('Reset {token}', { token: name })}
        style={{
          '--uxm-icon-button-size': '18px',
          '--uxm-icon-button-radius': '4px',
          opacity: canReset ? 1 : 0.25,
        } as CSSProperties}
      >
        <Icon glyph="refresh" size={12} />
      </IconButton>
      {/* Its own cell: TextInput renders the field and its error message as
          siblings, which in this grid would each take a cell. */}
      <div style={{ gridColumn: '2 / 3', minWidth: 0 }}>
        <TextInput
          value={draft ?? effective}
          onChange={(e) => { setDraft(e.target.value); setInvalid(false); }}
          onBlur={(e) => commit(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
          spellCheck={false}
          clearable={false}
          error={invalid ? (isColor ? t('Not a valid color') : t('Not a valid shadow')) : undefined}
          aria-label={t('{token} value', { token: name })}
          style={{
            width: '100%',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            '--uxm-input-text-font-size': '11px',
            '--uxm-input-text-padding-x': '6px',
            '--uxm-input-text-padding-y': '3px',
            '--uxm-input-text-border-radius': '4px',
            '--uxm-input-text-bg': 'var(--color-surface)',
          } as CSSProperties}
        />
      </div>
    </div>
  );
}

function TokenRow({
  token, theme, override, onChange, onCommitColor, t, tToken,
}: {
  token: ThemeToken;
  theme: 'light' | 'dark';
  override: string | undefined;
  /** Chrome translator, handed down from the shell — see PreviewTranslate. */
  t: PreviewTranslate;
  /** Token display-name translator — see `PreviewShellContext.tToken`. */
  tToken: (name: string) => string;
  /** Live update — streams during a drag in the picker. */
  onChange: (hex: string | undefined) => void;
  /** Fires once the pick is committed (popover close or hex entry), not mid-drag. */
  onCommitColor?: (hex: string) => void;
}) {
  const defaultHex = theme === 'dark' ? token.darkHex : token.hex;
  const name = tToken(token.name);
  const effective = (override ?? defaultHex).toUpperCase();
  const isOverridden = override !== undefined;
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? effective;
  // Whether the color changed during the current popover session — so opening
  // and closing an accent swatch without editing doesn't trigger the recalc
  // prompt. `latestHex` holds the freshest picked value so a commit-then-close
  // in the same tick (Enter in the picker field) prompts with the right color.
  const changedWhileOpen = useRef(false);
  const latestHex = useRef(effective);

  const commit = (raw: string) => {
    const v = raw.trim();
    if (isValidHex(v)) {
      const hex = v.toUpperCase();
      onChange(hex);
      onCommitColor?.(hex);
    }
    setDraft(null);
  };

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '20px 1fr auto auto 18px',
        alignItems: 'center',
        gap: 8,
        padding: '4px 6px',
        borderRadius: 4,
        fontSize: 12,
      }}
    >
      <ColorInputPopover
        value={effective}
        onChange={(c) => {
          const hex = c.toUpperCase();
          changedWhileOpen.current = true;
          latestHex.current = hex;
          onChange(hex);
        }}
        onOpenChange={(open) => {
          if (open) changedWhileOpen.current = false;
          else if (changedWhileOpen.current) {
            changedWhileOpen.current = false;
            onCommitColor?.(latestHex.current);
          }
        }}
        outputFormat="hex"
        alpha={false}
        triggerLabel={t('Pick color for {token}', { token: name })}
        title={t('Pick a color')}
        style={{
          '--uxm-color-input-trigger-size': '20px',
          '--uxm-color-input-border-radius': '4px',
        } as React.CSSProperties}
      />
      <span style={{ color: 'var(--color-text)', fontWeight: isOverridden ? 600 : 400, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {name}
        <span style={{ marginLeft: 6, color: 'var(--color-text-muted)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 11 }}>
          {token.cssVar}
        </span>
      </span>
      {/* Sits BEFORE the field, not after: it is `visibility: hidden` when the
          token is at its default, and hidden still reserves its column — after
          the field that put 72px of dead space between the value and the reset.
          It cannot simply collapse: every row is its own grid, so an overridden
          row would size the column differently and the reset icons would go
          ragged down the list. Reading default-then-current is natural anyway. */}
      <span
        style={{
          fontSize: 10,
          color: 'var(--color-text-muted)',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          minWidth: 56,
          textAlign: 'right',
          visibility: isOverridden ? 'visible' : 'hidden',
        }}
        title={t('Default: {hex}', { hex: defaultHex.toUpperCase() })}
      >
        {defaultHex.toUpperCase()}
      </span>
      {/* Sized down through the atom's own vars rather than restyled: this row
          repeats 31 times, so the default 14px/10px field would add ~400px to
          the list. `clearable={false}` because a ✕ inside an 84px hex field is
          noise — resetting is the ↺ at the end of the row. */}
      <TextInput
        value={shown}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={(e) => commit(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
        spellCheck={false}
        clearable={false}
        aria-label={t('{token} hex value', { token: name })}
        style={{
          width: 84,
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          textTransform: 'uppercase',
          '--uxm-input-text-font-size': '11px',
          '--uxm-input-text-padding-x': '6px',
          '--uxm-input-text-padding-y': '3px',
          '--uxm-input-text-border-radius': '4px',
          '--uxm-input-text-bg': 'var(--color-surface)',
        } as CSSProperties}
      />
      <IconButton
        onClick={() => onChange(undefined)}
        disabled={!isOverridden}
        title={t('Reset to default')}
        aria-label={t('Reset {token}', { token: name })}
        style={{
          '--uxm-icon-button-size': '18px',
          '--uxm-icon-button-radius': '4px',
          opacity: isOverridden ? 1 : 0.25,
        } as CSSProperties}
      >
        <Icon glyph="refresh" size={12} />
      </IconButton>
    </div>
  );
}

function Preview({ box, children, dim }: { box: CSSProperties; children?: React.ReactNode; dim?: boolean }) {
  return (
    <div style={{
      // Stretch, not a fixed height: the frame matches whatever the field
      // beside it measures, at any type scale.
      alignSelf: 'stretch',
      ...box,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      border: `1px solid var(--color-preview-border-${dim ? 'dark' : 'light'})`,
      borderRadius: 6,
      backgroundColor: `var(--color-preview-bg-${dim ? 'dark' : 'light'})`,
      flexShrink: 0,
      overflow: 'hidden',
    }}>
      {children}
    </div>
  );
}

/**
 * Image that hides itself when its source fails to load — but tracks the
 * failure in React state rather than imperatively setting `display:none`
 * (which never resets, so a transiently-404ing src stayed hidden forever even
 * after a valid one arrived). Callers pass `key={src}` so a new source
 * remounts it clean, letting a valid URL recover after a bad one.
 */
function PreviewImg({ src, alt, style }: { src: string; alt: string; style?: React.CSSProperties }) {
  const [errored, setErrored] = useState(false);
  if (errored) return null;
  return <img src={src} alt={alt} style={style} onError={() => setErrored(true)} />;
}

function LightDarkTabs({ value, onChange, t }: {
  value: 'light' | 'dark';
  onChange: (v: 'light' | 'dark') => void;
  t: PreviewTranslate;
}) {
  return (
    <Tabs
      value={value}
      onChange={(v) => onChange(v as 'light' | 'dark')}
      options={[
        { value: 'light', label: t('Light') },
        { value: 'dark', label: t('Dark') },
      ]}
    />
  );
}
