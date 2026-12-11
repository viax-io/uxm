import {
  DEFAULT_THEME_ID,
  DEFAULT_THEME_NAME,
  THEMES_VERSION,
  UXM_PORTALS_KEY,
  UXM_STUDIO_KEY,
} from './types';

import type {
  NamedTheme,
  PortalEntry,
  PortalMap,
  ThemeMeta,
  ThemeSummary,
  UxmConfigDocument,
  UxmStudioSection,
  UxmTheme,
} from './types';

/*
 * The UXM config document, read and written the one way every app does it.
 * Pure: each function takes the document and returns a value or the next
 * document. No I/O, no DOM, no React — safe in a server component, a server
 * action, a browser and a Node script alike.
 *
 * Ported from the two copies that grew in uxm-studio (src/lib/uxm-themes.js,
 * uxm-portals.js) and modo (src/lib/uxm-theme.ts), so a document either app
 * wrote reads the same here.
 */

/** The document's text was not valid JSON (or not a JSON object). */
export class UxmConfigParseError extends Error {
  constructor(message = 'The UXM config is not a valid JSON object.') {
    super(message);
    this.name = 'UxmConfigParseError';
  }
}

/** A plain object: not null, not an array. Internal to the themes layer (not in `index.ts`). */
export const isObject = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);

const asRecord = (v: unknown): Record<string, unknown> => (isObject(v) ? v : {});

/**
 * The document from what the backend returned: an object, a JSON string, or
 * nothing. Nothing (`null`, `undefined`, `''`, `'null'`) is an empty document.
 *
 * Text that isn't a JSON object throws {@link UxmConfigParseError} rather than
 * reading as `{}` — a caller that then wrote would overwrite a document it
 * could not read.
 */
export function parseUxmConfig(raw: unknown): UxmConfigDocument {
  if (raw == null || raw === '' || raw === 'null') return {};
  if (isObject(raw)) return raw;
  if (typeof raw === 'string') {
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new UxmConfigParseError();
    }
    if (parsed == null) return {};
    if (isObject(parsed)) return parsed;
  }
  throw new UxmConfigParseError();
}

/**
 * Just a theme's `{ overrides, brand }`, each an object, and each component's
 * overrides an object too. Anything else is dropped: an array would emit
 * numeric-index selectors, and one `null` component makes the CSS generator
 * throw, which takes down every page wearing the theme. Use it on any theme
 * that came over the network.
 */
export function sanitizeTheme(v: unknown): UxmTheme {
  const t = asRecord(v);
  const overrides = Object.fromEntries(
    Object.entries(asRecord(t.overrides)).filter(([, o]) => isObject(o)),
  ) as UxmTheme['overrides'];
  return { overrides, brand: asRecord(t.brand) as UxmTheme['brand'] };
}

/** Whether a theme changes anything (an empty `uxmStudio` is common). */
export function hasTheme(t: UxmTheme | null | undefined): t is UxmTheme {
  return !!t && (Object.keys(t.overrides).length > 0 || Object.keys(t.brand).length > 0);
}

/** `uxmStudio` in its v2 structure (v1 / missing → v2). Unknown keys are kept. */
export function normalizeStudio(raw: unknown): UxmStudioSection {
  const base = asRecord(raw);
  const meta = asRecord(base.defaultTheme);
  return {
    ...base,
    ...sanitizeTheme(base),
    themesVersion: THEMES_VERSION,
    defaultTheme: {
      name: String(meta.name ?? '') || DEFAULT_THEME_NAME,
      description: String(meta.description ?? ''),
    },
    themes: Array.isArray(base.themes)
      ? (base.themes as unknown[])
          .map(asRecord)
          .filter((t) => typeof t.id === 'string' && typeof t.name === 'string')
          // Keys of a theme's config this library doesn't know are kept.
          .map((t) => ({
            ...t,
            id: t.id as string,
            name: t.name as string,
            config: { ...asRecord(t.config), ...sanitizeTheme(t.config) },
          }))
      : [],
  };
}

