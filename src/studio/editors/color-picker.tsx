import { useMemo, useRef, useState, useEffect, useCallback, useId, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';

import { useDismiss } from '@/hooks';
import { lightDark, splitLightDark } from '@/lib/light-dark';
import { themeTokens, findToken, isTokenValue, resolveHex, type ThemeToken } from '@/tokens';
import { Icon } from '@/ui';
import { SectionHeader } from '@/ui';

import { useStudioT } from '../i18n';
import { COLOR_GROUP_LABELS, COLOR_GROUP_ORDER } from '../lib/color-group-labels';
import { isNoneColor } from '../lib/none-color';

interface ColorPickerProps {
  label: string;
  value: string;
  onChange: (value: string | number | boolean) => void;
  /**
   * Offer "None" (written `transparent`). Only for a border or background
   * colour (`colorKnobTakesNone`): on a text, icon or focus-ring colour it
   * would hide what the colour is for.
   */
  allowNone?: boolean;
}

interface SingleColorPickerProps extends ColorPickerProps {
  /** When set, the list's footer offers "Add a dark value". */
  onAddDark?: () => void;
  /** Rendered after the label (the dark row's remove button). */
  labelAddon?: ReactNode;
  /** The dark row: a muted label with a moon before it, under the knob's own. */
  subordinate?: boolean;
  /**
   * The theme this value paints in, for one half of a `light-dark()` pair: a
   * token half shows (and starts the custom field from) its colour in that
   * theme, not in the page's. Unset, the page's theme.
   */
  scheme?: 'light' | 'dark';
  /** The trigger, for the wrapper to move focus to when the dark row goes. */
  triggerRef?: RefObject<HTMLButtonElement | null>;
}

const groupLabels = COLOR_GROUP_LABELS;
const groupOrder = COLOR_GROUP_ORDER;

// SectionHeader override for the dropdown group labels — 10px font
// (vs. 11px default) and zero margin-bottom because the parent's
// `pb-1` already owns the spacing.
const GROUP_HEADER_STYLE: CSSProperties = {
  ['--uxm-section-header-title-size' as string]: '10px',
  ['--uxm-section-header-margin-bottom' as string]: '0',
};

function groupTokens(tokens: ThemeToken[]) {
  const groups: Record<string, ThemeToken[]> = {};
  for (const tok of tokens) {
    (groups[tok.group] ??= []).push(tok);
  }
  return groupOrder.filter((g) => groups[g]).map((g) => ({ key: g, label: groupLabels[g], tokens: groups[g] }));
}

/**
 * Resolve a token reference to its CURRENT computed hex — brand- and
 * theme-aware — so the custom picker / native input start from the applied
 * value, not the library's static default. Falls back to the static token hex,
 * then the raw value (SSR / unresolved). Swatch markers paint the `var(...)`
 * directly so CSS resolves them live; this is only for the hex-typed surfaces.
 */
function liveHex(value: string, scheme?: 'light' | 'dark'): string {
  if (typeof document !== 'undefined') {
    const token = findToken(value);
    const cssVar = token?.cssVar ?? varName(value);
    if (cssVar) {
      // A half of a pair reads the token as an element in its theme would: a
      // probe with `data-theme` picks up that scope's tokens and brand.
      const probe = scheme ? document.createElement('div') : null;
      if (probe) {
        probe.dataset.theme = scheme;
        probe.hidden = true;
        document.body.appendChild(probe);
      }
      try {
        const computed = toHex(getComputedStyle(probe ?? document.documentElement).getPropertyValue(cssVar));
        if (computed) return computed;
      } finally {
        probe?.remove();
      }
      if (token && scheme) return scheme === 'dark' ? token.darkHex : token.hex;
    }
  }
  return resolveHex(value);
}

/**
 * The custom property a plain `var(--name)` value reads, or `undefined`. Some
 * knobs default to a variable outside the `--color-*` palette (Card's shadow
 * reads `var(--shadow-card-color)`), which `isTokenValue` does not treat as a
 * token; without this the custom field opened on the raw `var(...)` text and
 * the native input, which only takes a hex, fell back to black.
 */
function varName(value: string): string | undefined {
  return value.match(/^var\(\s*(--[\w-]+)\s*\)$/)?.[1];
}

/** `#rrggbb`, `#rrggbbaa` or `rgb()`/`rgba()` as a hex, keeping alpha below 1. */
function toHex(raw: string): string | undefined {
  const v = raw.trim();
  if (/^#(?:[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/.test(v)) return v;
  const fn = v.match(/^rgba?\(([^)]+)\)$/i);
  if (!fn) return undefined;
  const [r, g, b, a] = fn[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat);
  if (![r, g, b].every(Number.isFinite)) return undefined;
  const byte = (n: number) => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, '0');
  const alpha = a !== undefined && Number.isFinite(a) && a < 1 ? byte(a * 255) : '';
  return `#${byte(r)}${byte(g)}${byte(b)}${alpha}`;
}

