import type { StudioState } from '../studio/persistence/types';

/**
 * The realm's UXM config document — one JSON object per realm, shared by every
 * app that reads or writes a look (UXM Studio, modo, generated portals):
 *
 * ```
 * {
 *   uxmStudio: {
 *     overrides, brand,                  // the DEFAULT theme (v1-compatible, at the top level)
 *     themesVersion: 2,
 *     defaultTheme: { name, description },
 *     themes: [{ id, name, description, config: { overrides, brand } }],
 *   },
 *   portals: { [portalId]: { name, themeId } },   // themeId '' = the default theme
 *   …                                              // any other key belongs to a host
 * }
 * ```
 *
 * Any part can be missing. Unknown keys are kept, never dropped — at the
 * document level, inside `uxmStudio` and inside each theme's `config`.
 */
export type UxmConfigDocument = Record<string, unknown>;

/** A theme's look: per-component overrides + brand. The same shape the studio edits. */
export type UxmTheme = StudioState;

/** Key of the themes section in the document. */
export const UXM_STUDIO_KEY = 'uxmStudio';
/** Key of the portal → theme assignments in the document. */
export const UXM_PORTALS_KEY = 'portals';
/** Id of the default theme (it lives at the top level of `uxmStudio`, not in `themes[]`). */
export const DEFAULT_THEME_ID = 'default';
/** Name the default theme gets when the document names none. */
export const DEFAULT_THEME_NAME = 'Default';
/** Current `uxmStudio.themesVersion`. */
export const THEMES_VERSION = 2;

export interface ThemeMeta {
  name: string;
  description: string;
}

/** A named (non-default) theme in `uxmStudio.themes[]`. Unknown fields are kept. */
export interface NamedTheme extends Record<string, unknown> {
  id: string;
  name: string;
  description?: string;
  config: UxmTheme;
}

/** `uxmStudio` in its v2 structure. Unknown keys are kept. */
export interface UxmStudioSection extends Record<string, unknown> {
  overrides: UxmTheme['overrides'];
  brand: UxmTheme['brand'];
  themesVersion: typeof THEMES_VERSION;
  defaultTheme: ThemeMeta;
  themes: NamedTheme[];
}

/** One portal (or app) in the `portals` map. Unknown fields are kept. */
export interface PortalEntry extends Record<string, unknown> {
  name: string;
  /** A theme id, or '' for the default theme. */
  themeId: string;
}

export type PortalMap = Record<string, PortalEntry>;

/** A theme as a list row: what a theme manager shows. */
export interface ThemeSummary {
  id: string;
  name: string;
  description: string;
  isDefault: boolean;
  /** The theme's accent colour per mode (`--color-accent-bold`, else `--color-accent`), or null. */
  accent: { light: string | null; dark: string | null };
  /** Ids of the portals that resolve to this theme (a dangling assignment resolves to the default). */
  wornBy: string[];
}
