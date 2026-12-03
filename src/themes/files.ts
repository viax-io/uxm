import {
  normalizePortals,
  normalizeStudio,
  sanitizeTheme,
  themeConfig,
  themeMeta,
  uniqueThemeName,
  withPortals,
  withStudio,
  withThemeConfig,
  withThemeRenamed,
} from './document';
import { DEFAULT_THEME_ID, UXM_PORTALS_KEY, UXM_STUDIO_KEY } from './types';

import type { NamedTheme, PortalMap, ThemeMeta, UxmConfigDocument, UxmStudioSection, UxmTheme } from './types';

/*
 * The files a theme manager downloads and reads back, so a file from any app
 * (or any realm) imports into any other. The formats are frozen — files
 * already on people's disks must keep importing:
 *
 *   one theme    { schemaVersion: 1, name, description, overrides, brand }
 *   all themes   { schemaVersion: 1, kind: 'uxm-themes', defaultTheme: { name, description, overrides, brand },
 *                  themes: [{ id, name, description, config }] }
 *   app list     { schemaVersion: 1, kind: 'uxm-portals', portals: { [id]: { name, themeId } } }
 *   full backup  the whole document (recognised by an object-valued `uxmStudio`)
 *
 * A full backup is also accepted wherever a themes file or an app list is.
 */

const isObject = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);

// null is harmless (every read is `?? {}`); an array would be walked as a
// Record<componentId, …> and emit numeric-index selectors.
const isConfigBag = (v: unknown) => v == null || isObject(v);

export const THEME_FILE_SCHEMA_VERSION = 1;
export const THEMES_FILE_KIND = 'uxm-themes';
export const PORTALS_FILE_KIND = 'uxm-portals';

/** One exported theme. */
export interface ThemeFile extends Record<string, unknown> {
  schemaVersion: typeof THEME_FILE_SCHEMA_VERSION;
  name?: unknown;
  description?: unknown;
  overrides?: unknown;
  brand?: unknown;
}

/** Every theme of a realm, as written by {@link exportThemes}. */
export interface ThemesFile {
  schemaVersion: 1;
  kind: typeof THEMES_FILE_KIND;
  defaultTheme: ThemeMeta & UxmTheme;
  themes: { id: string; name: string; description: string; config: UxmTheme }[];
}

/** A realm's app list, as written by {@link exportPortals}. */
export interface PortalsFile {
  schemaVersion: 1;
  kind: typeof PORTALS_FILE_KIND;
  portals: PortalMap;
}

/** The themes read out of a themes file or a full backup. */
export interface ThemesImport {
  defaultTheme: (ThemeMeta & { config: UxmTheme }) | null;
  themes: NamedTheme[];
}

export type ImportMode = 'merge' | 'replace';
export type ImportConflict = 'overwrite' | 'skip';
export interface ImportOptions {
  mode: ImportMode;
  /** For a merge: what happens to an entry that's already there. */
  onConflict: ImportConflict;
}
export interface ImportSummary {
  added: number;
  overwritten: number;
  skipped: number;
  /** Replace only: entries that were there and aren't in the file. */
  removed: number;
}

// ── One theme ──────────────────────────────────────────────────────────────

/** A theme as a portable file; null when `id` is unknown. */
export function exportTheme(doc: UxmConfigDocument, id: string): ThemeFile | null {
  const meta = themeMeta(doc, id);
  const config = themeConfig(doc, id);
  if (!meta || !config) return null;
  return { schemaVersion: THEME_FILE_SCHEMA_VERSION, name: meta.name, description: meta.description, ...config };
}

/** The parsed file when it's a single-theme export, else null. */
export function parseThemeFile(raw: unknown): ThemeFile | null {
  if (!isObject(raw) || raw.schemaVersion !== THEME_FILE_SCHEMA_VERSION) return null;
  if (!isConfigBag(raw.overrides) || !isConfigBag(raw.brand)) return null;
  return raw as ThemeFile;
}

/**
 * Imports a theme file: as a new theme (`create`, under `newId` — the host
 * generates it), or over an existing theme's name, description and look
 * (`replace`, the default's slot included).
 */
export function withThemeImported(
  doc: UxmConfigDocument,
  file: ThemeFile,
  opts: { mode: 'create'; name: string; newId: string } | { mode: 'replace'; name: string; targetId: string },
): UxmConfigDocument {
  const config = sanitizeTheme({ overrides: file.overrides ?? {}, brand: file.brand ?? {} });
  const description = String(file.description ?? '').trim();
  if (opts.mode === 'create') {
    const s = normalizeStudio(doc[UXM_STUDIO_KEY]);
    const theme: NamedTheme = { id: opts.newId, name: opts.name.trim(), description, config: structuredClone(config) };
    return withStudio(doc, { ...s, themes: [...s.themes, theme] });
  }
  return withThemeConfig(
    withThemeRenamed(doc, opts.targetId, { name: opts.name, description }),
    opts.targetId,
    config,
  );
}