/** A usable `portals` key: non-empty, no whitespace (the `vx-…` format isn't enforced). */
export function isValidPortalId(id: unknown): id is string {
  return typeof id === 'string' && id !== '' && !/\s/.test(id);
}

/** The `portals` map, cleaned: entries without a valid id or a name are dropped, `themeId` is always a string. */
export function normalizePortals(raw: unknown): PortalMap {
  const out: PortalMap = {};
  for (const [id, value] of Object.entries(asRecord(raw))) {
    if (!isValidPortalId(id) || !isObject(value)) continue;
    const name = String(value.name ?? '').trim();
    if (!name) continue;
    out[id] = { ...value, name, themeId: typeof value.themeId === 'string' ? value.themeId.trim() : '' };
  }
  return out;
}

// ── Reading ────────────────────────────────────────────────────────────────

/** The default theme: `uxmStudio`'s top-level overrides + brand, or null when it has neither key. */
export function defaultTheme(doc: UxmConfigDocument): UxmTheme | null {
  const studio = asRecord(doc[UXM_STUDIO_KEY]);
  if (!('overrides' in studio) && !('brand' in studio)) return null;
  return sanitizeTheme(studio);
}

/** A named theme from `uxmStudio.themes[]` by id, or null. */
export function namedTheme(doc: UxmConfigDocument, id: string): UxmTheme | null {
  const themes = asRecord(doc[UXM_STUDIO_KEY]).themes;
  if (!Array.isArray(themes)) return null;
  const found = themes.find((t) => asRecord(t).id === id && typeof asRecord(t).name === 'string');
  return found ? sanitizeTheme(asRecord(found).config) : null;
}

/** A theme's `{ overrides, brand }` by id (the default included), or null when it doesn't exist. */
export function themeConfig(doc: UxmConfigDocument, id: string): UxmTheme | null {
  const s = normalizeStudio(doc[UXM_STUDIO_KEY]);
  if (id === DEFAULT_THEME_ID) return { overrides: s.overrides, brand: s.brand };
  const t = s.themes.find((x) => x.id === id);
  return t ? sanitizeTheme(t.config) : null;
}

/** A theme's name and description by id, or null when it doesn't exist. */
export function themeMeta(doc: UxmConfigDocument, id: string): ThemeMeta | null {
  const s = normalizeStudio(doc[UXM_STUDIO_KEY]);
  if (id === DEFAULT_THEME_ID) return s.defaultTheme;
  const t = s.themes.find((x) => x.id === id);
  return t ? { name: t.name, description: t.description ?? '' } : null;
}

/** The theme assigned to a portal, or '' when it has none (the default). */
export function assignedThemeId(doc: UxmConfigDocument, portalId: string): string {
  const entry = asRecord(asRecord(doc[UXM_PORTALS_KEY])[portalId]);
  return typeof entry.themeId === 'string' ? entry.themeId.trim() : '';
}

/**
 * Which theme `portalId` resolves to: its assigned theme's id when that theme
 * exists, else {@link DEFAULT_THEME_ID}. A stable key for caching per theme.
 */
export function resolvedThemeId(doc: UxmConfigDocument, portalId?: string): string {
  const assigned = portalId ? assignedThemeId(doc, portalId) : '';
  return assigned && assigned !== DEFAULT_THEME_ID && namedTheme(doc, assigned) ? assigned : DEFAULT_THEME_ID;
}

/**
 * The theme an app wears:
 * 1. the theme assigned to `portalId` in `portals`, when it exists in `themes[]`;
 * 2. otherwise the default theme;
 * 3. otherwise null — the shipped look.
 */
export function resolveTheme(doc: UxmConfigDocument, portalId?: string): UxmTheme | null {
  const id = resolvedThemeId(doc, portalId);
  const theme = id === DEFAULT_THEME_ID ? defaultTheme(doc) : namedTheme(doc, id);
  return hasTheme(theme) ? theme : null;
}