/** The native colour input takes `#rrggbb` only. */
function opaqueHex(hex: string): string {
  return /^#[0-9A-Fa-f]{8}$/.test(hex) ? hex.slice(0, 7) : hex;
}

/**
 * A colour knob. A value of `light-dark(<light>, <dark>)` is edited as two
 * pickers, the knob's own for the light half and a "Dark value" row under it,
 * so a colour that matches no token can still differ by theme. The footer's
 * "Add a dark value" makes such a pair from the current value; the dark row's
 * remove button goes back to one value (the light half). Either half may be
 * None, written `transparent` like a single None (a border only in dark).
 *
 * The light row keeps its place in the tree whether or not the dark row is
 * there, so its trigger keeps focus across Add, and Remove hands focus to it.
 */
export function ColorPicker({ label, value, onChange, allowNone = false }: ColorPickerProps) {
  const t = useStudioT();
  const lightTriggerRef = useRef<HTMLButtonElement>(null);
  const pair = splitLightDark(value);
  const light = pair ? pair.light : value;
  return (
    <div className="space-y-1.5" role={pair ? 'group' : undefined} aria-label={pair ? label : undefined}>
      <SingleColorPicker
        label={label}
        value={light}
        allowNone={allowNone}
        scheme={pair ? 'light' : undefined}
        triggerRef={lightTriggerRef}
        onChange={(v) => onChange(pair ? lightDark(String(v), pair.dark) : v)}
        onAddDark={pair ? undefined : () => onChange(lightDark(value, value))}
      />
      {pair && (
        <SingleColorPicker
          label={t('chrome', 'Dark value')}
          subordinate
          scheme="dark"
          value={pair.dark}
          allowNone={allowNone}
          onChange={(v) => onChange(lightDark(pair.light, String(v)))}
          labelAddon={(
            <button
              type="button"
              onClick={() => {
                lightTriggerRef.current?.focus();
                onChange(light);
              }}
              aria-label={t('chrome', 'Remove the dark value')}
              title={t('chrome', 'Remove the dark value')}
              className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded text-text-subtle hover:bg-surface-alt hover:text-text-strong transition-colors"
            >
              <Icon glyph="close" size={11} strokeWidth={2} />
            </button>
          )}
        />
      )}
    </div>
  );
}

