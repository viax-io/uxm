import { readFileSync } from 'node:fs';
import { fireEvent, render, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';

import { DataTable, TableCard } from '@/ui';

import type { DataTableProps } from '@/ui';

import { compiledCss } from './compiled-css';

interface Line {
  id: string;
  name: string;
  options?: string;
}

const rows: Line[] = [
  { id: 'cargo', name: 'Torvane Cargo', options: 'Carbon frame' },
  { id: 'helmet', name: 'Helmet' },
  { id: 'city', name: 'Torvane City', options: 'Steel frame' },
];
const base: DataTableProps<Line> = {
  rows,
  columns: [
    { key: 'name', header: 'Item' },
    { key: 'id', header: 'Code' },
  ],
  rowKey: (r) => r.id,
  renderExpanded: (r) => r.options,
  expandLabel: (r) => `Options of ${r.name}`,
};
const toggle = (name: string) => screen.getByRole('button', { name: `Options of ${name}` });

describe('DataTable renderExpanded (#297)', () => {
  it('opens the details in one cell across every column, and closes them', () => {
    const { container } = render(<DataTable {...base} rowActions={() => []} />);
    expect(toggle('Torvane Cargo')).toHaveAttribute('aria-expanded', 'false');
    expect(toggle('Torvane Cargo')).not.toHaveAttribute('aria-controls');

    fireEvent.click(toggle('Torvane Cargo'));
    const details = document.getElementById(toggle('Torvane Cargo').getAttribute('aria-controls') ?? '');
    expect(details).toHaveTextContent('Carbon frame');
    expect(details?.previousElementSibling).toHaveTextContent('Torvane Cargo');
    expect(details?.firstElementChild).toHaveAttribute('colspan', String(container.querySelectorAll('th').length));

    fireEvent.click(toggle('Torvane Cargo'));
    expect(screen.queryByText('Carbon frame')).toBeNull();
  });

  it('gives a row without details no toggle, and keeps it closed', () => {
    render(<DataTable {...base} defaultExpandedRowKeys={['helmet', 'city']} />);
    expect(screen.getAllByRole('button')).toHaveLength(2);
    expect(document.querySelectorAll('.uxm-data-table__expanded')).toHaveLength(1);
  });

  it('controlled, it reports every open key and waits for the parent', () => {
    const onExpandedChange = vi.fn();
    render(<DataTable {...base} expandedRowKeys={['city']} onExpandedChange={onExpandedChange} />);
    fireEvent.click(toggle('Torvane Cargo'));
    expect(onExpandedChange).toHaveBeenLastCalledWith(['city', 'cargo']);
    expect(screen.queryByText('Carbon frame')).toBeNull();
    fireEvent.click(toggle('Torvane City'));
    expect(onExpandedChange).toHaveBeenLastCalledWith([]);
  });

  it('puts the toggle where asked, or leaves it out and the details open', () => {
    const { container, rerender } = render(<DataTable {...base} expandToggle="end" />);
    const cells = () => [...container.querySelectorAll('tbody tr:first-child > td')];
    expect(within(cells()[2] as HTMLElement).getByRole('button')).toBeInTheDocument();
    const renderExpanded = vi.fn((r: Line) => r.options);
    rerender(<DataTable {...base} renderExpanded={renderExpanded} expandToggle={false} expandedRowKeys={['cargo']} />);
    expect(cells()).toHaveLength(2);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Carbon frame')).toBeInTheDocument();
    // Closed rows nobody can open aren't rendered for nothing.
    expect(renderExpanded.mock.calls.every(([r]) => r.id === 'cargo')).toBe(true);
  });

  it('pins a leading toggle beside a pinned first column, and only then', () => {
    const pin = (sticky?: 'start') => base.columns.map((c, i) => (i === 0 ? { ...c, sticky } : c));
    const { container, rerender } = render(<DataTable {...base} columns={pin('start')} />);
    const cell = () => container.querySelector('.uxm-data-table__td--toggle');
    expect(cell()).toHaveClass('uxm-data-table__td--sticky-start');
    rerender(<DataTable {...base} columns={pin()} scrollable />);
    expect(cell()).not.toHaveClass('uxm-data-table__td--sticky-start');
  });

  it('measures its own pinned headers for the arrows, not a nested table\'s', () => {
    const measured = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(() => ({ width: 100 }) as DOMRect);
    const pinned = base.columns.map((c, i) => (i === 0 ? { ...c, sticky: 'start' as const } : c));
    const { container } = render(
      <DataTable
        {...base}
        columns={pinned}
        scrollArrows="always"
        defaultExpandedRowKeys={['cargo']}
        renderExpanded={() => <DataTable rows={rows} columns={pinned} rowKey={(r) => r.id} />}
      />,
    );
    // The toggle and the first column, 100px each.
    expect((container.firstElementChild as HTMLElement).style.getPropertyValue('--_uxm-data-table-pin-start')).toBe('200px');
    measured.mockRestore();
  });

  it('lines the details up with the columns when the cell padding changes', () => {
    // `TableCard` sets its own cell padding, so a fixed 12px put them out of line.
    const css = readFileSync('src/ui/data-table/data-table.scss', 'utf8');
    expect(css).toContain(
      'padding-inline: var(--uxm-data-table-expanded-padding, var(--uxm-data-table-cell-padding-x, 12px));',
    );
  });

  it('keeps the row click to the row', () => {
    const onRowClick = vi.fn();
    render(<DataTable {...base} onRowClick={onRowClick} />);
    fireEvent.click(toggle('Torvane Cargo'));
    fireEvent.click(screen.getByText('Carbon frame'));
    expect(onRowClick).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('Torvane Cargo'));
    expect(onRowClick).toHaveBeenCalledTimes(1);
  });

  it('reaches the table through TableCard, whose stripes count records only', () => {
    render(<TableCard {...base} title="Items" variant="striped" defaultExpandedRowKeys={['cargo']} />);
    expect(screen.getByText('Carbon frame')).toBeInTheDocument();
    expect(compiledCss('src/ui/table-card/table-card.scss')).toContain(
      ':nth-child(even of :where(.uxm-data-table__row)) + .uxm-data-table__expanded',
    );
  });

  it('changes nothing in a table without it', () => {
    const { container } = render(<DataTable {...base} renderExpanded={undefined} />);
    expect(container.firstElementChild?.className).toBe('uxm-data-table uxm-data-table--default');
    expect(container.querySelectorAll('th')).toHaveLength(2);
  });

  it('has no axe violations with a row open', async () => {
    const { container } = render(<DataTable {...base} defaultExpandedRowKeys={['cargo']} />);
    const { violations } = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
    expect(violations.map((v) => v.id)).toEqual([]);
  });
});
