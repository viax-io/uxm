import { describe, expect, it } from 'vitest';

import {
  UxmConfigOpError,
  applyUxmConfigOp,
  exportPortals,
  exportTheme,
  exportThemes,
  isUxmConfigOpError,
  listThemes,
  normalizePortals,
  themeMeta,
} from '@/themes';
import type { UxmConfigDocument, UxmConfigOpErrorCode } from '@/themes';

const red = { overrides: { badge: { color: 'red' } }, brand: {} };
const doc = (): UxmConfigDocument => ({
  uxmStudio: {
    overrides: {}, brand: {}, themesVersion: 2, defaultTheme: { name: 'Default', description: '' },
    themes: [{ id: 't-red', name: 'Red', description: '', config: red }],
  },
  portals: { 'vx-a': { name: 'A', themeId: 't-red' } },
});

let n = 0;
const ctx = { newId: () => `new-${++n}` };

/** The code an op is refused with. */
function refused(d: UxmConfigDocument, op: unknown, c: Parameters<typeof applyUxmConfigOp>[2] = ctx): UxmConfigOpErrorCode {
  try {
    applyUxmConfigOp(d, op, c);
  } catch (e) {
    expect(e).toBeInstanceOf(UxmConfigOpError);
    return (e as UxmConfigOpError).code;
  }
  throw new Error('the op was applied');
}

describe('applyUxmConfigOp — themes', () => {
  it('adds a copy of the theme it names and returns its id', () => {
    const r = applyUxmConfigOp(doc(), { type: 'theme.add', name: ' Blue ', cloneFromId: 't-red' }, ctx);
    expect(themeMeta(r.doc, r.themeId!)).toEqual({ name: 'Blue', description: '' });
    expect(exportTheme(r.doc, r.themeId!)?.overrides).toEqual(red.overrides);
  });

  it('refuses an empty or taken name, the default’s included and case-insensitively', () => {
    expect(refused(doc(), { type: 'theme.add', name: '  ' })).toBe('theme-name-required');
    expect(refused(doc(), { type: 'theme.add', name: 'red' })).toBe('theme-name-taken');
    expect(refused(doc(), { type: 'theme.add', name: 'DEFAULT' })).toBe('theme-name-taken');
  });

  it('renames, keeping its own name allowed, and refuses a theme deleted meanwhile', () => {
    const r = applyUxmConfigOp(doc(), { type: 'theme.rename', id: 't-red', name: 'Red', description: 'warm' }, ctx);
    expect(themeMeta(r.doc, 't-red')).toEqual({ name: 'Red', description: 'warm' });
    expect(refused(doc(), { type: 'theme.rename', id: 'gone', name: 'X' })).toBe('theme-missing');
    expect(refused(doc(), { type: 'theme.rename', id: 't-red', name: 'Default' })).toBe('theme-name-taken');
  });

  it('deletes a theme and moves its portals to the default; never the default; a gone one writes nothing', () => {
    const r = applyUxmConfigOp(doc(), { type: 'theme.delete', id: 't-red' }, ctx);
    expect(listThemes(r.doc)).toHaveLength(1);
    expect(normalizePortals(r.doc.portals)['vx-a'].themeId).toBe('');
    expect(refused(doc(), { type: 'theme.delete', id: 'default' })).toBe('theme-default-locked');
    const d = doc();
    expect(applyUxmConfigOp(d, { type: 'theme.delete', id: 'gone' }, ctx).doc).toBe(d);
  });

  it('imports a theme file as a new theme or over one, and refuses a non-file', () => {
    const file = exportTheme(doc(), 't-red');
    const created = applyUxmConfigOp(doc(), { type: 'theme.import', file, name: 'Copy' }, ctx);
    expect(themeMeta(created.doc, created.themeId!)?.name).toBe('Copy');
    const replaced = applyUxmConfigOp(doc(), { type: 'theme.import', file, name: 'Default', targetId: 'default' }, ctx);
    expect(replaced.themeId).toBe('default');
    expect(exportTheme(replaced.doc, 'default')?.overrides).toEqual(red.overrides);
    expect(refused(doc(), { type: 'theme.import', file: { nope: 1 }, name: 'X' })).toBe('theme-file-invalid');
    expect(refused(doc(), { type: 'theme.import', file, name: 'X', targetId: 'gone' })).toBe('theme-missing');
  });

  it('bulk-imports themes with a summary, sanitising the options', () => {
    const file = exportThemes(doc());
    const r = applyUxmConfigOp(doc(), { type: 'themes.import', file, options: { mode: 'bogus', onConflict: 'x' } }, ctx);
    expect(r.summary).toEqual({ added: 0, overwritten: 0, skipped: 2, removed: 0 });
    expect(refused(doc(), { type: 'themes.import', file: [], options: {} })).toBe('themes-file-invalid');
  });
});

