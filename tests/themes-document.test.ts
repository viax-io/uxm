import { describe, expect, it } from 'vitest';

import {
  DEFAULT_THEME_ID,
  UxmConfigParseError,
  isThemeNameTaken,
  listThemes,
  normalizeStudio,
  parseUxmConfig,
  resolveTheme,
  resolvedThemeId,
  sanitizeTheme,
  themeConfig,
  withPortal,
  withPortalListed,
  withThemeAdded,
  withThemeConfig,
  withThemeDeleted,
  withThemeRenamed,
  withoutPortal,
} from '@/themes';
import type { UxmConfigDocument } from '@/themes';

/*
 * The document is the contract between apps: uxm-studio writes it, modo and
 * every generated portal read it. These pin the rules both copies of this code
 * agreed on before it moved here.
 */

const blue = { overrides: { badge: { color: 'blue' } }, brand: { fontFamily: 'Inter' } };
const red = { overrides: { badge: { color: 'red' } }, brand: {} };

const doc = (): UxmConfigDocument => ({
  uxmStudio: {
    ...blue,
    themesVersion: 2,
    defaultTheme: { name: 'Brand', description: '' },
    themes: [{ id: 't-red', name: 'Red', description: 'r', config: red, extra: 1 }],
    hostKey: 'kept',
  },
  portals: { 'vx-a': { name: 'A', themeId: 't-red' }, 'vx-b': { name: 'B', themeId: '' } },
  generatedPortals: { a: { title: 'A' } },
});

describe('parseUxmConfig', () => {
  it('reads nothing as an empty document', () => {
    for (const raw of [null, undefined, '', 'null']) expect(parseUxmConfig(raw)).toEqual({});
  });
  it('reads a JSON string or an object', () => {
    expect(parseUxmConfig('{"a":1}')).toEqual({ a: 1 });
    expect(parseUxmConfig({ a: 1 })).toEqual({ a: 1 });
  });
  it('throws on text it cannot read, so nothing overwrites it', () => {
    expect(() => parseUxmConfig('{oops')).toThrow(UxmConfigParseError);
    expect(() => parseUxmConfig('[1]')).toThrow(UxmConfigParseError);
  });
});

describe('normalizeStudio', () => {
  it('upgrades v1 / missing to v2 with a named default', () => {
    expect(normalizeStudio(undefined)).toEqual({
      overrides: {}, brand: {}, themesVersion: 2, defaultTheme: { name: 'Default', description: '' }, themes: [],
    });
    expect(normalizeStudio(blue)).toMatchObject({ ...blue, themesVersion: 2, themes: [] });
  });
  it('drops themes without a string id and name, keeps unknown keys', () => {
    const s = normalizeStudio({ themes: [{ id: 1, name: 'x' }, { id: 'a', name: 'A', config: {}, extra: true }], k: 1 });
    expect(s.k).toBe(1);
    expect(s.themes).toHaveLength(1);
    expect(s.themes[0].extra).toBe(true);
  });
});

describe('sanitizeTheme', () => {
  it('keeps only object-valued component overrides', () => {
    expect(sanitizeTheme({ overrides: { a: null, b: [], c: { x: 1 } }, brand: [] })).toEqual({
      overrides: { c: { x: 1 } }, brand: {},
    });
  });
});

describe('resolving a portal\'s theme', () => {
  it('wears the assigned theme when it exists', () => {
    expect(resolvedThemeId(doc(), 'vx-a')).toBe('t-red');
    expect(resolveTheme(doc(), 'vx-a')).toEqual(red);
  });
  it('falls back to the default for no / unknown / dangling assignments', () => {
    const d = withPortal(doc(), 'vx-c', { name: 'C', themeId: 'gone' });
    for (const id of ['vx-b', 'vx-c', 'vx-none', undefined]) expect(resolveTheme(d, id)).toEqual(blue);
  });
  it('is null (the shipped look) when the default changes nothing', () => {
    expect(resolveTheme({})).toBeNull();
    expect(resolveTheme({ uxmStudio: { overrides: {}, brand: {} } })).toBeNull();
  });
});

describe('editing themes', () => {
  it('keeps every key it does not own', () => {
    const next = withThemeConfig(doc(), DEFAULT_THEME_ID, red);
    expect(next.generatedPortals).toEqual(doc().generatedPortals);
    expect((next.uxmStudio as Record<string, unknown>).hostKey).toBe('kept');
    expect(themeConfig(next, DEFAULT_THEME_ID)).toEqual(red);
  });
  it('never creates a named theme by writing its config', () => {
    const d = doc();
    expect(withThemeConfig(d, 'nope', red)).toBe(d);
  });
  it('writes no empty brand where there was none', () => {
    const next = withThemeConfig({ uxmStudio: { overrides: {} } }, DEFAULT_THEME_ID, { overrides: {}, brand: {} });
    expect('brand' in (next.uxmStudio as object)).toBe(false);
  });
  it('clones a new theme from the given one, else the default', () => {
    const a = withThemeAdded(doc(), { id: 'n1', name: ' New ', cloneFromId: 't-red' });
    expect(themeConfig(a, 'n1')).toEqual(red);
    const b = withThemeAdded(doc(), { id: 'n2', name: 'X', cloneFromId: 'gone' });
    expect(themeConfig(b, 'n2')).toEqual(blue);
    expect(listThemes(a).map((t) => t.name)).toEqual(['Brand', 'Red', 'New']);
  });
  it('renames the default into defaultTheme', () => {
    const d = withThemeRenamed(doc(), DEFAULT_THEME_ID, { name: 'Main', description: 'd' });
    expect(normalizeStudio(d.uxmStudio).defaultTheme).toEqual({ name: 'Main', description: 'd' });
  });
  it('deletes a theme and sends its portals back to the default in one document', () => {
    const d = withThemeDeleted(doc(), 't-red');
    expect(themeConfig(d, 't-red')).toBeNull();
    expect((d.portals as Record<string, { themeId: string }>)['vx-a'].themeId).toBe('');
    expect(withThemeDeleted(doc(), DEFAULT_THEME_ID)).toEqual(doc());
  });
  it('compares names case-insensitively, the default included', () => {
    expect(isThemeNameTaken(doc(), ' brand ')).toBe(true);
    expect(isThemeNameTaken(doc(), 'red', 't-red')).toBe(false);
  });
});

describe('portals', () => {
  it('stores the default as an empty themeId', () => {
    const d = withPortal(doc(), 'vx-b', { themeId: DEFAULT_THEME_ID });
    expect((d.portals as Record<string, unknown>)['vx-b']).toEqual({ name: 'B', themeId: '' });
  });
  it('lists a portal once and leaves an existing entry alone', () => {
    const d = withPortalListed(doc(), 'vx-a', 'Renamed');
    expect((d.portals as Record<string, { name: string }>)['vx-a'].name).toBe('A');
    expect(Object.keys(withPortalListed(doc(), 'vx-new', 'New').portals as object)).toContain('vx-new');
  });
  it('removes a portal', () => {
    expect(Object.keys(withoutPortal(doc(), 'vx-a').portals as object)).toEqual(['vx-b']);
  });
  it('reports who wears which theme', () => {
    const rows = listThemes(doc());
    expect(rows.find((r) => r.id === 't-red')?.wornBy).toEqual(['vx-a']);
    expect(rows.find((r) => r.isDefault)?.wornBy).toEqual(['vx-b']);
  });
});
