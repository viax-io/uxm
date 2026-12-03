import { describe, expect, it } from 'vitest';

import {
  exportPortals,
  exportTheme,
  exportThemes,
  parseFullConfigFile,
  parsePortalsFile,
  parseThemeFile,
  parseThemesFile,
  themeConfig,
  withPortalsImported,
  withThemeImported,
  withThemesImported,
} from '@/themes';
import type { UxmConfigDocument } from '@/themes';

const red = { overrides: { badge: { color: 'red' } }, brand: {} };
const doc = (): UxmConfigDocument => ({
  uxmStudio: {
    overrides: {}, brand: {}, themesVersion: 2, defaultTheme: { name: 'Default', description: '' },
    themes: [{ id: 't-red', name: 'Red', description: '', config: red }],
  },
  portals: { 'vx-a': { name: 'A', themeId: 't-red' } },
});

describe('theme files (formats are frozen: files on disk must keep importing)', () => {
  it('round-trips one theme', () => {
    const file = exportTheme(doc(), 't-red')!;
    expect(file).toEqual({ schemaVersion: 1, name: 'Red', description: '', ...red });
    expect(parseThemeFile(JSON.parse(JSON.stringify(file)))).toEqual(file);
    const next = withThemeImported({}, file, { mode: 'create', name: 'Copy', newId: 'n1' });
    expect(themeConfig(next, 'n1')).toEqual(red);
  });
  it('rejects array-valued bags and other schema versions', () => {
    expect(parseThemeFile({ schemaVersion: 1, overrides: [] })).toBeNull();
    expect(parseThemeFile({ schemaVersion: 2 })).toBeNull();
  });
  it('merges a themes file without duplicating names, and replaces', () => {
    const file = parseThemesFile(exportThemes(doc()))!;
    let n = 0;
    const merged = withThemesImported(doc(), file, { mode: 'merge', onConflict: 'skip' }, () => `id${++n}`);
    expect(merged.summary).toEqual({ added: 0, overwritten: 0, skipped: 2, removed: 0 });
    const replaced = withThemesImported(doc(), { defaultTheme: null, themes: [] }, { mode: 'replace', onConflict: 'overwrite' }, () => 'x');
    expect(replaced.summary.removed).toBe(1);
    // The portal that wore the removed theme wears the default again.
    expect((replaced.doc.portals as Record<string, { themeId: string }>)['vx-a'].themeId).toBe('');
  });
  it('reads a full backup as themes, portals and a whole document', () => {
    const backup = { ...doc(), hostKey: 1 };
    expect(parseThemesFile(backup)?.themes).toHaveLength(1);
    expect(parsePortalsFile(backup)).toEqual({ 'vx-a': { name: 'A', themeId: 't-red' } });
    expect(parseFullConfigFile(backup)?.hostKey).toBe(1);
    expect(parseFullConfigFile({ portals: {} })).toBeNull();
  });
  it('imports an app list', () => {
    const file = parsePortalsFile(exportPortals(doc()))!;
    const { summary } = withPortalsImported({}, file, { mode: 'merge', onConflict: 'skip' });
    expect(summary.added).toBe(1);
  });
});
