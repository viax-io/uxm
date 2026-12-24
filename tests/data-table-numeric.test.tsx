import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { DataTable, type DataTableColumn } from '@/ui';

import { compiledCss } from './compiled-css';

interface Row { id: string; item: string; total: string }
const rows: Row[] = [{ id: '1', item: 'Bike', total: '1,240.00' }];

const table = (total: Partial<DataTableColumn<Row>>) =>
  render(
    <DataTable<Row>
      rows={rows}
      rowKey={(r) => r.id}
      columns={[{ key: 'item', header: 'Item' }, { key: 'total', header: 'Total', ...total }]}
    />,
  );

const cell = () => screen.getByText('1,240.00').closest('td') as HTMLElement;

describe('DataTable numeric columns', () => {
  it('right-aligns the header and the cell', () => {
    table({ numeric: true });
    expect(cell()).toHaveClass('uxm-data-table__td--right', 'uxm-data-table__td--numeric');
    expect(screen.getByRole('columnheader', { name: 'Total' })).toHaveClass('uxm-data-table__th--right');
  });

  it('keeps an explicit align', () => {
    table({ numeric: true, align: 'left' });
    expect(cell()).toHaveClass('uxm-data-table__td--left');
    expect(cell()).not.toHaveClass('uxm-data-table__td--right');
  });

  it('leaves a plain right-aligned column without the numeric wrapper', () => {
    table({ align: 'right' });
    expect(cell().querySelector('.uxm-data-table__numeric')).toBeNull();
  });

  it('puts the typeface on the wrapper, not the cell, so a stacked card label keeps its own', () => {
    const css = compiledCss('src/ui/data-table/data-table.scss').replace(/\s+/g, ' ');
    expect(css).toMatch(/\.uxm-data-table__numeric \{ display: contents; font-family: var\(--uxm-data-table-numeric-font, var\(--type-numeric-font, inherit\)\); \}/);
    expect(css).toMatch(/\.uxm-data-table__td--right, \.uxm-data-table__td--numeric \{ font-variant-numeric: tabular-nums; \}/);
  });
});