/** A theme's accent colour for `mode` (`--color-accent-bold`, else `--color-accent`), or null. */
export function themeAccent(theme: UxmTheme | null | undefined, mode: 'light' | 'dark'): string | null {
  const tokens = theme?.brand.tokens?.[mode];
  return tokens?.['--color-accent-bold'] ?? tokens?.['--color-accent'] ?? null;
}

/** Ids of the portals that resolve to theme `id` (a dangling assignment resolves to the default). */
export function portalsWearingTheme(doc: UxmConfigDocument, id: string): string[] {
  return Object.keys(normalizePortals(doc[UXM_PORTALS_KEY])).filter((pid) => resolvedThemeId(doc, pid) === id);
}

/** Every theme, the default first, as list rows. */
export function listThemes(doc: UxmConfigDocument): ThemeSummary[] {
  const s = normalizeStudio(doc[UXM_STUDIO_KEY]);
  const row = (id: string, meta: ThemeMeta, config: UxmTheme): ThemeSummary => ({
    id,
    name: meta.name,
    description: meta.description,
    isDefault: id === DEFAULT_THEME_ID,
    accent: { light: themeAccent(config, 'light'), dark: themeAccent(config, 'dark') },
    wornBy: portalsWearingTheme(doc, id),
  });
  return [
    row(DEFAULT_THEME_ID, s.defaultTheme, { overrides: s.overrides, brand: s.brand }),
    ...s.themes.map((t) => row(t.id, { name: t.name, description: t.description ?? '' }, t.config)),
  ];
}

/** Whether `name` is already used by another theme, the default included (case-insensitive). */
export function isThemeNameTaken(doc: UxmConfigDocument, name: string, exceptId?: string): boolean {
  const s = normalizeStudio(doc[UXM_STUDIO_KEY]);
  const needle = name.trim().toLowerCase();
  return [{ id: DEFAULT_THEME_ID, name: s.defaultTheme.name }, ...s.themes].some(
    (t) => t.id !== exceptId && t.name.trim().toLowerCase() === needle,
  );
}

/** `name`, or `name (2)`, `name (3)`, … when it is among `taken` (case-insensitive). */
export function uniqueThemeName(name: string, taken: string[], fallback = 'Imported theme'): string {
  const used = new Set(taken.map((n) => n.trim().toLowerCase()));
  const base = name.trim() || fallback;
  if (!used.has(base.toLowerCase())) return base;
  for (let i = 2; ; i++) if (!used.has(`${base} (${i})`.toLowerCase())) return `${base} (${i})`;
}

// ── Writing ────────────────────────────────────────────────────────────────

/*
 * An empty `brand` is only written where there was one: uxm-studio shows the
 * viax logos for a realm whose default theme has no `brand` at all, and `{}`
 * would turn that off.
 */
/** @internal Writes a normalised `uxmStudio`, keeping the rest of the document. */
export function withStudio(doc: UxmConfigDocument, studio: UxmStudioSection): UxmConfigDocument {
  const hadBrand = 'brand' in asRecord(doc[UXM_STUDIO_KEY]);
  if (hadBrand || Object.keys(studio.brand).length > 0) return { ...doc, [UXM_STUDIO_KEY]: studio };
  const { brand: _brand, ...rest } = studio;
  return { ...doc, [UXM_STUDIO_KEY]: rest };
}

/** @internal Writes the `portals` map, keeping the rest of the document. */
export function withPortals(doc: UxmConfigDocument, portals: PortalMap): UxmConfigDocument {
  return { ...doc, [UXM_PORTALS_KEY]: portals };
}

/**
 * Writes a theme's `{ overrides, brand }` into its slot: the default at the top
 * level of `uxmStudio`, a named theme in `themes[]`. The config is sanitised.
 *
 * A named theme that doesn't exist is never created here — the document comes
 * back unchanged. Check {@link themeMeta} first when that has to be an error
 * (it was deleted elsewhere while being edited).
 */
