import { generateOverridesCss } from '../studio/persistence/generate-css';

import type { UxmTheme } from './types';

/**
 * Re-aims a stylesheet from {@link generateOverridesCss} at one surface: its
 * document-level selectors (`:root`, `html`, `body`, `[data-theme…]`) collapse
 * onto `scope`, every other selector becomes a descendant of it. `@` lines
 * (font `@import`s) stay global — they only load font files. Portaled layers
 * (menus, listboxes) render outside `scope` and keep the shipped look.
 *
 * It reads the generator's output line by line, so it lives next to the
 * generator: `tests/themes-css.test.ts` runs it over a full brand and fails if
 * the generator's shape changes under it. As a last guard, a sheet that still
 * opens a rule at the document root after scoping is dropped (returns `''`)
 * rather than let the theme leak out of `scope`.
 */
export function scopeUxmCss(css: string, scope: string): string {
  const scopePart = (p: string): string => {
    if (p === ':root' || p === 'html' || p === 'body') return scope;
    if (p.startsWith(':root')) return `${scope}${p.slice(':root'.length)}`;
    if (p.startsWith('[data-theme')) return `${scope}${p}`;
    return `${scope} ${p}`;
  };
  const scopeSelector = (sel: string): string =>
    sel
      .split(',')
      .map((part) => (part.trim() ? scopePart(part.trim()) : part))
      .join(', ');
  // A rule opener: a selector (not an `@`-rule) then `{`, whether the `{` ends
  // the line or sits inline before its declarations.
  const openRe = /^(\s*)([^@{}][^{}]*?)\s*\{(.*)$/;
  const scoped = css
    .split('\n')
    .map((line) => {
      const m = openRe.exec(line);
      return m ? `${m[1]}${scopeSelector(m[2])} {${m[3]}` : line;
    })
    .join('\n');
  if (/(^|})\s*(:root|html|body|\[data-theme)[^{}]*\{/m.test(scoped)) {
    console.warn(`[uxm] scopeUxmCss: the theme CSS did not scope cleanly to "${scope}" — dropping it.`);
    return '';
  }
  return scoped;
}

export interface ThemeCssOptions {
  /** Confine the theme to one surface (see {@link scopeUxmCss}). Unset = the whole document. */
  scope?: string;
}

/**
 * A theme as a stylesheet, ready to inline in a `<style>`:
 * - `null` (no theme) → `''`, the shipped look;
 * - a theme the generator can't read → `''` plus a console warning, never a thrown error
 *   (one bad override must not take down every page wearing the theme);
 * - optionally scoped to one surface;
 * - `</style` is escaped so the text can never close the element it sits in.
 *
 * Isomorphic: the same call renders the sheet on a server (no flash of the
 * shipped look) or in a browser.
 */
export function themeCss(theme: UxmTheme | null | undefined, opts: ThemeCssOptions = {}): string {
  if (!theme) return '';
  let css: string;
  try {
    css = generateOverridesCss(theme.overrides ?? {}, theme.brand ?? {});
  } catch (e) {
    console.warn('[uxm] could not turn the theme into CSS; showing the shipped look.', e instanceof Error ? e.message : e);
    return '';
  }
  if (css && opts.scope) css = scopeUxmCss(css, opts.scope);
  return css.replace(/<\/style/gi, '<\\/style');
}

export type BrandAssetKind = 'logo' | 'icon' | 'favicon';

const ASSET_KEYS = {
  logo: ['logoUrl', 'logoUrlDark'],
  icon: ['iconUrl', 'iconUrlDark'],
  favicon: ['faviconUrl', 'faviconUrlDark'],
} as const;

/**
 * A brand asset's URL for `mode`, or undefined when the theme has none. Dark
 * falls back to the light asset — the same rule the studio's favicon sync uses.
 */
export function brandAsset(
  theme: UxmTheme | null | undefined,
  kind: BrandAssetKind,
  mode: 'light' | 'dark' = 'light',
): string | undefined {
  if (!theme) return undefined;
  const [light, dark] = ASSET_KEYS[kind];
  return (mode === 'dark' ? theme.brand[dark] || theme.brand[light] : theme.brand[light]) || undefined;
}
