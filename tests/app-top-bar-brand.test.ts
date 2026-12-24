import { describe, expect, it } from 'vitest';

import { compiledCss } from './compiled-css';

/**
 * A bare link in the `brand` slot loses the browser's blue underline, and a
 * link the app styles must not change. Two guards do that: `:where()` keeps the
 * rules at specificity 0 (any unlayered app rule wins), and `:not([class])`
 * skips a link with a class (an unlayered declaration would beat a Tailwind
 * utility, which lives in a cascade layer, at any specificity).
 */
describe('AppTopBar brand link', () => {
  const css = compiledCss('src/ui/app-top-bar/app-top-bar.scss').replace(/\s+/g, ' ');

  it('resets colour and underline, colour through the knob', () => {
    expect(css).toMatch(
      /:where\(\.uxm-app-top-bar__brand a:not\(\[class\]\)\) \{ color: var\(--uxm-app-top-bar-brand-color, inherit\); text-decoration: none; \}/,
    );
    expect(css).toMatch(/:where\(\.uxm-app-top-bar__brand a:not\(\[class\]\):focus-visible\) \{ outline: 2px solid/);
  });

  it('never targets the link outside both guards', () => {
    const selectors = css.match(/[^{}]+(?=\{)/g) ?? [];
    const onLink = selectors.filter((s) => /__brand[\s>]+a\b/.test(s));
    expect(onLink).toHaveLength(2);
    for (const s of onLink) expect(s.trim()).toMatch(/^(\/\*.*\*\/ )?:where\(.*a:not\(\[class\]\)[^,]*\)$/);
  });
});
