import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { BrandConfig } from '@/studio/lib/types';
import { generateOverridesCss } from '@/studio/persistence/generate-css';
import { DataTable, TableCard } from '@/ui';

import { compiledCss } from './compiled-css';

const css = compiledCss('src/ui/data-table/data-table.scss');
const cardCss = compiledCss('src/ui/table-card/table-card.scss');
const columns = [{ key: 'name', header: 'Name' }];
const rows = [{ id: '1', name: 'Northwind' }];

/** The declarations of the first rule whose selector is exactly `selector`. */
function rule(source: string, selector: string) {
  const bare = source.replace(/\/\*[\s\S]*?\*\//g, '');
  const esc = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return bare.match(new RegExp(`(?:^|[}\\n])\\s*${esc}\\s*\\{([^}]*)\\}`))?.[1] ?? '';
}

/**
 * The body of the sticky-header rule whose selector ends in `tail`: every one
 * is a child path off `own-table()`, so the selector reads
 * `:is(.uxm-data-table--sticky-header > …) > … > .uxm-data-table__th`.
 */
function stickyRule(tail: string, also = '') {
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of bare.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    const sel = m[1].trim();
    if (sel.startsWith(':is(.uxm-data-table--sticky-header') && (sel + ' {').endsWith(tail) && (!also || sel.includes(also))) {
      if (!also && sel.includes('--scrollable')) continue;
      return m[2];
    }
  }
  return '';
}

describe('DataTable stickyHeader (#290)', () => {
  it('is opt-in: the class only with the prop', () => {
    const { container, rerender } = render(<DataTable columns={columns} rows={rows} rowKey={(r) => r.id} />);
    expect(container.firstElementChild).not.toHaveClass('uxm-data-table--sticky-header');
    rerender(<DataTable columns={columns} rows={rows} rowKey={(r) => r.id} stickyHeader />);
    expect(container.firstElementChild).toHaveClass('uxm-data-table--sticky-header');
  });

  it('passes through TableCard and marks the card', () => {
    const { container } = render(<TableCard columns={columns} rows={rows} rowKey={(r) => r.id} stickyHeader />);
    expect(container.querySelector('.uxm-table-card')).toHaveClass('uxm-table-card--sticky-header');
    expect(container.querySelector('.uxm-data-table')).toHaveClass('uxm-data-table--sticky-header');
  });

  it('clips without becoming a scroll container, and sticks opaque header cells', () => {
    expect(rule(css, '.uxm-data-table--sticky-header')).toContain('overflow: clip;');
    const th = stickyRule(':where(tr) > .uxm-data-table__th {');
    expect(th).toContain('position: sticky;');
    expect(th).toContain('top: var(--uxm-data-table-sticky-top, 0px);');
    expect(th).toContain('background-color: var(--uxm-data-table-header-bg, var(--color-surface-alt));');
    // Above the pinned body cells (z-index 1), and the corner above both.
    expect(th).toContain('z-index: 2;');
    expect(stickyRule(':where(tr) > .uxm-data-table__th--sticky-end {')).toContain('z-index: 3;');
    // Separated borders, or a stuck cell leaves its bottom rule behind.
    expect(stickyRule('> .uxm-data-table__table) {')).toContain('border-collapse: separate;');
  });

  it("reaches only this table's own header, not one nested in a cell", () => {
    const bare = css.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(bare).not.toMatch(/\.uxm-data-table--sticky-header \.uxm-data-table__(th|table)\b/);
  });

  it('lifts the fades and arrows above the stuck header through private layers', () => {
    expect(rule(css, '.uxm-data-table--sticky-header')).toMatch(/--_uxm-data-table-fade-z: 3;[^}]*--_uxm-data-table-arrow-z: 4;/);
    expect(css).toContain('z-index: var(--_uxm-data-table-fade-z, 1);');
    expect(css).toContain('z-index: var(--_uxm-data-table-arrow-z, 2);');
  });

  it('caps a scrolling table and sticks the header inside it', () => {
    expect(rule(css, '.uxm-data-table--sticky-header > .uxm-data-table__scroller')).toContain(
      'max-height: var(--uxm-data-table-max-height, 70vh);',
    );
    expect(stickyRule(':where(tr) > .uxm-data-table__th {', '--scrollable')).toContain('top: 0;');
  });

  it("gives a TableCard's transparent header row the card's surface", () => {
    expect(rule(cardCss, '.uxm-table-card--sticky-header')).toContain('overflow: clip;');
    expect(rule(cardCss, '.uxm-table-card--sticky-header .uxm-table-card__body')).toMatch(
      /--uxm-data-table-header-bg: var\(\s*--uxm-table-card-header-row-bg,\s*var\(--uxm-table-card-background,/,
    );
  });

  it('saves the Studio knobs as the vars the stylesheet reads', () => {
    const out = generateOverridesCss({ 'data-table': { stickyTop: 56, maxHeight: '320px' } }, {} as BrandConfig);
    expect(out).toContain('--uxm-data-table-sticky-top: 56px;');
    expect(out).toContain('--uxm-data-table-max-height: 320px;');
    expect(out).not.toMatch(/^\s*max-height:/m);
  });
});