function SingleColorPicker({
  label, value, onChange, allowNone, onAddDark, labelAddon, subordinate, scheme, triggerRef: outerTriggerRef,
}: SingleColorPickerProps) {
  const t = useStudioT();
  const labelId = useId();
  const valueId = useId();
  const [open, setOpen] = useState(false);
  const [customMode, setCustomMode] = useState(false);
  const [customHex, setCustomHex] = useState('');
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const nativePickerRef = useRef<HTMLInputElement>(null);

  // None is written `transparent` (a valid value for every colour property);
  // `none`, which saves before it carry, reads as None too.
  const isNone = isNoneColor(value);
  const token = !isNone && isTokenValue(value) ? findToken(value) : undefined;
  // Hex for the custom picker / native input (must be a literal hex), resolved
  // live so it reflects the applied brand. Only the custom section reads it,
  // and resolving a pair's half mounts a probe element and forces a style
  // pass, so it is resolved once when that section opens, not on every render.
  const displayHex = useMemo(
    () => (isNone ? 'transparent' : customMode ? liveHex(value, scheme) : ''),
    [isNone, customMode, value, scheme],
  );
  // Colour for the visible swatch marker: paint the token's `var(...)` directly
  // so CSS resolves the applied brand value (and current theme); a raw hex
  // value passes through unchanged.
  const swatchColor = isNone ? 'transparent' : value;
  const displayLabel = isNone ? t('label', 'None') : token ? t('token', token.name) : value;

  // Sync custom hex field when value changes externally
  useEffect(() => {
    if (!isTokenValue(value) && !varName(value)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional external-value → custom-hex sync
      setCustomHex(value);
    }
  }, [value]);

  // Position dropdown relative to trigger
  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setDropdownPos({
      top: rect.bottom + 4,
      left: rect.right - 220,
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open, updatePosition]);

  // Close on outside click or Escape through the shared `useDismiss`, so the
  // dropdown joins the Escape stack (inside a Dialog, one Escape closes the
  // dropdown only). Two layers of the hook because the paths differ: Escape
  // returns focus to the trigger, an outside click leaves it where it landed.
  const dismissRefs = useMemo(() => [triggerRef, dropdownRef], []);
  const close = useCallback(() => {
    setOpen(false);
    setCustomMode(false);
  }, []);
  const closeAndRefocus = useCallback(() => {
    close();
    triggerRef.current?.focus();
  }, [close]);
  useDismiss({ enabled: open, onDismiss: close, refs: dismissRefs, closeOnEscape: false });
  useDismiss({ enabled: open, onDismiss: closeAndRefocus, refs: dismissRefs, closeOnOutsideClick: false });

  function selectToken(t: ThemeToken) {
    onChange(t.variable);
    setOpen(false);
    setCustomMode(false);
  }

  function applyCustomHex(hex: string) {
    const cleaned = hex.trim();
    if (/^#[0-9A-Fa-f]{3,8}$/.test(cleaned)) {
      onChange(cleaned);
    }
  }

  const grouped = groupTokens(themeTokens);

  const dropdown = open
    ? createPortal(
        <div
          ref={dropdownRef}
          className="fixed z-[9999] w-[220px] rounded-xl border border-border bg-card shadow-lg overflow-hidden"
          style={{ top: dropdownPos.top, left: dropdownPos.left }}
        >
          {/* Theme tokens list */}
          {!customMode && (
            <div className="max-h-[280px] overflow-y-auto py-1">
              {/* "None": written `transparent`. `none` is no colour value, so in a
                  colour property it was invalid and painted `currentColor`.
                  Offered on border and background colours only. */}
              {allowNone && (
                <button
                  onClick={() => { onChange('transparent'); setOpen(false); }}
                  className={`flex w-full items-center gap-2.5 px-3 py-1.5 text-left text-[12px] transition-colors ${
                    isNone
                      ? 'bg-accent-subtle/50 text-text font-medium'
                      : 'text-text-strong hover:bg-surface-alt'
                  }`}
                >
                  <span
                    className="h-4 w-4 flex-shrink-0 rounded border border-border/60 relative overflow-hidden"
                    style={{ backgroundColor: 'transparent' }}
                    aria-hidden
                  >
                    <span
                      className="absolute inset-0"
                      style={{
                        background: 'linear-gradient(to top right, transparent calc(50% - 1px), var(--color-danger-text) calc(50% - 1px), var(--color-danger-text) calc(50% + 1px), transparent calc(50% + 1px))',
                      }}
                    />
                  </span>
                  <span className="flex-1 truncate">{t('label', 'None')}</span>
                  {isNone && (
                    <Icon glyph="check" size={14} strokeWidth={2.5} className="flex-shrink-0 text-accent" />
                  )}
                </button>
              )}
              {grouped.map((group) => (
                <div key={group.key}>
                  <div className="px-3 pt-2 pb-1">
                    {/* Group label uses the SectionHeader atom with two
                        size overrides: 10px font (vs. 11px default) for
                        the dense dropdown context, and 0 margin-bottom
                        because the surrounding `pb-1` owns the spacing. */}
                    <SectionHeader style={GROUP_HEADER_STYLE}>
                      {t('label', group.label)}
                    </SectionHeader>
                  </div>
                  {group.tokens.map((tok) => {
                    const isActive = value === tok.variable;
                    return (
                      <button
                        key={tok.variable}
                        onClick={() => selectToken(tok)}
                        className={`flex w-full items-center gap-2.5 px-3 py-1.5 text-left text-[12px] transition-colors ${
                          isActive
                            ? 'bg-accent-subtle/50 text-text font-medium'
                            : 'text-text-strong hover:bg-surface-alt'
                        }`}
                      >
                        <span
                          className="h-4 w-4 flex-shrink-0 rounded border border-border/60"
                          style={{ backgroundColor: tok.variable }}
                        />
                        <span className="flex-1 truncate">{t('token', tok.name)}</span>
                        {isActive && (
                          <Icon glyph="check" size={14} strokeWidth={2.5} className="flex-shrink-0 text-accent" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          )}

          {/* Custom color section */}
          {customMode && (
            <div className="p-3 space-y-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => nativePickerRef.current?.click()}
                  className="h-8 w-8 flex-shrink-0 rounded-lg border border-border shadow-sm cursor-pointer"
                  style={{ backgroundColor: customHex || displayHex }}
                />
                <input
                  ref={nativePickerRef}
                  type="color"
                  value={opaqueHex(customHex || displayHex)}
                  onChange={(e) => {
                    setCustomHex(e.target.value);
                    onChange(e.target.value);
                  }}
                  className="sr-only"
                />
                <input
                  type="text"
                  value={customHex}
                  onChange={(e) => {
                    setCustomHex(e.target.value);
                    applyCustomHex(e.target.value);
                  }}
                  onBlur={() => applyCustomHex(customHex)}
                  placeholder="#000000"
                  className="flex-1 rounded-md border border-border bg-surface px-2 py-1.5 text-[12px] font-mono text-text-strong outline-none focus:border-accent"
                />
              </div>
              <button
                onClick={() => setCustomMode(false)}
                className="w-full text-[11px] text-text-muted hover:text-text-strong transition-colors py-1"
              >
                ← Back to theme colors
              </button>
            </div>
          )}

          {/* Footer: switch to custom */}
          {!customMode && (
            <div className="border-t border-border px-3 py-2">
              <button
                onClick={() => {
                  setCustomMode(true);
                  setCustomHex(isTokenValue(value) || varName(value) ? liveHex(value) : value);
                }}
                className="flex w-full items-center gap-2 text-[12px] text-text-muted hover:text-text-strong transition-colors"
              >
                <span className="flex h-4 w-4 items-center justify-center rounded border border-dashed border-text/20">
                  <Icon glyph="paint-brush" size={10} strokeWidth={2} />
                </span>
                Custom color…
              </button>
              {onAddDark && (
                <button
                  onClick={() => {
                    onAddDark();
                    setOpen(false);
                    // The list (and this button) unmounts; keep focus on the knob.
                    triggerRef.current?.focus();
                  }}
                  className="mt-1.5 flex w-full items-center gap-2 text-[12px] text-text-muted hover:text-text-strong transition-colors"
                >
                  <span className="flex h-4 w-4 items-center justify-center rounded border border-dashed border-text/20">
                    <Icon glyph="moon" size={10} strokeWidth={2} />
                  </span>
                  {t('chrome', 'Add a dark value')}
                </button>
              )}
            </div>
          )}
        </div>,
        document.body,
      )
    : null;

  return (
    <div className="flex items-center gap-3">
      <span className={`flex-1 min-w-0 flex items-center gap-1 ${subordinate ? 'pl-2 text-[12px] text-text-muted' : 'text-[13px] text-text-strong'}`}>
        {/* The moon says which half this is even when a narrow panel cuts the label. */}
        {subordinate && <Icon glyph="moon" size={12} strokeWidth={2} className="flex-shrink-0" aria-hidden />}
        <span id={labelId} className="truncate" title={subordinate ? label : undefined}>{label}</span>
        {labelAddon}
      </span>

      {/* Trigger button */}
      <button
        ref={(el) => {
          triggerRef.current = el;
          if (outerTriggerRef) outerTriggerRef.current = el;
        }}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-labelledby={`${labelId} ${valueId}`}
        onClick={() => { setOpen(!open); setCustomMode(false); }}
        className="w-44 shrink-0 flex items-center gap-2 rounded-lg border border-border bg-surface px-2 py-1.5 text-[12px] text-text-strong hover:border-accent/40 transition-colors cursor-pointer"
      >
        <span
          className="h-4 w-4 flex-shrink-0 rounded border border-border/60 relative overflow-hidden"
          style={{ backgroundColor: swatchColor }}
          // A token half paints as an element in its theme would (the token
          // blocks are keyed on `data-theme`), not in the page's theme.
          data-theme={scheme}
        >
          {isNone && (
            <span
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(to top right, transparent calc(50% - 1px), var(--color-danger-text) calc(50% - 1px), var(--color-danger-text) calc(50% + 1px), transparent calc(50% + 1px))',
              }}
              aria-hidden
            />
          )}
        </span>
        <span id={valueId} className="truncate flex-1 text-left min-w-0">{displayLabel}</span>
        <Icon glyph="chevron-down" size={12} strokeWidth={2} className="flex-shrink-0 text-text-subtle" />
      </button>

      {dropdown}
    </div>
  );
}