// ── All themes ─────────────────────────────────────────────────────────────

/** Every theme in the document, as a file. */
export function exportThemes(doc: UxmConfigDocument): ThemesFile {
  const s = normalizeStudio(doc[UXM_STUDIO_KEY]);
  return {
    schemaVersion: 1,
    kind: THEMES_FILE_KIND,
    defaultTheme: { ...s.defaultTheme, overrides: s.overrides, brand: s.brand },
    themes: s.themes.map((t) => ({ id: t.id, name: t.name, description: t.description ?? '', config: t.config })),
  };
}

/** The themes in a themes file or a full backup, else null. */
export function parseThemesFile(raw: unknown): ThemesImport | null {
  if (!isObject(raw)) return null;
  if (raw.kind === THEMES_FILE_KIND && raw.schemaVersion === 1) {
    if (!Array.isArray(raw.themes)) return null;
    const d = raw.defaultTheme;
    const studio = normalizeStudio({
      ...(isObject(d)
        ? { overrides: d.overrides, brand: d.brand, defaultTheme: { name: d.name, description: d.description } }
        : {}),
      themes: raw.themes,
    });
    return {
      defaultTheme: isObject(d)
        ? { ...studio.defaultTheme, config: { overrides: studio.overrides, brand: studio.brand } }
        : null,
      themes: studio.themes,
    };
  }
  const section = raw[UXM_STUDIO_KEY];
  if (isObject(section)) {
    const s = normalizeStudio(section);
    // A backup whose default theme was never set brings none (not an empty one).
    const hasDefault = 'overrides' in section || 'brand' in section;
    return {
      defaultTheme: hasDefault ? { ...s.defaultTheme, config: { overrides: s.overrides, brand: s.brand } } : null,
      themes: s.themes,
    };
  }
  return null;
}

/** A theme id a named theme may keep: not empty, not the default's. */
const isUsableThemeId = (id: string) => !!id.trim() && id !== DEFAULT_THEME_ID;

/** Which of `existing` an incoming theme is: the same id, else the same name (case-insensitive). */
export function matchingTheme<T extends { id: string; name: string }>(
  existing: T[],
  incoming: { id: string; name: string },
): T | undefined {
  const name = incoming.name.trim().toLowerCase();
  return existing.find((t) => t.id === incoming.id) ?? existing.find((t) => t.name.trim().toLowerCase() === name);
}

/**
 * Imports themes. The file's default theme becomes the document's default.
 * `merge` adds new themes and, for one already there (same id, else same
 * name), overwrites or skips it; `replace` drops every named theme first.
 * Either way no two themes end up with one name, and portals whose theme is
 * gone wear the default again. `newId` generates ids for themes whose own id
 * is unusable or taken.
 */
export function withThemesImported(
  doc: UxmConfigDocument,
  file: ThemesImport,
  opts: ImportOptions,
  newId: () => string,
): { doc: UxmConfigDocument; summary: ImportSummary } {
  const s = normalizeStudio(doc[UXM_STUDIO_KEY]);
  const summary: ImportSummary = { added: 0, overwritten: 0, skipped: 0, removed: 0 };
  let next: UxmStudioSection;

  if (opts.mode === 'replace') {
    const d = file.defaultTheme;
    next = {
      ...s,
      ...(d
        ? {
            overrides: d.config.overrides,
            brand: d.config.brand,
            defaultTheme: { name: d.name, description: d.description },
          }
        : {}),
      themes: [],
    };
    for (const t of file.themes) {
      const name = uniqueThemeName(t.name, [next.defaultTheme.name, ...next.themes.map((x) => x.name)]);
      const id = isUsableThemeId(t.id) && !next.themes.some((x) => x.id === t.id) ? t.id : newId();
      next.themes.push({ ...structuredClone(t), id, name });
    }
    const kept = new Set(next.themes.map((t) => t.id));
    summary.removed = s.themes.filter((t) => !kept.has(t.id)).length;
    summary.overwritten = s.themes.length - summary.removed + (d ? 1 : 0);
    summary.added = next.themes.length - (s.themes.length - summary.removed);
  } else {
    const themes = [...s.themes];
    next = { ...s, themes };
    const d = file.defaultTheme;
    if (d) {
      if (opts.onConflict === 'overwrite') {
        next.overrides = d.config.overrides;
        next.brand = d.config.brand;
        next.defaultTheme = { name: d.name, description: d.description };
        summary.overwritten++;
      } else summary.skipped++;
    }
    for (const t of file.themes) {
      const match = matchingTheme(themes, t);
      const i = match ? themes.indexOf(match) : -1;
      if (i >= 0) {
        if (opts.onConflict === 'overwrite') {
          const others = themes.filter((_, j) => j !== i).map((x) => x.name);
          themes[i] = {
            ...themes[i],
            name: uniqueThemeName(t.name, [next.defaultTheme.name, ...others]),
            description: t.description ?? '',
            config: structuredClone(t.config),
          };
          summary.overwritten++;
        } else summary.skipped++;
        continue;
      }
      // Never a second theme under a taken name (the default's included), nor
      // under the default's id or an empty one.
      const name = uniqueThemeName(t.name, [next.defaultTheme.name, ...themes.map((x) => x.name)]);
      const id = isUsableThemeId(t.id) && !themes.some((x) => x.id === t.id) ? t.id : newId();
      themes.push({ ...structuredClone(t), id, name });
      summary.added++;
    }
  }

  // Portals whose theme is gone wear the default again (as a delete does).
  const out = withStudio(doc, next);
  if (!(UXM_PORTALS_KEY in doc)) return { doc: out, summary };
  const ids = new Set(next.themes.map((t) => t.id));
  const reconciled = Object.fromEntries(
    Object.entries(normalizePortals(doc[UXM_PORTALS_KEY])).map(([pid, p]) => [
      pid,
      p.themeId && !ids.has(p.themeId) ? { ...p, themeId: '' } : p,
    ]),
  );
  return { doc: withPortals(out, reconciled), summary };
}

