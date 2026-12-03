import { describe, expect, it, vi } from 'vitest';

import {
  DEFAULT_THEME_ID,
  UxmConfigParseError,
  createDataUrlUpload,
  createGraphqlUxmConfigSource,
  createThemedPersistence,
  createUxmConfigRepository,
  themeConfig,
  withPortalListed,
} from '@/themes';
import type { GraphqlExecute, UxmConfigDocument, UxmConfigSource } from '@/themes';

const red = { overrides: { badge: { color: 'red' } }, brand: {} };

function memorySource(initial: UxmConfigDocument) {
  let doc = initial;
  const source: UxmConfigSource & { doc: () => UxmConfigDocument } = {
    read: vi.fn(async () => structuredClone(doc)),
    write: vi.fn(async (next: UxmConfigDocument) => { doc = next; }),
    doc: () => doc,
  };
  return source;
}

describe('createGraphqlUxmConfigSource', () => {
  it('parses the JSON string and refuses to read text it cannot parse', async () => {
    const ok = createGraphqlUxmConfigSource({ execute: async <T,>() => ({ getUxmConfig: { config: '{"a":1}' } }) as T });
    expect(await ok.read()).toEqual({ a: 1 });
    const bad = createGraphqlUxmConfigSource({ execute: async <T,>() => ({ getUxmConfig: { config: '{' } }) as T });
    await expect(bad.read()).rejects.toThrow(UxmConfigParseError);
  });
  it('writes the whole document as a string and throws when the realm refuses', async () => {
    const execute = vi.fn(async () => ({ saveUxmConfig: false }));
    await expect(createGraphqlUxmConfigSource({ execute: execute as GraphqlExecute }).write({ a: 1 })).rejects.toThrow();
    expect(execute).toHaveBeenCalledWith(expect.stringContaining('saveUxmConfig'), { config: '{"a":1}' });
  });
});

describe('createUxmConfigRepository', () => {
  it('skips the write when nothing changed and writes nothing when mutate throws', async () => {
    const source = memorySource({ a: 1 });
    const repo = createUxmConfigRepository(source);
    await repo.update((d) => d);
    await expect(repo.update(() => { throw new Error('no'); })).rejects.toThrow('no');
    expect(source.write).not.toHaveBeenCalled();
  });
});

describe('createThemedPersistence', () => {
  it('opens on `initial` when nothing was published, and saves into the theme slot', async () => {
    const source = memorySource({ generatedPortals: { x: 1 } });
    const onSaved = vi.fn();
    const p = createThemedPersistence({
      repository: createUxmConfigRepository(source),
      initial: red,
      prepareSave: (d) => withPortalListed(d, 'vx-modo', 'modo'),
      onSaved,
    });
    expect(await p.load()).toEqual(red);
    await p.save(red);
    expect(themeConfig(source.doc(), DEFAULT_THEME_ID)).toEqual(red);
    expect(source.doc().generatedPortals).toEqual({ x: 1 });
    expect(Object.keys(source.doc().portals as object)).toEqual(['vx-modo']);
    expect(onSaved).toHaveBeenCalledOnce();
  });
  it('refuses to save before a successful load', async () => {
    const p = createThemedPersistence({ repository: createUxmConfigRepository(memorySource({})) });
    await expect(p.save(red)).rejects.toThrow();
  });
  it('never brings back a named theme deleted elsewhere', async () => {
    const source = memorySource({ uxmStudio: { themes: [{ id: 't', name: 'T', config: red }] } });
    const p = createThemedPersistence({ repository: createUxmConfigRepository(source), themeId: 't' });
    expect(await p.load()).toEqual(red);
    (source.read as ReturnType<typeof vi.fn>).mockResolvedValueOnce({ uxmStudio: { themes: [] } });
    await expect(p.save(red)).rejects.toThrow('no longer exists');
    expect(source.write).not.toHaveBeenCalled();
    await expect(
      createThemedPersistence({ repository: createUxmConfigRepository(memorySource({})), themeId: 'gone' }).load(),
    ).rejects.toThrow('no longer exists');
  });
});

describe('createDataUrlUpload', () => {
  it('rejects types and sizes outside the host\'s limits, reads the rest as a data URL', async () => {
    const upload = createDataUrlUpload({ maxBytes: 4, allowedTypes: ['image/svg+xml'] });
    await expect(upload(new File(['x'], 'a.gif', { type: 'image/gif' }), 'logo')).rejects.toThrow('Unsupported');
    await expect(upload(new File(['12345'], 'a.svg', { type: 'image/svg+xml' }), 'logo')).rejects.toThrow('too large');
    const { url } = await upload(new File(['<s'], 'a.svg', { type: 'image/svg+xml' }), 'logo');
    expect(url.startsWith('data:image/svg+xml')).toBe(true);
  });
});
