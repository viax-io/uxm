import {
  isThemeNameTaken,
  isValidPortalId,
  normalizePortals,
  themeMeta,
  withPortal,
  withPortalListed,
  withThemeAdded,
  withThemeDeleted,
  withThemeRenamed,
  withoutPortal,
} from './document';
import {
  parsePortalsFile,
  parseThemeFile,
  parseThemesFile,
  withPortalsImported,
  withThemeImported,
  withThemesImported,
} from './files';
import { DEFAULT_THEME_ID, UXM_PORTALS_KEY } from './types';

import type { ImportOptions, ImportSummary } from './files';
import type { UxmConfigDocument } from './types';

/*
 * Every change a theme or portal manager makes, as plain data.
 *
 * Why data and not a `doc => doc` function: a manager runs in the browser, but
 * the host may apply the change on its server (modo does it in a Server
 * Action, which can't receive a function). So the UI sends an op, and the one
 * function below validates and applies it — on the client in one host, on the
 * server in another, with the same rules in both.
 *
 * Everything here may arrive from a browser: `applyUxmConfigOp` checks the
 * shape of the op and of every file it carries before touching the document.
 */

/** One change to the document, as a manager sends it to its host. */
export type UxmConfigOp =
  /** A new theme, a copy of `cloneFromId` (the default when missing or unknown). */
  | { type: 'theme.add'; name: string; description?: string; cloneFromId?: string }
  /** A theme's new name and description (the default's included). */
  | { type: 'theme.rename'; id: string; name: string; description?: string }
  /** Deletes a theme; the portals that wore it go back to the default. */
  | { type: 'theme.delete'; id: string }
  /** A theme file (`parseThemeFile`) as a new theme, or over `targetId`'s name, description and look. */
  | { type: 'theme.import'; file: unknown; name: string; targetId?: string }
  /** A themes file or a full backup, merged in or replacing every theme. */
  | { type: 'themes.import'; file: unknown; options: ImportOptions }
  /** Adds a portal (`isNew`) or renames one; with `themeId`, also sets its theme in the same write. */
  | { type: 'portal.save'; id: string; name: string; themeId?: string; isNew?: boolean }
  /** Which theme a portal wears (`''` or `'default'` = the default). */
  | { type: 'portal.assign'; id: string; themeId: string }
  /** Takes a portal off the list (it then wears the default). */
  | { type: 'portal.remove'; id: string }
  /** A portal-list file or a full backup, merged in or replacing the list. */
  | { type: 'portals.import'; file: unknown; options: ImportOptions };

export type UxmConfigOpType = UxmConfigOp['type'];

/** Why an op was refused. A manager translates the code; `message` is English for logs and hosts without one. */
export type UxmConfigOpErrorCode =
  /** Not an op this library knows, or a field of the wrong type. */
  | 'invalid-op'
  /** A theme's name is empty. */
  | 'theme-name-required'
  /** Another theme (the default included) already has this name. */
  | 'theme-name-taken'
  /** The theme was deleted (in another tab, or another app) meanwhile. */
  | 'theme-missing'
  /** The default theme can't be deleted. */
  | 'theme-default-locked'
  /** The file isn't a theme export. */
  | 'theme-file-invalid'
  /** The file isn't a themes export or a full backup. */
  | 'themes-file-invalid'
  /** The portal id is empty or has whitespace. */
  | 'portal-id-invalid'
  /** A portal's name is empty. */
  | 'portal-name-required'
  /** A portal with this id is already listed. */
  | 'portal-exists'
  /** The portal was taken off the list meanwhile. */
  | 'portal-missing'
  /** The portal is one the host keeps on the list (`lockedPortals`). */
  | 'portal-locked'
  /** The file isn't a portal-list export or a full backup with one. */
  | 'portals-file-invalid';

