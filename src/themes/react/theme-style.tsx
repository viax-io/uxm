import { themeCss } from '../css';

import type { UxmTheme } from '../types';

export interface UxmThemeStyleProps {
  /** The theme to apply (e.g. `resolveTheme(doc, portalId)`); null renders nothing — the shipped look. */
  theme: UxmTheme | null | undefined;
  /** Confine the theme to one surface instead of the whole document (see `scopeUxmCss`). */
  scope?: string;
  /** The `<style>` element's id. Default `uxm-overrides`. */
  id?: string;
}

/**
 * Applies a theme as one `<style>` element. No hooks and no handlers, so a
 * server component can render it: the theme then arrives with the HTML and
 * the page never paints the shipped look first. Renders in a client tree just
 * as well.
 *
 * The CSS goes through `themeCss` — a theme the generator can't read renders
 * nothing, and `</style` is escaped.
 */
export function UxmThemeStyle({ theme, scope, id = 'uxm-overrides' }: UxmThemeStyleProps) {
  const css = themeCss(theme, { scope });
  if (!css) return null;
  // The text is the generator's sanitised output with `</style` escaped.
  return <style id={id} dangerouslySetInnerHTML={{ __html: css }} />;
}
