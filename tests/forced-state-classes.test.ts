import { describe, expect, it } from 'vitest';

import { compiledCss } from './compiled-css';

/**
 * A `--state-<state>` class forces a still Hover or Focus: Studio's showcase
 * tiles add it to an inert element, and an app (or a theme review) adds it to
 * show a state no pointer is causing. It only works when the class sits in the
 * SAME rule as the real pseudo, so the two can't drift: a selector list holding
 * both. jsdom applies no CSS, so this reads the compiled stylesheet.
 */
function ruleSelectors(css: string, declaration: string): string[] {
  const out: string[] = [];
  for (const match of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (match[2].includes(declaration)) out.push(match[1].trim());
  }
  return out;
}

const sharesRule = (css: string, declaration: string, pseudo: string, stateClass: string) =>
  ruleSelectors(css, declaration).some((sel) => sel.includes(pseudo) && sel.includes(stateClass));

describe('forced state classes', () => {
  it('TabsUnderline: --state-hover and --state-focus share the real pseudos\' rules', () => {
    const css = compiledCss('src/ui/tabs-underline/tabs-underline.scss');
    expect(
      sharesRule(css, '--uxm-tabs-underline-hover-text', '.uxm-tabs-underline__tab:hover', '.uxm-tabs-underline__tab--state-hover'),
    ).toBe(true);
    expect(
      sharesRule(css, '--uxm-tabs-underline-focus-ring', '.uxm-tabs-underline__tab:focus-visible', '.uxm-tabs-underline__tab--state-focus'),
    ).toBe(true);
  });
});