const MESSAGES: Record<UxmConfigOpErrorCode, string> = {
  'invalid-op': 'This change is not one the UXM config understands.',
  'theme-name-required': 'A theme needs a name.',
  'theme-name-taken': 'A theme with this name already exists.',
  'theme-missing': 'That theme no longer exists.',
  'theme-default-locked': 'The default theme cannot be deleted.',
  'theme-file-invalid': 'This file is not a valid UXM theme export.',
  'themes-file-invalid': 'This file is not a valid UXM themes export.',
  'portal-id-invalid': 'A portal id must not be empty or contain spaces.',
  'portal-name-required': 'A portal needs a name.',
  'portal-exists': 'This portal is already listed.',
  'portal-missing': 'That portal is no longer listed.',
  'portal-locked': 'This portal stays on the list; set its theme to Default instead.',
  'portals-file-invalid': 'This file is not a valid UXM portal list export.',
};

/** An op was refused. Nothing was changed. */
export class UxmConfigOpError extends Error {
  readonly code: UxmConfigOpErrorCode;
  constructor(code: UxmConfigOpErrorCode, message: string = MESSAGES[code]) {
    super(message);
    this.name = 'UxmConfigOpError';
    this.code = code;
  }
}

/**
 * Whether `e` is a refused op — also one that crossed a boundary as a plain
 * `{ code }` object (a Server Action's error), as long as the code is known.
 */
export function isUxmConfigOpError(e: unknown): e is { code: UxmConfigOpErrorCode; message: string } {
  return !!e && typeof e === 'object' && typeof (e as { code?: unknown }).code === 'string'
    && (e as { code: string }).code in MESSAGES;
}

/** What the host supplies to {@link applyUxmConfigOp}. */
export interface UxmConfigOpContext {
  /** A fresh theme id (`crypto.randomUUID`, typically). The library never generates one. */
  newId: () => string;
  /**
   * Portals the host keeps on the list whatever the document says (modo lists
   * itself). They are added to the map when an op touches them and can't be
   * removed. Applying an op does not add them otherwise.
   */
  lockedPortals?: { id: string; name: string }[];
}

/** The document after an op, plus what the op produced. */
export interface UxmConfigOpResult {
  doc: UxmConfigDocument;
  /** `theme.add` / `theme.import`: the id of the theme created or replaced. */
  themeId?: string;
  /** `themes.import` / `portals.import`: what the import did. */
  summary?: ImportSummary;
}

// ── Shape checks (the op may come straight from a browser) ─────────────────

const fail = (code: UxmConfigOpErrorCode): never => {
  throw new UxmConfigOpError(code);
};

const str = (v: unknown, optional = false): string => {
  if (typeof v === 'string') return v;
  if (optional && v == null) return '';
  return fail('invalid-op');
};

const importOptions = (v: unknown): ImportOptions => {
  const o = v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
  return {
    mode: o.mode === 'replace' ? 'replace' : 'merge',
    onConflict: o.onConflict === 'overwrite' ? 'overwrite' : 'skip',
  };
};

const themeName = (doc: UxmConfigDocument, raw: unknown, exceptId?: string): string => {
  const name = str(raw).trim();
  if (!name) fail('theme-name-required');
  if (isThemeNameTaken(doc, name, exceptId)) fail('theme-name-taken');
  return name;
};

const requireTheme = (doc: UxmConfigDocument, id: string) => {
  if (!themeMeta(doc, id)) fail('theme-missing');
};

// ── Apply ──────────────────────────────────────────────────────────────────

/**
 * Validates `op` against `doc` and applies it. Pure: the host reads, calls
 * this, and writes the result — inside `repository.update`, so the read is
 * fresh:
 *
 * ```ts
 * let result: UxmConfigOpResult;
 * await repository.update((doc) => (result = applyUxmConfigOp(doc, op, ctx)).doc);
 * ```
 *
 * Throws {@link UxmConfigOpError} when the op is refused (an empty or taken
 * name, a theme deleted meanwhile, a file that isn't an export, …). An op that
 * changes nothing returns the same `doc`, so `update` writes nothing.
 */
