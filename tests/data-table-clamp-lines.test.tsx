import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { DataTable, HoverTooltip } from '@/ui';

import { compiledCss } from './compiled-css';

const css = compiledCss('src/ui/data-table/data-table.scss');
const rows = [{ id: '1', description: 'A long description that runs on' }];

/** jsdom has no layout: give an element the box the browser would. */
function size(el: Element, box: Partial<Record<'scrollWidth' | 'clientWidth' | 'scrollHeight' | 'clientHeight', number>>) {
  for (const [k, v] of Object.entries(box)) Object.defineProperty(el, k, { value: v, configurable: true });
}

function hoverOpens(anchor: Element) {
  fireEvent.mouseEnter(anchor);
  act(() => {
    vi.advanceTimersByTime(400);
  });
  return screen.queryByRole('tooltip') !== null;
}

describe('DataTable clamps (#287)', () => {
  afterEach(() => vi.useRealTimers());

  it('passes clampLines and maxWidth as private vars, not inline max-width', () => {
    const { container } = render(
      <DataTable
        columns={[{ key: 'description', header: 'Description', maxWidth: 240, clampLines: 2 }]}
        rows={rows}
        rowKey={(r) => r.id}
      />,
    );
    const clamp = container.querySelector('.uxm-data-table__clamp') as HTMLElement;
    expect(clamp).toHaveClass('uxm-data-table__clamp--lines');
    expect(clamp.style.getPropertyValue('--_uxm-data-table-clamp-lines')).toBe('2');
    expect(clamp.style.getPropertyValue('--_uxm-data-table-clamp-max-width')).toBe('240px');
    expect(clamp.style.maxWidth).toBe('');
  });

  it('clamps with clampLines alone, without a width cap', () => {
    const { container } = render(
      <DataTable columns={[{ key: 'description', header: 'Description', clampLines: 3 }]} rows={rows} rowKey={(r) => r.id} />,
    );
    const clamp = container.querySelector('.uxm-data-table__clamp') as HTMLElement;
    expect(clamp.style.getPropertyValue('--_uxm-data-table-clamp-lines')).toBe('3');
    expect(clamp.style.getPropertyValue('--_uxm-data-table-clamp-max-width')).toBe('');
  });

  it('opens the tooltip only when the line clamp cuts the value', () => {
    vi.useFakeTimers();
    const { container, unmount } = render(
      <DataTable columns={[{ key: 'description', header: 'Description', clampLines: 2 }]} rows={rows} rowKey={(r) => r.id} />,
    );
    const clamp = container.querySelector('.uxm-data-table__clamp') as HTMLElement;
    size(clamp, { scrollWidth: 200, clientWidth: 200, scrollHeight: 40, clientHeight: 40 });
    expect(hoverOpens(clamp)).toBe(false);
    fireEvent.mouseLeave(clamp);
    size(clamp, { scrollHeight: 80 });
    expect(hoverOpens(clamp)).toBe(true);
    unmount();
  });

  it("ignores a 1px rounding gap on an anchor that isn't cut", () => {
    vi.useFakeTimers();
    render(
      <HoverTooltip content="Full value">
        <span data-testid="anchor">Full value</span>
      </HoverTooltip>,
    );
    const anchor = screen.getByTestId('anchor');
    size(anchor, { scrollWidth: 120, clientWidth: 120, scrollHeight: 21, clientHeight: 20 });
    expect(hoverOpens(anchor)).toBe(false);
  });

  it('still opens on a one-line ellipsis', () => {
    vi.useFakeTimers();
    render(
      <HoverTooltip content="Full value">
        <span data-testid="anchor">Full…</span>
      </HoverTooltip>,
    );
    const anchor = screen.getByTestId('anchor');
    size(anchor, { scrollWidth: 300, clientWidth: 120, scrollHeight: 20, clientHeight: 20 });
    expect(hoverOpens(anchor)).toBe(true);
  });

  it('line-clamps through the private var, and lets a card wrap the one-line clamp', () => {
    expect(css).toMatch(
      /\.uxm-data-table__clamp \{[^}]*max-width: var\(--_uxm-data-table-clamp-cap, var\(--_uxm-data-table-clamp-max-width, 100%\)\);[^}]*white-space: var\(--_uxm-data-table-clamp-wrap, nowrap\);/,
    );
    expect(css).toMatch(/\.uxm-data-table__clamp--lines \{[^}]*-webkit-line-clamp: var\(--_uxm-data-table-clamp-lines\);[^}]*white-space: normal;/);
    // A card's cells lift the cap and let it wrap; every table's root clears
    // both, so a table nested in a card cell keeps its own clamps.
    // Comments out first: the root rule's mentions `stackAt={false}`.
    const bare = css.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(bare).toMatch(
      /(?:^|\n)\.uxm-data-table \{[^}]*--_uxm-data-table-clamp-cap: initial;[^}]*--_uxm-data-table-clamp-wrap: initial;/,
    );
    const cardCells = css.match(/--_uxm-data-table-clamp-cap: 100%;\s*--_uxm-data-table-clamp-wrap: normal;/g) ?? [];
    expect(cardCells.length, 'once per stacked preset').toBeGreaterThanOrEqual(5);
  });

});
