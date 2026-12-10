import { describe, expect, it } from 'vitest';

import {
  safeFontFamily,
  safeFontWeight,
  safeLetterSpacing,
  safeMediumFontWeight,
  safeLineHeight,
  safeTextTransform,
  safeTokenKey,
  safeTokenValue,
  safeTypeScale,
  safeUrl,
} from '@/studio/persistence/css-sanitizers';

// The generated stylesheet is served to every browser session, so each
// sanitizer's job is to make "break out of the declaration" impossible.
describe('css sanitizers', () => {
  it('safeTextTransform keeps the four keywords only', () => {
    for (const v of ['none', 'uppercase', 'capitalize', 'lowercase']) expect(safeTextTransform(v)).toBe(v);
    for (const v of ['Uppercase', 'full-width', 'uppercase; color: red', '', 3]) expect(safeTextTransform(v)).toBeUndefined();
  });

  it('safeLetterSpacing keeps em values between -0.05em and 0.2em', () => {
    for (const v of ['0.05em', '-0.01em', '.1em', '0em', '0.2em']) expect(safeLetterSpacing(v)).toBe(v);
    for (const v of ['2px', '0.3em', '-0.1em', '0.05em; color: red', 'normal', 0.05]) expect(safeLetterSpacing(v)).toBeUndefined();
  });

  it('safeUrl accepts http(s) and root-relative URLs only', () => {
    expect(safeUrl('https://cdn.example/logo.svg')).toBe('https://cdn.example/logo.svg');
    expect(safeUrl('/assets/icon.svg')).toBe('/assets/icon.svg');
    expect(safeUrl('javascript:alert(1)')).toBeUndefined();
    expect(safeUrl('data:image/svg+xml;base64,AAA')).toBeUndefined();
    expect(safeUrl('https://x/a.svg") } body { display: none } /*')).toBeUndefined();
    expect(safeUrl(42)).toBeUndefined();
  });

  it('safeFontFamily allows only a plain family name', () => {
    expect(safeFontFamily('  Space Grotesk ')).toBe('Space Grotesk');
    expect(safeFontFamily('Inter"; } body { display: none }')).toBeUndefined();
  });

  it('safeFontWeight is a closed set, numbers accepted', () => {
    expect(safeFontWeight(600)).toBe('600');
    expect(safeFontWeight('700')).toBe('700');
    expect(safeFontWeight('900')).toBeUndefined();
    expect(safeFontWeight('bold')).toBeUndefined();
  });

  it('safeMediumFontWeight is the closed set one step lower', () => {
    expect(safeMediumFontWeight(400)).toBe('400');
    expect(safeMediumFontWeight(' 500 ')).toBe('500');
    expect(safeMediumFontWeight('700')).toBeUndefined();
    expect(safeMediumFontWeight('400; color: red')).toBeUndefined();
  });

  it('scales and line height are ranged plain numbers', () => {
    expect(safeTypeScale('1.25')).toBe('1.25');
    expect(safeTypeScale(0.5)).toBe('0.5');
    expect(safeTypeScale('3')).toBeUndefined();
    expect(safeTypeScale('1.2px')).toBeUndefined();
    expect(safeTypeScale('abc')).toBeUndefined();
    expect(safeLineHeight(1.5)).toBe('1.5');
    expect(safeLineHeight('0.9')).toBeUndefined();
  });

  it('token keys and values cannot close a block or declaration', () => {
    expect(safeTokenKey('--color-accent')).toBe(true);
    expect(safeTokenKey('color')).toBe(false);
    expect(safeTokenKey('--x; } body {')).toBe(false);
    expect(safeTokenValue('#123456')).toBe('#123456');
    expect(safeTokenValue('var(--color-accent)')).toBe('var(--color-accent)');
    expect(safeTokenValue('red; } body { display: none }')).toBeUndefined();
    expect(safeTokenValue('a\nb')).toBeUndefined();
  });

  it('safeTokenValue keeps a light-dark() pair and still rejects a bad half', () => {
    for (const ok of [
      'light-dark(#ffffff, #1b1a18)',
      'light-dark(rgba(0, 0, 0, 0.1), rgba(255, 255, 255, 0.2))',
      'light-dark(var(--color-accent), var(--x, #123456))',
    ]) {
      expect(safeTokenValue(ok)).toBe(ok);
    }
    expect(safeTokenValue('light-dark(red, blue; } body { display: none })')).toBeUndefined();
    expect(safeTokenValue('light-dark(red, rgba(0, 0, 0)')).toBeUndefined();
    expect(safeTokenValue('light-dark(url(javascript:alert(1)), red)')).toBeUndefined();
  });

  it('safeTokenValue cannot break out of a <style> tag either', () => {
    expect(safeTokenValue('red</style><script>alert(1)</script>')).toBeUndefined();
    expect(safeTokenValue('red<b>')).toBeUndefined();
  });

  it('safeTokenValue applies the safeUrl whitelist to any embedded url(...)', () => {
    expect(safeTokenValue('url(https://cdn.example/bg.png)')).toBe('url(https://cdn.example/bg.png)');
    expect(safeTokenValue('url("/assets/bg.png") no-repeat')).toBe('url("/assets/bg.png") no-repeat');
    expect(safeTokenValue('url(javascript:alert(1))')).toBeUndefined();
    expect(safeTokenValue("url('data:,hello')")).toBeUndefined();
  });

  it('safeTokenValue keeps the gradients and image layers the background knobs take', () => {
    for (const ok of [
      'linear-gradient(135deg, var(--color-accent) 0%, color-mix(in srgb, var(--color-surface) 80%, transparent) 100%)',
      'url(/grid.svg) 0 0 / 30px 30px, var(--color-surface)',
      'radial-gradient(circle at 20% 30%, rgb(0 0 0 / 0.2), transparent 60%)',
      'grid-template-areas: "a b"',
      'calc(100% - [x] 2px)',
    ]) {
      expect(safeTokenValue(ok), ok).toBe(ok);
    }
  });

  it('safeTokenValue rejects a value that would swallow the rest of the sheet', () => {
    // An unclosed bracket, quote or comment carries the tokenizer past the `;`
    // the generator appends and over every following rule.
    expect(safeTokenValue('linear-gradient(135deg, red')).toBeUndefined();
    expect(safeTokenValue('red)')).toBeUndefined();
    expect(safeTokenValue('calc([1px)')).toBeUndefined();
    expect(safeTokenValue('"unterminated')).toBeUndefined();
    expect(safeTokenValue('red /*')).toBeUndefined();
    expect(safeTokenValue('red */ blue')).toBeUndefined();
  });

  it('safeTokenValue rejects escapes and URL functions that bypass the url() whitelist', () => {
    expect(safeTokenValue('red\\')).toBeUndefined();
    expect(safeTokenValue('\\75rl(javascript:alert(1))')).toBeUndefined();
    expect(safeTokenValue('image-set("data:image/svg+xml,AA" 1x)')).toBeUndefined();
    expect(safeTokenValue('-webkit-image-set("javascript:x" 1x)')).toBeUndefined();
    expect(safeTokenValue('image("javascript:x")')).toBeUndefined();
    expect(safeTokenValue('src("javascript:x")')).toBeUndefined();
    // A name that merely ends in one of them is not the function.
    expect(safeTokenValue('var(--my-image)')).toBe('var(--my-image)');
  });
});