export function applyUxmConfigOp(
  doc: UxmConfigDocument,
  op: UxmConfigOp | unknown,
  ctx: UxmConfigOpContext,
): UxmConfigOpResult {
  if (!op || typeof op !== 'object') return fail('invalid-op');
  const o = op as Record<string, unknown>;
  const locked = ctx.lockedPortals ?? [];
  const lockedOf = (id: string) => locked.find((p) => p.id === id);

  switch (o.type) {
    case 'theme.add': {
      const name = themeName(doc, o.name);
      const id = ctx.newId();
      const cloneFromId = str(o.cloneFromId, true) || undefined;
      return {
        doc: withThemeAdded(doc, { id, name, description: str(o.description, true), cloneFromId }),
        themeId: id,
      };
    }
    case 'theme.rename': {
      const id = str(o.id);
      requireTheme(doc, id);
      const name = themeName(doc, o.name, id);
      return { doc: withThemeRenamed(doc, id, { name, description: str(o.description, true) }) };
    }
    case 'theme.delete': {
      const id = str(o.id);
      if (id === DEFAULT_THEME_ID) fail('theme-default-locked');
      // Already gone (deleted elsewhere): what was asked for is true — nothing to write.
      if (!themeMeta(doc, id)) return { doc };
      return { doc: withThemeDeleted(doc, id) };
    }
    case 'theme.import': {
      const file = parseThemeFile(o.file);
      if (!file) return fail('theme-file-invalid');
      const targetId = str(o.targetId, true) || undefined;
      if (targetId) {
        requireTheme(doc, targetId);
        const name = themeName(doc, o.name, targetId);
        return { doc: withThemeImported(doc, file, { mode: 'replace', name, targetId }), themeId: targetId };
      }
      const name = themeName(doc, o.name);
      const newId = ctx.newId();
      return { doc: withThemeImported(doc, file, { mode: 'create', name, newId }), themeId: newId };
    }
    case 'themes.import': {
      const file = parseThemesFile(o.file);
      if (!file) return fail('themes-file-invalid');
      return withThemesImported(doc, file, importOptions(o.options), ctx.newId);
    }
    case 'portal.save': {
      const id = str(o.id).trim();
      if (!isValidPortalId(id)) fail('portal-id-invalid');
      const name = str(o.name).trim();
      if (!name) fail('portal-name-required');
      const listed = !!normalizePortals(doc[UXM_PORTALS_KEY])[id];
      if (o.isNew === true && (listed || lockedOf(id))) fail('portal-exists');
      if (o.isNew !== true && !listed && !lockedOf(id)) fail('portal-missing');
      if (o.themeId === undefined) return { doc: withPortal(doc, id, { name }) };
      const themeId = str(o.themeId).trim();
      if (themeId && themeId !== DEFAULT_THEME_ID) requireTheme(doc, themeId);
      return { doc: withPortal(doc, id, { name, themeId }) };
    }
    case 'portal.assign': {
      const id = str(o.id);
      const themeId = str(o.themeId).trim();
      if (themeId && themeId !== DEFAULT_THEME_ID) requireTheme(doc, themeId);
      const lock = lockedOf(id);
      const base = lock ? withPortalListed(doc, lock.id, lock.name) : doc;
      if (!normalizePortals(base[UXM_PORTALS_KEY])[id]) fail('portal-missing');
      return { doc: withPortal(base, id, { themeId }) };
    }
    case 'portal.remove': {
      const id = str(o.id);
      if (lockedOf(id)) fail('portal-locked');
      if (!normalizePortals(doc[UXM_PORTALS_KEY])[id]) return { doc };
      return { doc: withoutPortal(doc, id) };
    }
    case 'portals.import': {
      const file = parsePortalsFile(o.file);
      if (!file) return fail('portals-file-invalid');
      const r = withPortalsImported(doc, file, importOptions(o.options));
      // A replace drops what isn't in the file — but never a locked portal.
      let next = r.doc;
      for (const p of locked) {
        const before = normalizePortals(doc[UXM_PORTALS_KEY])[p.id];
        if (before && !normalizePortals(next[UXM_PORTALS_KEY])[p.id]) {
          next = withPortal(next, p.id, before);
          r.summary.removed = Math.max(0, r.summary.removed - 1);
        }
      }
      return { doc: next, summary: r.summary };
    }
    default:
      return fail('invalid-op');
  }
}
