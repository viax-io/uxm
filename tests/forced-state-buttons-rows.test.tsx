import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TabsUnderline } from '@/ui';

import { compiledCss } from './compiled-css';

/**
 * Buttons and DataTable rows take `--state-<state>` classes that paint Hover,
 * Pressed and Focus with no pointer or keyboard involved (Studio tiles, a theme
 * review, a design-system import comparing still frames). The class only stays
 * honest while it sits in the SAME rule as the real pseudo, and only wins and
 * loses like the pseudo while it has the pseudo's specificity, which is why it
 * is written doubled (`.a.a--state-hover`). jsdom applies no CSS, so both are
 * read off the compiled stylesheet.
 */
function ruleSelectors(css: string, declaration: string): string[][] {
  const out: string[][] = [];
  const flat = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const match of flat.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (match[2].includes(declaration)) out.push(match[1].split(',').map((sel) => sel.trim()));
  }
  return out;
}

const sharesRule = (css: string, declaration: string, pseudo: string, stateClass: string) =>
  ruleSelectors(css, declaration).some((list) => list.includes(pseudo) && list.includes(stateClass));

describe('forced state classes: buttons', () => {
  const css = compiledCss('src/ui/button/button.scss');

  for (const v of ['primary', 'secondary', 'tertiary', 'ghost'] as const) {
    it(`${v}: hover, active and focus share the pseudos' rules`, () => {
      const b = `.uxm-button-${v}`;
      expect(sharesRule(css, `--uxm-button-${v}-hover-color`, `${b}:hover`, `${b}${b}--state-hover`)).toBe(true);
      expect(sharesRule(css, `--uxm-button-${v}-active-color`, `${b}:active`, `${b}${b}--state-active`)).toBe(true);
      expect(sharesRule(css, `--uxm-button-${v}-focus-ring-color`, `${b}:focus-visible`, `${b}${b}--state-focus`)).toBe(true);
    });
  }

  it('every --state-* selector sits beside its pseudo twin', () => {
    const flat = css.replace(/\/\*[\s\S]*?\*\//g, '');
    const pseudo = { hover: ':hover', active: ':active', focus: ':focus-visible' } as const;
    const orphans: string[] = [];
    for (const match of flat.matchAll(/([^{}]+)\{[^{}]*\}/g)) {
      const list = match[1].split(',').map((sel) => sel.trim());
      for (const sel of list) {
        const m = /(\.uxm-button-[a-z]+)\1--state-(hover|active|focus)/.exec(sel);
        if (m && !list.includes(sel.replace(m[0], m[1] + pseudo[m[2] as keyof typeof pseudo]))) orphans.push(sel);
      }
    }
    expect(orphans).toEqual([]);
  });

  it('danger: a forced hover or press still yields to :disabled', () => {
    const b = '.uxm-button-danger';
    expect(
      sharesRule(css, '--uxm-button-danger-hover-color', `${b}:hover:not(:disabled)`, `${b}${b}--state-hover:not(:disabled)`),
    ).toBe(true);
    expect(
      sharesRule(css, '--uxm-button-danger-active-color', `${b}:active:not(:disabled)`, `${b}${b}--state-active:not(:disabled)`),
    ).toBe(true);
    expect(sharesRule(css, '--uxm-button-danger-focus-ring-color', `${b}:focus-visible`, `${b}${b}--state-focus`)).toBe(true);
  });
});

describe('forced state classes: DataTable rows', () => {
  const css = compiledCss('src/ui/data-table/data-table.scss');
  const row = '.uxm-data-table__row';

  it('hover and focus share the pseudos\' rules, the active row\'s hover too', () => {
    expect(sharesRule(css, '--uxm-data-table-row-hover-bg', `${row}:hover`, `${row}${row}--state-hover`)).toBe(true);
    expect(sharesRule(css, '--uxm-data-table-row-focus-color', `${row}:focus-visible`, `${row}${row}--state-focus`)).toBe(true);
    expect(
      sharesRule(css, '--uxm-data-table-row-active-hover-bg', `${row}--active:hover`, `${row}--active${row}--state-hover`),
    ).toBe(true);
  });

  it('every row :hover / :focus-visible selector has its forced twin in the same rule', () => {
    const flat = css.replace(/\/\*[\s\S]*?\*\//g, '');
    const missing: string[] = [];
    for (const match of flat.matchAll(/([^{}]+)\{[^{}]*\}/g)) {
      const list = match[1].split(',').map((sel) => sel.trim());
      for (const sel of list) {
        const m = /__row(--active)?:(hover|focus-visible)/.exec(sel);
        if (!m) continue;
        const state = m[2] === 'hover' ? 'hover' : 'focus';
        const twin = sel.replace(`${row}${m[1] ?? ''}:${m[2]}`, `${row}${m[1] ?? ''}${row}--state-${state}`);
        if (!list.includes(twin)) missing.push(sel);
      }
    }
    expect(missing).toEqual([]);
  });
});

describe('TabsUnderline option className', () => {
  it('lands on that tab\'s button, beside the block classes', () => {
    render(
      <TabsUnderline
        value="a"
        options={[
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B', className: 'uxm-tabs-underline__tab--state-hover' },
        ]}
      />,
    );
    const b = screen.getByRole('tab', { name: 'B' });
    expect(b.className).toContain('uxm-tabs-underline__tab');
    expect(b.className).toContain('uxm-tabs-underline__tab--state-hover');
    expect(screen.getByRole('tab', { name: 'A' }).className).not.toContain('--state-');
  });
});
