import { colorKnobTakesNone } from '../lib/none-color';

import { safeFontFamily, safeFontWeight, safeLetterSpacing, safeLineHeight, safeMediumFontWeight, safeTextTransform, safeTokenKey, safeTokenValue, safeTypeScale, safeUrl } from './css-sanitizers';
import { PER_COMPONENT_MAPPING, PER_COMPONENT_SELECTOR, PREVIEW_ONLY_KEYS, RETIRED_KEYS } from './generate-css-mapping';
import { DARK_TOKENS_SELECTOR, LIGHT_TOKENS_SELECTOR } from './theme-selectors';

import type { AllOverrides } from './types';
import type { BrandConfig } from '../lib/types';

/**
 * Pure CSS generator for UXM Studio overrides.
 *
 * Single source of truth (R5): the modo Hono `/api/uxm/save` route imports
 * `generateOverridesCss` from here instead of keeping its own copy. No Node
 * APIs — runs in browser (client export) and server alike.
 *
 * Emits a stylesheet from per-component style overrides plus brand config
 * (font, logo/icon URLs, brand token blocks). All attacker-controlled brand
 * values are sanitised before interpolation because the output is served to
 * every browser session.
 */

const BRAND_FONT_WEIGHTS = 'wght@400;500;600;700';

export function fontFileUrl(fontFamily: string): string {
  const encoded = fontFamily.trim().replace(/\s+/g, '+');
  return `https://fonts.googleapis.com/css2?family=${encoded}:${BRAND_FONT_WEIGHTS}&display=swap`;
}

const REAL_CSS_PROPS = new Set([
  'background', 'backgroundColor',
  'color',
  'border', 'borderColor', 'borderRadius', 'borderWidth', 'borderStyle',
  'padding', 'paddingX', 'paddingY', 'margin',
  'gap', 'rowGap', 'columnGap',
  'width', 'height', 'minWidth', 'maxWidth', 'minHeight', 'maxHeight',
  'fontSize', 'fontWeight', 'fontFamily', 'lineHeight',
  'opacity',
  'cursor', 'display', 'position', 'overflow', 'direction',
]);

function toCSS(key: string, componentId: string): string {
  const componentMapping = PER_COMPONENT_MAPPING[componentId];
  if (componentMapping?.[key]) return componentMapping[key];

  const mapping: Record<string, string> = {
    paddingX: 'padding-inline',
    paddingY: 'padding-block',
  };
  if (mapping[key]) return mapping[key];

  const kebab = key.replace(/([A-Z])/g, '-$1').toLowerCase();
  if (REAL_CSS_PROPS.has(key)) return kebab;
  return `--uxm-${componentId}-${kebab}`;
}

/**
 * Keys whose value can be `none`: text transform, a max size, an icon's vector
 * effect, a shadow, a dash pattern, a border style, a background image, text
 * decoration, transform, filter, outline, and the real properties
 * `background`, `display` and `cursor` an overrides document may carry.
 * Colour knob keys follow no one pattern (`focusText`, `currentRing`), so this
 * names the exceptions instead. tests/color-none.test.tsx checks it against
 * every registry knob.
 */
const NONE_IS_A_VALUE =
  /(?:textTransform|maxWidth|maxHeight|vectorEffect|shadow|dashPattern|borderStyle|backgroundImage|textDecoration|transform|filter|outline)$|^(?:background|display|cursor)$/i;

