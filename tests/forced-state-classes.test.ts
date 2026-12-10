import { describe, expect, it } from 'vitest';

import { compiledCss } from './compiled-css';

/**
 * A `--state-<state>` class forces a still Hover or Focus: Studio's showcase
 * tiles add it to an inert element, and an app (or a theme review) adds it to
 * show a state no pointer is causing. It only works when the class sits in the
 * SAME rule as the real pseudo, so the two can't drift: a selector list holding
 * both. jsdom applies no CSS, so this reads the compiled stylesheet.
 */
function ruleSelectors(css: string, declaration: string): string[][] {
  const out: string[][] = [];
  // Loud comments survive sass; drop them so none joins a selector. Each match
  // is an innermost rule, so a rule nested in `@media` or `@container` is read
  // without its at-rule's prelude.
  const flat = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const match of flat.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (match[2].includes(declaration)) out.push(match[1].split(',').map((sel) => sel.trim()));
  }
  return out;
}

/** True when one rule painting `declaration` lists both selectors, exactly. */
const sharesRule = (css: string, declaration: string, pseudo: string, stateClass: string) =>
  ruleSelectors(css, declaration).some((list) => list.includes(pseudo) && list.includes(stateClass));

describe('forced state classes', () => {
  it('TabsUnderline: --state-hover and --state-focus share the real pseudos\' rules', () => {
    const css = compiledCss('src/ui/tabs-underline/tabs-underline.scss');
    // Doubled, so the class has the pseudo's (0,2,0) and wins over `--active`
    // (0,1,0, later in the sheet) the way a real hover does.
    const tab = '.uxm-tabs-underline__tab';
    expect(sharesRule(css, '--uxm-tabs-underline-hover-text', `${tab}:hover`, `${tab}${tab}--state-hover`)).toBe(true);
    expect(
      sharesRule(css, '--uxm-tabs-underline-focus-ring', `${tab}:focus-visible`, `${tab}${tab}--state-focus`),
    ).toBe(true);
  });
});