export function withThemeConfig(doc: UxmConfigDocument, id: string, config: UxmTheme): UxmConfigDocument {
  const s = normalizeStudio(doc[UXM_STUDIO_KEY]);
  const clean = sanitizeTheme(config);
  if (id === DEFAULT_THEME_ID) return withStudio(doc, { ...s, overrides: clean.overrides, brand: clean.brand });
  if (!s.themes.some((t) => t.id === id)) return doc;
  return withStudio(doc, { ...s, themes: s.themes.map((t) => (t.id === id ? { ...t, config: clean } : t)) });
}

/**
 * Adds a theme cloned from `cloneFromId` (the default when that is missing or
 * unknown). The host supplies `id` — this library never generates one.
 */
export function withThemeAdded(
  doc: UxmConfigDocument,
  theme: { id: string; name: string; description?: string; cloneFromId?: string },
): UxmConfigDocument {
  const s = normalizeStudio(doc[UXM_STUDIO_KEY]);
  const source =
    (theme.cloneFromId ? themeConfig(doc, theme.cloneFromId) : null) ?? themeConfig(doc, DEFAULT_THEME_ID)!;
  const added: NamedTheme = {
    id: theme.id,
    name: theme.name.trim(),
    description: (theme.description ?? '').trim(),
    config: structuredClone(source),
  };
  return withStudio(doc, { ...s, themes: [...s.themes, added] });
}

/** Renames a theme or changes its description (the default's go to `defaultTheme`). */
export function withThemeRenamed(doc: UxmConfigDocument, id: string, meta: ThemeMeta): UxmConfigDocument {
  const s = normalizeStudio(doc[UXM_STUDIO_KEY]);
  const next = { name: meta.name.trim(), description: (meta.description ?? '').trim() };
  if (id === DEFAULT_THEME_ID) return withStudio(doc, { ...s, defaultTheme: next });
  return withStudio(doc, { ...s, themes: s.themes.map((t) => (t.id === id ? { ...t, ...next } : t)) });
}

/**
 * Deletes a named theme and, in the same document, moves every portal that
 * wore it back to the default (`themeId: ''`). The default is never deleted.
 */
export function withThemeDeleted(doc: UxmConfigDocument, id: string): UxmConfigDocument {
  if (id === DEFAULT_THEME_ID) return doc;
  const s = normalizeStudio(doc[UXM_STUDIO_KEY]);
  const out = withStudio(doc, { ...s, themes: s.themes.filter((t) => t.id !== id) });
  if (!(UXM_PORTALS_KEY in doc)) return out;
  const portals = normalizePortals(doc[UXM_PORTALS_KEY]);
  const reconciled = Object.fromEntries(
    Object.entries(portals).map(([pid, p]) => [pid, p.themeId === id ? { ...p, themeId: '' } : p]),
  );
  return withPortals(out, reconciled);
}

/**
 * Adds or updates a portal, keeping the fields `patch` doesn't name. A
 * `themeId` of {@link DEFAULT_THEME_ID} is stored as `''`, as every reader expects.
 */
export function withPortal(doc: UxmConfigDocument, id: string, patch: Partial<PortalEntry>): UxmConfigDocument {
  const portals = normalizePortals(doc[UXM_PORTALS_KEY]);
  const prev = portals[id] ?? { name: '', themeId: '' };
  const themeId = String(patch.themeId ?? prev.themeId).trim();
  const entry: PortalEntry = {
    ...prev,
    ...patch,
    name: String(patch.name ?? prev.name).trim(),
    themeId: themeId === DEFAULT_THEME_ID ? '' : themeId,
  };
  return withPortals(doc, { ...portals, [id]: entry });
}

/** Adds a portal as `{ name, themeId: '' }` when it isn't listed yet; an existing entry is left as it is. */
export function withPortalListed(doc: UxmConfigDocument, id: string, name: string): UxmConfigDocument {
  if (normalizePortals(doc[UXM_PORTALS_KEY])[id]) return doc;
  return withPortal(doc, id, { name, themeId: '' });
}

/** Removes a portal from the map. */
export function withoutPortal(doc: UxmConfigDocument, id: string): UxmConfigDocument {
  const { [id]: _removed, ...rest } = normalizePortals(doc[UXM_PORTALS_KEY]);
  return withPortals(doc, rest);
}