function formatValue(value: string | number | boolean, key: string): string {
  if (typeof value === 'boolean') return value ? '1' : '0';
  if (typeof value === 'number') {
    // `lineHeight` is a ratio, not a length — without it here a knob saved as
    // 1.5 emits `line-height: 1.5px`, which collapses every line box. The same
    // holds for any per-element `*LineHeight` knob declared as a number. The
    // one shipped today (`titleLineHeight`) is a select, so the Studio UI only
    // ever sends it as a string — this branch guards the next numeric one, and
    // an imported or hand-written overrides document that carries a number.
    const unitless = ['fontWeight', 'titleWeight', 'nameWeight', 'typeLabelWeight', 'lineHeight', 'shadow', 'disabledOpacity', 'placeholderScale'];
    // `opacity` is always unitless — match every *Opacity knob (e.g. the
    // per-element `itemDisabledOpacity` / `optionDisabledOpacity` variants)
    // so a saved value never gets a spurious `px` suffix.
    if (unitless.includes(key) || key.endsWith('Opacity') || key.endsWith('LineHeight')) return String(value);
    // Letter spacing is in `em` throughout the library (every `letter-spacing`
    // in src/ui is em or `normal`), and the knobs step in em fractions: as px,
    // Sidebar Nav Trigger's `captionLetterSpacing` 0.06 saved as `0.06px`, ~0,
    // while the preview showed 0.06em. A registry knob's `unit` never reaches
    // this function, so units are decided by name here; tests/generate-css.test.ts
    // checks every registry knob that declares a `unit` against this output.
    if (/letterspacing$/i.test(key)) return `${value}em`;
    // Animation timing (Loader's `speed`) is in milliseconds.
    if (key === 'speed' || /(Speed|Duration)$/.test(key)) return `${value}ms`;
    return `${value}px`;
  }
  // "None" on a border or background colour was saved as `none` before the
  // picker wrote `transparent`. No colour property takes `none`: the
  // declaration went invalid and painted `currentColor` (a border in the text
  // colour). The registry isn't loaded here (apps run this at runtime), so the
  // key decides. A text, icon or ring colour keeps `none` and so its old
  // `currentColor` look: None is not offered there, and `transparent` would
  // hide the text or the focus ring.
  if (value.trim().toLowerCase() === 'none' && colorKnobTakesNone(key) && !NONE_IS_A_VALUE.test(key)) return 'transparent';
  // String style-override values are user/attacker-controlled and persisted
  // to a stylesheet served to every browser session — sanitise the same way
  // as brand token values so one can't break out of the declaration (e.g.
  // `red; } body{display:none}/*`). An unsafe value is dropped to '' rather
  // than throwing, so a single bad override can't blank the whole rule.
  return safeTokenValue(value) ?? '';
}

// The sanitizers moved to ./css-sanitizers.ts; they stay part of this module's
// public surface (`@viax.io/uxm/studio/generate-css`, brand-*-styles.tsx).
export { safeFontFamily, safeFontWeight, safeLineHeight, safeTokenKey, safeTokenValue, safeTypeScale } from './css-sanitizers';

// The three heading roles, in one place. Both the publish path below and the
// live mirror (`brand-font-styles.tsx`) derive their emitted var names from
// `role` by interpolation, so a rename here reaches both — keeping these in two
// hand-maintained lists is how `--type-${role}-font` silently drifts away from
// the names the stylesheets actually read.
export const TYPE_ROLES = [
  { role: 'display', family: 'displayFontFamily', weight: 'displayFontWeight', scale: 'displayScale' },
  { role: 'page-title', family: 'pageTitleFontFamily', weight: 'pageTitleFontWeight', scale: 'pageTitleScale' },
  { role: 'section-title', family: 'sectionTitleFontFamily', weight: 'sectionTitleFontWeight', scale: 'sectionTitleScale' },
] as const satisfies ReadonlyArray<{
  role: string;
  family: keyof BrandConfig;
  weight: keyof BrandConfig;
  scale: keyof BrandConfig;
}>;

/** Sanitised per-role typography, shared by the generator and the live mirror. */
export function resolveTypeRoles(brand: BrandConfig) {
  return TYPE_ROLES.map((r) => ({
    role: r.role,
    family: safeFontFamily(brand[r.family]),
    weight: safeFontWeight(brand[r.weight]),
    scale: safeTypeScale(brand[r.scale]),
  }));
}

