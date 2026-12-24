import { describe, expect, it, vi } from 'vitest';

import { brandAsset, scopeUxmCss, themeCss } from '@/themes';
import type { UxmTheme } from '@/themes';

/** Every brand field the generator turns into CSS, so a change to its output shape shows up here. */
const fullBrand: UxmTheme = {
  overrides: { badge: { backgroundColor: 'red', paddingX: 4 }, card: { backgroundColor: 'blue' } },
  brand: {
    fontFamily: 'Inter', headingFontFamily: 'Lora', monoFontFamily: 'Fira Code', numericFontFamily: 'DM Mono',
    headingFontWeight: '700', headingTextTransform: 'uppercase', headingLetterSpacing: '0.04em',
    displayFontFamily: 'Lora', displayFontWeight: '700', displayScale: '1.2',
    pageTitleFontFamily: 'Lora', pageTitleFontWeight: '600', pageTitleScale: '1.1',
    sectionTitleFontFamily: 'Lora', sectionTitleFontWeight: '600', sectionTitleScale: '1',
    typeScale: '1.1', bodyLineHeight: '1.6', strongFontWeight: '700', mediumFontWeight: '500',
    logoUrl: 'https://x.test/l.svg', logoUrlDark: 'https://x.test/ld.svg',
    iconUrl: 'https://x.test/i.svg', iconUrlDark: 'https://x.test/id.svg',
    faviconUrl: '/f.svg', faviconUrlDark: '/fd.svg',
    tokens: { light: { '--color-accent-bold': '#123456' }, dark: { '--color-accent-bold': '#abcdef' } },
  },
};

describe('themeCss', () => {
  it('is empty for no theme', () => {
    expect(themeCss(null)).toBe('');
  });
  it('never throws on a theme the generator cannot read', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const broken = { overrides: { badge: null }, brand: {} } as unknown as UxmTheme;
    expect(themeCss(broken)).toBe('');
  });
  it('escapes </style so the text cannot close its element', () => {
    const css = themeCss({ overrides: {}, brand: { tokens: { light: { '--x': 'a</style>' } } } });
    expect(css).not.toMatch(/<\/style/i);
  });
});

describe('scopeUxmCss over the real generator', () => {
  it('confines a full brand to the scope — nothing left at the document root', () => {
    const warn = vi.spyOn(console, 'warn');
    const css = themeCss(fullBrand, { scope: '.vm-gen' });
    expect(warn).not.toHaveBeenCalled();
    expect(css).not.toBe('');
    // Every rule opener (not @-lines) starts with the scope.
    const openers = css.split('\n').filter((l) => /\{\s*$/.test(l) && !l.trim().startsWith('@'));
    expect(openers.length).toBeGreaterThan(0);
    for (const line of openers) {
      for (const part of line.replace(/\{\s*$/, '').split(',')) expect(part.trim().startsWith('.vm-gen')).toBe(true);
    }
  });
  it('drops a sheet it cannot scope rather than leak it', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(scopeUxmCss('a { b: c } :root { d: e }', '.s')).toBe('');
  });
});

describe('brandAsset', () => {
  it('picks the dark asset in dark and falls back to light', () => {
    expect(brandAsset(fullBrand, 'favicon', 'dark')).toBe('/fd.svg');
    expect(brandAsset({ overrides: {}, brand: { logoUrl: '/l' } }, 'logo', 'dark')).toBe('/l');
    expect(brandAsset(null, 'logo')).toBeUndefined();
  });
});