describe('applyUxmConfigOp — portals', () => {
  it('adds, renames with a theme in one write, and refuses duplicates and gaps', () => {
    const added = applyUxmConfigOp(doc(), { type: 'portal.save', id: 'vx-b', name: 'B', isNew: true }, ctx);
    expect(normalizePortals(added.doc.portals)['vx-b']).toEqual({ name: 'B', themeId: '' });
    const saved = applyUxmConfigOp(doc(), { type: 'portal.save', id: 'vx-a', name: 'A2', themeId: 'default' }, ctx);
    expect(normalizePortals(saved.doc.portals)['vx-a']).toEqual({ name: 'A2', themeId: '' });
    expect(refused(doc(), { type: 'portal.save', id: 'vx-a', name: 'A', isNew: true })).toBe('portal-exists');
    expect(refused(doc(), { type: 'portal.save', id: 'vx b', name: 'B', isNew: true })).toBe('portal-id-invalid');
    expect(refused(doc(), { type: 'portal.save', id: 'vx-b', name: ' ', isNew: true })).toBe('portal-name-required');
    expect(refused(doc(), { type: 'portal.save', id: 'vx-gone', name: 'G' })).toBe('portal-missing');
    expect(refused(doc(), { type: 'portal.save', id: 'vx-a', name: 'A', themeId: 'gone' })).toBe('theme-missing');
  });

  it('assigns a theme; a locked portal is listed on first touch and never removed', () => {
    const locked = { ...ctx, lockedPortals: [{ id: 'modo', name: 'modo' }] };
    const r = applyUxmConfigOp(doc(), { type: 'portal.assign', id: 'modo', themeId: 't-red' }, locked);
    expect(normalizePortals(r.doc.portals).modo).toEqual({ name: 'modo', themeId: 't-red' });
    expect(refused(r.doc, { type: 'portal.remove', id: 'modo' }, locked)).toBe('portal-locked');
    expect(refused(doc(), { type: 'portal.assign', id: 'vx-gone', themeId: '' })).toBe('portal-missing');
  });

  it('removes a portal; a gone one writes nothing', () => {
    expect(normalizePortals(applyUxmConfigOp(doc(), { type: 'portal.remove', id: 'vx-a' }, ctx).doc.portals)).toEqual({});
    const d = doc();
    expect(applyUxmConfigOp(d, { type: 'portal.remove', id: 'vx-gone' }, ctx).doc).toBe(d);
  });

  it('a replacing list import keeps a locked portal', () => {
    const locked = { ...ctx, lockedPortals: [{ id: 'vx-a', name: 'A' }] };
    const file = { ...exportPortals(doc()), portals: { 'vx-z': { name: 'Z', themeId: '' } } };
    const r = applyUxmConfigOp(doc(), { type: 'portals.import', file, options: { mode: 'replace' } }, locked);
    expect(Object.keys(normalizePortals(r.doc.portals)).sort()).toEqual(['vx-a', 'vx-z']);
    expect(r.summary?.removed).toBe(0);
  });
});

describe('applyUxmConfigOp — input from a browser', () => {
  it('refuses what is not an op, and fields of the wrong type', () => {
    expect(refused(doc(), null)).toBe('invalid-op');
    expect(refused(doc(), { type: 'theme.wipe' })).toBe('invalid-op');
    expect(refused(doc(), { type: 'theme.rename', id: 7, name: 'X' })).toBe('invalid-op');
  });

  it('recognises a refused op that crossed a boundary as a plain object', () => {
    expect(isUxmConfigOpError({ code: 'theme-missing', message: '' })).toBe(true);
    expect(isUxmConfigOpError({ code: 'nope' })).toBe(false);
    expect(isUxmConfigOpError(new Error('x'))).toBe(false);
  });
});