/** Generate the overrides stylesheet from style overrides + brand config. */
export function generateOverridesCss(allOverrides: AllOverrides, brand: BrandConfig): string {
  const lines: string[] = ['/* Auto-generated by UXM — do not edit manually */', ''];

  const fontFamily = safeFontFamily(brand.fontFamily);
  const headingFontFamily = safeFontFamily(brand.headingFontFamily);
  const headingFontWeight = safeFontWeight(brand.headingFontWeight);
  const headingTextTransform = safeTextTransform(brand.headingTextTransform);
  const headingLetterSpacing = safeLetterSpacing(brand.headingLetterSpacing);
  const monoFontFamily = safeFontFamily(brand.monoFontFamily);
  const numericFontFamily = safeFontFamily(brand.numericFontFamily);
  // Per-role refinements, layered under the umbrella heading vars above.
  const roles = resolveTypeRoles(brand);
  const typeScale = safeTypeScale(brand.typeScale);
  const bodyLineHeight = safeLineHeight(brand.bodyLineHeight);
  const strongFontWeight = safeFontWeight(brand.strongFontWeight);
  const mediumFontWeight = safeMediumFontWeight(brand.mediumFontWeight);
  const logoUrl = safeUrl(brand.logoUrl);
  const iconUrl = safeUrl(brand.iconUrl);
  const logoUrlDark = safeUrl(brand.logoUrlDark);
  const iconUrlDark = safeUrl(brand.iconUrlDark);

  if (fontFamily) {
    lines.push(`@import url("${fontFileUrl(fontFamily)}");`);
    lines.push('');
  }
  // Second font file only when the heading face is actually a different family
  // — picking the same one for both is a no-op, not a reason to fetch twice.
  if (headingFontFamily && headingFontFamily !== fontFamily) {
    lines.push(`@import url("${fontFileUrl(headingFontFamily)}");`);
    lines.push('');
  }
  // A role may pick a face neither the body nor the umbrella uses — fetch each
  // distinct one exactly once (@import must stay above the rules below).
  const imported = new Set([fontFamily, headingFontFamily].filter(Boolean));
  if (monoFontFamily && !imported.has(monoFontFamily)) {
    imported.add(monoFontFamily);
    lines.push(`@import url("${fontFileUrl(monoFontFamily)}");`);
    lines.push('');
  }
  if (numericFontFamily && !imported.has(numericFontFamily)) {
    imported.add(numericFontFamily);
    lines.push(`@import url("${fontFileUrl(numericFontFamily)}");`);
    lines.push('');
  }
  for (const { family } of roles) {
    if (family && !imported.has(family)) {
      imported.add(family);
      lines.push(`@import url("${fontFileUrl(family)}");`);
      lines.push('');
    }
  }

  const brandRules: string[] = [];
  if (fontFamily) {
    brandRules.push(`  --brand-font: "${fontFamily}", var(--font-inter), system-ui, sans-serif;`);
  }
  // Heading vars are consumed by the components' own two-layer fallbacks (see
  // e.g. page-header.scss), so there is no `body` rule and no `!important`:
  // an unset var simply lets each component's own default paint.
  if (headingFontFamily) {
    brandRules.push(`  --brand-heading-font: "${headingFontFamily}", var(--font-inter), system-ui, sans-serif;`);
  }
  if (headingFontWeight) {
    brandRules.push(`  --brand-heading-weight: ${headingFontWeight};`);
  }
  // Read by the heading titles with no fallback of their own, so unset keeps
  // them inheriting, as before.
  if (headingTextTransform) brandRules.push(`  --brand-heading-text-transform: ${headingTextTransform};`);
  if (headingLetterSpacing) brandRules.push(`  --brand-heading-letter-spacing: ${headingLetterSpacing};`);
  // Falls back to a MONO stack, not the body's sans one: a face that fails to
  // load must still be fixed-width.
  if (monoFontFamily) {
    brandRules.push(`  --brand-mono-font: "${monoFontFamily}", ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;`);
  }
  if (numericFontFamily) {
    brandRules.push(`  --type-numeric-font: "${numericFontFamily}", var(--font-inter), system-ui, sans-serif;`);
  }
  // Role vars sit between the component var and the umbrella in each atom's
  // chain, so an unset role simply falls through to the umbrella.
  for (const { role, family, weight, scale } of roles) {
    if (family) {
      brandRules.push(`  --type-${role}-font: "${family}", var(--font-inter), system-ui, sans-serif;`);
    }
    if (weight) brandRules.push(`  --type-${role}-weight: ${weight};`);
    if (scale) brandRules.push(`  --type-${role}-scale: ${scale};`);
  }
  if (typeScale) brandRules.push(`  --type-scale: ${typeScale};`);
  if (bodyLineHeight) brandRules.push(`  --type-body-line-height: ${bodyLineHeight};`);
  // Read by every atom as `var(--font-weight-strong, 600)` — unset keeps 600.
  if (strongFontWeight) brandRules.push(`  --font-weight-strong: ${strongFontWeight};`);
  // Read as `var(--font-weight-medium, 500)` — unset keeps 500.
  if (mediumFontWeight) brandRules.push(`  --font-weight-medium: ${mediumFontWeight};`);
  if (logoUrl) brandRules.push(`  --brand-logo-url: url("${logoUrl}");`);
  if (iconUrl) brandRules.push(`  --brand-icon-url: url("${iconUrl}");`);

  if (brandRules.length > 0) {
    lines.push(':root {');
    lines.push(...brandRules);
    lines.push('}');
    lines.push('');
    if (fontFamily) {
      lines.push('body { font-family: var(--brand-font) !important; }');
      lines.push('');
    }
    // Emitted ONLY when set. The library ships no element-level rules at all,
    // so an unconditional `body { line-height }` would reflow the host's own
    // content — same reasoning as the font-family rule above.
    if (bodyLineHeight) {
      // Explicit fallback: if the var is later cancelled (the studio mirror
      // re-declares it as `initial` on revert) a bare `var()` would be invalid
      // at computed-value time and `line-height` — being inherited — would
      // resolve to the parent's value, silently replacing whatever the host
      // had set on `body`. `normal` makes the wind-down state deliberate.
      lines.push(`body { line-height: var(--type-body-line-height, normal); }`);
      lines.push('');
    }
  }

  const darkBrandRules: string[] = [];
  if (logoUrlDark) darkBrandRules.push(`  --brand-logo-url: url("${logoUrlDark}");`);
  if (iconUrlDark) darkBrandRules.push(`  --brand-icon-url: url("${iconUrlDark}");`);
  if (darkBrandRules.length > 0) {
    lines.push('[data-theme="dark"] {');
    lines.push(...darkBrandRules);
    lines.push('}');
    lines.push('');
  }
  // A light panel inside a dark page (an element carrying data-theme="light")
  // would otherwise inherit the dark artwork from <html>. Only the URLs that
  // HAVE a dark variant need restoring; one without keeps a single value that
  // is already inherited everywhere.
  const lightBrandRules: string[] = [];
  if (logoUrlDark && logoUrl) lightBrandRules.push(`  --brand-logo-url: url("${logoUrl}");`);
  if (iconUrlDark && iconUrl) lightBrandRules.push(`  --brand-icon-url: url("${iconUrl}");`);
  if (lightBrandRules.length > 0) {
    lines.push('[data-theme="light"] {');
    lines.push(...lightBrandRules);
    lines.push('}');
    lines.push('');
  }

  const emitTokens = (selector: string, overrides: Record<string, string> | undefined) => {
    if (!overrides) return;
    const safeEntries = Object.entries(overrides).flatMap(([k, v]) => {
      if (!safeTokenKey(k)) return [];
      const safeValue = safeTokenValue(v);
      return safeValue === undefined ? [] : [[k, safeValue] as const];
    });
    if (safeEntries.length === 0) return;
    lines.push(`${selector} {`);
    for (const [cssVar, value] of safeEntries) {
      lines.push(`  ${cssVar}: ${value};`);
    }
    lines.push('}');
    lines.push('');
  };
  // Scope customized light-mode color tokens to non-dark. `:root` and
  // `[data-theme="dark"]` carry equal specificity, so an unconditional
  // `:root` block would win over this stylesheet's own dark block for any
  // token NOT also customized for dark (equal specificity, later source
  // order) — pinning that token to its light value in dark mode too. Scoping
  // lets an unset dark token fall through the cascade to tokens/index.css's
  // own `[data-theme="dark"]` default instead.
  //
  // `[data-theme="light"]` (in the same selector list) carries them to a light
  // panel inside a dark page; see theme-selectors.ts.
  emitTokens(LIGHT_TOKENS_SELECTOR, brand.tokens?.light);
  emitTokens(DARK_TOKENS_SELECTOR, brand.tokens?.dark);

  const componentIds = Object.keys(allOverrides).sort();

  for (const id of componentIds) {
    const overrides = allOverrides[id];
    const skip = [...(PREVIEW_ONLY_KEYS[id] ?? []), ...(RETIRED_KEYS[id] ?? [])];
    const entries = Object.entries(overrides).filter(([key]) => !skip.includes(key));
    if (entries.length === 0) continue;

    // A value the sanitiser drops comes back as '', and is left out rather
    // than written as `prop: ;`. On a real property that line is merely
    // invalid, but most knobs are custom properties, where an empty value is
    // VALID: `var(--uxm-card-background, <fallback>)` would resolve to nothing
    // and the declaration reading it would paint nothing at all (a transparent
    // card), where leaving the knob unset keeps the fallback.
    const declarations = entries.flatMap(([key, value]) => {
      const cssValue = formatValue(value, key);
      return cssValue === '' ? [] : [`  ${toCSS(key, id)}: ${cssValue};`];
    });
    if (declarations.length === 0) continue;

    const selector = PER_COMPONENT_SELECTOR[id] ?? `.uxm-${id}`;
    lines.push(`${selector} {`);
    lines.push(...declarations);
    lines.push('}');
    lines.push('');
  }

  return lines.join('\n');
}