// ── App list ───────────────────────────────────────────────────────────────

/** The app list, as a file. */
export function exportPortals(doc: UxmConfigDocument): PortalsFile {
  return { schemaVersion: 1, kind: PORTALS_FILE_KIND, portals: normalizePortals(doc[UXM_PORTALS_KEY]) };
}

/** The apps in an app-list file or a full backup, else null. */
export function parsePortalsFile(raw: unknown): PortalMap | null {
  if (!isObject(raw)) return null;
  if (raw.kind === PORTALS_FILE_KIND && raw.schemaVersion === 1)
    return isObject(raw.portals) ? normalizePortals(raw.portals) : null;
  // A backup without an app list isn't one: replacing with it would remove every app.
  return isObject(raw[UXM_PORTALS_KEY]) ? normalizePortals(raw[UXM_PORTALS_KEY]) : null;
}

/**
 * Imports apps. An app's theme stays as the file says; one this document
 * doesn't have reads as the default (as any app's does) until a theme with
 * that id arrives.
 */
export function withPortalsImported(
  doc: UxmConfigDocument,
  file: PortalMap,
  opts: ImportOptions,
): { doc: UxmConfigDocument; summary: ImportSummary } {
  const current = normalizePortals(doc[UXM_PORTALS_KEY]);
  const summary: ImportSummary = { added: 0, overwritten: 0, skipped: 0, removed: 0 };
  if (opts.mode === 'replace') {
    for (const id of Object.keys(current)) if (!(id in file)) summary.removed++;
    for (const id of Object.keys(file))
      if (id in current) summary.overwritten++;
      else summary.added++;
    return { doc: withPortals(doc, structuredClone(file)), summary };
  }
  const next = { ...current };
  for (const [id, entry] of Object.entries(file)) {
    if (id in current) {
      if (opts.onConflict === 'overwrite') {
        next[id] = structuredClone(entry);
        summary.overwritten++;
      } else summary.skipped++;
    } else {
      next[id] = structuredClone(entry);
      summary.added++;
    }
  }
  return { doc: withPortals(doc, next), summary };
}

// ── Full backup ────────────────────────────────────────────────────────────

/**
 * The whole document from a full-backup file (marked by an object-valued
 * `uxmStudio`), with `uxmStudio` normalised; else null. Every other key passes
 * through. Restoring it is a plain write of the result — not a merge.
 */
export function parseFullConfigFile(raw: unknown): UxmConfigDocument | null {
  if (!isObject(raw) || !isObject(raw[UXM_STUDIO_KEY])) return null;
  return { ...raw, [UXM_STUDIO_KEY]: normalizeStudio(raw[UXM_STUDIO_KEY]) };
}

// ── File names ─────────────────────────────────────────────────────────────

/** Filesystem-safe kebab-case slug for a download's name (`'theme'` when nothing is left). */
export function fileSlug(name: string, fallback = 'theme'): string {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || fallback
  );
}

/** Local-time `YYYY-MM-DD-HH-MM-SS` stamp, so consecutive downloads never overwrite each other. */
export function fileTimestamp(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `-${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`
  );
}
