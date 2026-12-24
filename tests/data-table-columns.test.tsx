import { readFileSync } from 'node:fs';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { DataTable } from '@/ui';
import type { DataTableColumn } from '@/ui';

import { compiledCss } from './compiled-css';

interface Row {
  id: string;
  name: string;
  amount: number;
}

const ROWS: Row[] = [
  { id: 'r1', name: 'Alpha', amount: 10 },
  { id: 'r2', name: 'Beta', amount: 20 },
];

const PLAIN: DataTableColumn<Row>[] = [
  { key: 'name', header: 'Name' },
  { key: 'amount', header: 'Amount' },
];

const table = (
  columns: DataTableColumn<Row>[],
  props: Partial<React.ComponentProps<typeof DataTable<Row>>> = {},
) => <DataTable<Row> columns={columns} rows={ROWS} rowKey={(r) => r.id} {...props} />;

const th = (name: string) => screen.getByRole('columnheader', { name });
const tableEl = (c: HTMLElement) => c.querySelector('table')!;
const rowFor = (id: string) => screen.getByText(id === 'r1' ? 'Alpha' : 'Beta').closest('tr')!;

describe('DataTable column width', () => {
  it('leaves a table with no declared width on auto layout', () => {
    // The compatibility promise: adding the prop to the API must not re-lay-out
    // a single existing table. Fixed layout is opt-in BY USE, not by import.
    const { container } = render(table(PLAIN));
    expect(tableEl(container).className).toBe('uxm-data-table__table');
  });

  it('switches to fixed layout as soon as one column declares a width', () => {
    // Auto layout treats a declared width as a hint and drops it once content
    // is wider, so the width and the layout mode are one feature.
    const { container } = render(table([{ ...PLAIN[0], width: '34%' }, PLAIN[1]]));
    expect(tableEl(container).className).toContain('uxm-data-table__table--fixed');
  });

  it('accepts a share or pixels, and puts the width on the th only', () => {
    // Both shapes are needed: consumers pin some columns in px and let one
    // take the remaining share.
    const { container } = render(
      table([
        { ...PLAIN[0], width: '34%' },
        { ...PLAIN[1], width: 92 },
      ]),
    );
    expect(th('Name')).toHaveStyle({ width: '34%' });
    expect(th('Amount')).toHaveStyle({ width: '92px' });
    // Under fixed layout the first row sizes every column; repeating the width
    // on each cell is noise that can only disagree with itself.
    expect(container.querySelector('td')).not.toHaveAttribute('style');
  });

  it('treats width: 0 as declared, not as absent', () => {
    // `!= null`, not truthiness: 0 is a real (if unwise) width, and silently
    // ignoring it would leave the table on auto layout with a width attribute.
    const { container } = render(table([{ ...PLAIN[0], width: 0 }, PLAIN[1]]));
    expect(container.querySelector('table')!.className).toContain('--fixed');
    expect(th('Name')).toHaveStyle({ width: '0px' });
  });

  it('leaves columns without a width to share what is left', () => {
    const { container } = render(table([{ ...PLAIN[0], width: 120 }, PLAIN[1]]));
    expect(th('Name')).toHaveStyle({ width: '120px' });
    expect(th('Amount').getAttribute('style')).toBeNull();
    expect(tableEl(container).className).toContain('--fixed');
  });
});

describe('DataTable column className', () => {
  it('applies the class to the header AND every cell in the column', () => {
    // The point of the prop: a column is a vertical thing. Styling one from
    // outside otherwise takes two nth-child selectors that renumber the moment
    // a column is inserted — which is exactly what consumers were writing.
    const { container } = render(table([{ ...PLAIN[0], className: 'vm-amt' }, PLAIN[1]]));
    expect(th('Name').className).toContain('vm-amt');
    const cells = [...container.querySelectorAll('td')].filter((td) =>
      td.className.includes('vm-amt'),
    );
    expect(cells, 'every row in the column should carry it').toHaveLength(ROWS.length);
  });

  it('adds to the library classes rather than replacing them', () => {
    render(table([{ ...PLAIN[0], className: 'vm-amt', align: 'right' }, PLAIN[1]]));
    const header = th('Name');
    expect(header.className).toContain('uxm-data-table__th');
    expect(header.className).toContain('uxm-data-table__th--right');
    expect(header.className).toContain('vm-amt');
  });

  it('touches no other column', () => {
    const { container } = render(table([{ ...PLAIN[0], className: 'vm-amt' }, PLAIN[1]]));
    expect(th('Amount').className).not.toContain('vm-amt');
    expect(container.querySelectorAll('.vm-amt')).toHaveLength(ROWS.length + 1); // cells + th
  });
});

describe('DataTable column label', () => {
  it('still derives data-label from a string header', () => {
    // Today's behaviour, unchanged — `label` only ever fills a gap.
    const { container } = render(table(PLAIN));
    expect(container.querySelector('td')).toHaveAttribute('data-label', 'Name');
  });

  it('gives a ReactNode header a label it could not have had', () => {
    // The latent gap: a JSX header reaches no `attr()` pseudo-element, so in
    // stacked mode those cells rendered with no label at all, silently.
    const { container } = render(
      table([{ key: 'name', header: <span>Name</span>, label: 'Customer name' }, PLAIN[1]]),
    );
    expect(container.querySelector('td')).toHaveAttribute('data-label', 'Customer name');
  });

  it('leaves a ReactNode header with no label when none is supplied', () => {
    const { container } = render(table([{ key: 'name', header: <span>Name</span> }, PLAIN[1]]));
    expect(container.querySelector('td')).not.toHaveAttribute('data-label');
  });

  it('lets label override a string header', () => {
    const { container } = render(table([{ ...PLAIN[0], label: 'Full name' }, PLAIN[1]]));
    expect(container.querySelector('td')).toHaveAttribute('data-label', 'Full name');
  });

  it('labels the stacked actions cell with actionsColumnLabel', () => {
    // The header's accessible name and the card's visible label are the same
    // word. The cell used to hard-code "Actions", so a translated table showed
    // its own word to screen readers and English on every card.
    const { container } = render(
      table(PLAIN, { rowActions: () => [], actionsColumnLabel: 'Дії' }),
    );
    const cells = container.querySelectorAll('.uxm-data-table__td--actions');
    expect(cells).toHaveLength(ROWS.length);
    for (const cell of cells) expect(cell).toHaveAttribute('data-label', 'Дії');
  });

  it('keeps "Actions" on the stacked actions cell by default', () => {
    const { container } = render(table(PLAIN, { rowActions: () => [] }));
    expect(container.querySelector('.uxm-data-table__td--actions')).toHaveAttribute('data-label', 'Actions');
  });

  it('names the sort control when the header is not text', () => {
    render(
      table([{ key: 'flag', header: <svg aria-hidden />, label: 'Flagged', sortKey: 'flag' }], {
        onSortChange: vi.fn(),
        sort: null,
      }),
    );
    expect(screen.getByRole('button', { name: 'Flagged' })).toBeInTheDocument();
  });

  it('prefers sortLabel over label for the sort control', () => {
    render(
      table([{ ...PLAIN[0], sortKey: 'name', label: 'Column name', sortLabel: 'Sort by name' }], {
        onSortChange: vi.fn(),
        sort: null,
      }),
    );
    expect(screen.getByRole('button', { name: 'Sort by name' })).toBeInTheDocument();
  });

  it('uses label for the sort control when it differs from a string header', () => {
    // The docs promise label feeds the accessible name; an abbreviation in the
    // header is exactly when that matters.
    render(
      table([{ key: 'amt', header: 'Amt', label: 'Amount due', sortKey: 'amt' }], {
        onSortChange: vi.fn(),
        sort: null,
      }),
    );
    expect(screen.getByRole('button', { name: 'Amount due' })).toBeInTheDocument();
  });

  it('does not restate a string header as an aria-label', () => {
    // A redundant accessible name is worse than none — it would be announced
    // in place of, not alongside, the visible text.
    render(
      table([{ ...PLAIN[0], sortKey: 'name' }], { onSortChange: vi.fn(), sort: null }),
    );
    expect(screen.getByRole('button', { name: 'Name' })).not.toHaveAttribute('aria-label');
  });
});

describe('DataTable fixed layout — the cases CSS alone decides', () => {
  // These tests cannot see CSS (jsdom applies none), so they guard the SOURCE
  // contract instead: the class names the stylesheet keys on, and the rules
  // that must exist for the opt-in to mean anything. Renaming either side
  // silently without this would leave every class-name assertion passing.
  const scss = readFileSync('src/ui/data-table/data-table.scss', 'utf8');
  const css = compiledCss('src/ui/data-table/data-table.scss');

  it('defines the fixed-layout and active-row rules the component emits', () => {
    expect(scss).toMatch(/\.uxm-data-table__table--fixed\s*\{[^}]*table-layout:\s*fixed/);
    expect(scss).toMatch(/\.uxm-data-table__row--active\s*\{[^}]*background-color/);
  });

  it('gives the actions column a real width under fixed layout', () => {
    // `width: 1%` is shrink-to-fit under AUTO layout only; under fixed it is a
    // literal 1% of the table, which collapses the kebab trigger's column.
    expect(scss).toMatch(/--fixed[^{]*__th--actions[\s\S]{0,200}?width:\s*calc\(/);
  });

  it('never clips a cell that could hold a focus ring', () => {
    // The clip cannot tell a focus ring from content. Stacked cells and the
    // actions cell have no padding to spare, so an outline would be cut off.
    const clip = /overflow:\s*hidden;\s*text-overflow:\s*ellipsis/.exec(scss);
    expect(clip, 'the ellipsis clip went missing').not.toBeNull();
    const before = scss.slice(0, clip!.index);
    expect(before, 'the clip must be inside a min-width container query').toMatch(
      /@container \(min-width: 481px\)[\s\S]*$/,
    );
    expect(before).toMatch(/:not\(\.uxm-data-table__td--actions, \.uxm-data-table__td--toggle\)/);
  });

  it('keeps the stacked rail override after the base rail rule', () => {
    // Both selectors are (0,1,0), so SOURCE ORDER decides. Declared earlier the
    // override loses and the stacked card draws two rails — one on the row and
    // one on its first field. That is exactly what the first version did.
    const base = css.indexOf('.uxm-data-table__row--active > :first-child');
    const stacked = css.indexOf('@container (max-width: 480px)', base);
    expect(base, 'base rail rule missing').toBeGreaterThan(-1);
    expect(stacked, 'stacked rail override must come after the base rule').toBeGreaterThan(base);
    expect(css.slice(stacked)).toMatch(
      /@container \(max-width: 480px\)[\s\S]{0,400}?__row--active > :first-child\s*\{\s*box-shadow:\s*none/,
    );
  });

  it('declares card mode AFTER the table-mode rules it overrides', () => {
    // Card mode targets the same classes at the SAME specificity as the
    // table-mode rules, so source order alone decides. Declared earlier the
    // whole cell reset lost silently: measured in a browser, stacked cells kept
    // 12px table padding instead of 4px 0, kept a border under every cell, and
    // right/centre columns never reset to left.
    //
    // Found by CONTENT, not `lastIndexOf` — positional lookup is what made the
    // sticky tests silently inspect a different block once this one moved.
    const cardAt = scss.indexOf('attr(data-label)');
    const blockAt = scss.lastIndexOf('@container (max-width: 480px)', cardAt);
    const block = scss.slice(blockAt);
    expect(cardAt, 'card-mode block not found').toBeGreaterThan(-1);

    for (const [label, needle] of [
      ['base cell rule', '\n.uxm-data-table__td {'],
      ['alignment modifiers', '.uxm-data-table__td--right { text-align: right'],
      ['actions cell', '.uxm-data-table__td--actions'],
    ] as const) {
      expect(scss.indexOf(needle), `${label} missing`).toBeGreaterThan(-1);
      expect(blockAt, `card mode must come after the ${label}`).toBeGreaterThan(
        scss.indexOf(needle),
      );
    }

    // All THREE declarations that were dead, not just the one that was reported.
    expect(block).toMatch(/padding:\s*4px 0/);
    expect(block).toMatch(/border-bottom:\s*none/);
    expect(block).toMatch(/__td--right,[\s\S]{0,80}?__td--center\s*\{\s*text-align:\s*left/);
  });

  it('beats the density presets, which order alone cannot', () => {
    // `.uxm-data-table--compact .uxm-data-table__td` is (0,2,0) and beats card
    // mode's (0,1,0) wherever the block sits. Moving the block fixed default
    // density and left compact/relaxed exactly as broken — 6px and 16px cell
    // padding stacked on the row's own. The reset has to match their shape.
    // Compiled: each density walks its own table's child chain down to the cell.
    const block = css.slice(css.lastIndexOf('@container (max-width: 480px)', css.indexOf('attr(data-label)')));
    expect(block).toMatch(
      /--compact > [^{,]*?> \.uxm-data-table__td,[\s\S]{0,800}?--relaxed > [^{,]*?> \.uxm-data-table__td\s*\{\s*padding:\s*4px 0/,
    );
  });

  it('renders a table with rowActions AND a width without throwing', () => {
    const { container } = render(
      table([{ ...PLAIN[0], width: '50%' }, PLAIN[1]], {
        rowActions: () => [{ key: 'edit', label: 'Edit', onSelect: () => {} }],
      }),
    );
    expect(container.querySelectorAll('.uxm-data-table__th--actions')).toHaveLength(1);
    expect(container.querySelector('table')!.className).toContain('--fixed');
  });
});

describe('DataTable active row', () => {
  it('marks nothing active by default', () => {
    render(table(PLAIN));
    expect(rowFor('r1')).not.toHaveAttribute('aria-current');
    expect(rowFor('r1').className).not.toContain('--active');
  });

  it('marks the matching row, and only it', () => {
    render(table(PLAIN, { activeRowId: 'r2' }));
    expect(rowFor('r2')).toHaveAttribute('aria-current', 'true');
    expect(rowFor('r2').className).toContain('uxm-data-table__row--active');
    expect(rowFor('r1')).not.toHaveAttribute('aria-current');
  });

  it('matches against rowKey, not row order or index', () => {
    render(
      <DataTable<Row>
        columns={PLAIN}
        rows={ROWS}
        rowKey={(r) => `row-${r.id}`}
        activeRowId="row-r2"
      />,
    );
    expect(rowFor('r2')).toHaveAttribute('aria-current', 'true');
  });

  it('treats null as nothing active', () => {
    render(table(PLAIN, { activeRowId: null }));
    expect(rowFor('r1')).not.toHaveAttribute('aria-current');
    expect(rowFor('r2')).not.toHaveAttribute('aria-current');
  });
});

describe('DataTable rowProps', () => {
  it('merges extra attributes onto the row', () => {
    // The gap this closes: a deep link needs an `id` on the <tr>, which
    // consumers were faking with an anchor inside the first cell.
    render(table(PLAIN, { rowProps: (r) => ({ id: `line-${r.id}`, 'data-kind': 'line' }) }));
    expect(rowFor('r1')).toHaveAttribute('id', 'line-r1');
    expect(rowFor('r1')).toHaveAttribute('data-kind', 'line');
  });

  it('merges className instead of replacing the library classes', () => {
    render(table(PLAIN, { rowProps: () => ({ className: 'csp-row' }), activeRowId: 'r1' }));
    const row = rowFor('r1');
    expect(row.className).toContain('uxm-data-table__row');
    expect(row.className).toContain('uxm-data-table__row--active');
    expect(row.className).toContain('csp-row');
  });

  it('lets a consumer override aria-current', () => {
    // A consumer may well have its own idea of what "current" means; the
    // table should not fight it.
    render(table(PLAIN, { activeRowId: 'r1', rowProps: () => ({ 'aria-current': 'page' }) }));
    expect(rowFor('r1')).toHaveAttribute('aria-current', 'page');
  });

  it('runs a rowProps onClick, with no onRowClick in play', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(table(PLAIN, { rowProps: () => ({ onClick }) }));
    await user.click(rowFor('r1'));
    expect(onClick, 'the table clobbered the consumer handler').toHaveBeenCalledTimes(1);
  });

  it('runs BOTH handlers when onRowClick is also set, consumer first', async () => {
    const user = userEvent.setup();
    const calls: string[] = [];
    render(
      table(PLAIN, {
        onRowClick: () => calls.push('onRowClick'),
        rowProps: () => ({ onClick: () => calls.push('rowProps') }),
      }),
    );
    await user.click(rowFor('r1'));
    expect(calls).toEqual(['rowProps', 'onRowClick']);
  });

  it('lets a rowProps onClick suppress the row click with preventDefault', async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    render(
      table(PLAIN, {
        onRowClick,
        rowProps: () => ({ onClick: (e: React.MouseEvent) => e.preventDefault() }),
      }),
    );
    await user.click(rowFor('r1'));
    expect(onRowClick).not.toHaveBeenCalled();
  });

  it('is called per row, with that row', () => {
    const rowProps = vi.fn(() => ({}));
    render(table(PLAIN, { rowProps }));
    expect(rowProps).toHaveBeenCalledTimes(ROWS.length);
    expect(rowProps).toHaveBeenCalledWith(ROWS[0]);
    expect(rowProps).toHaveBeenCalledWith(ROWS[1]);
  });
});

describe('DataTable studio canvas placement', () => {
  // `canvasFill` used to mean "fill the width AND top-align", so the table —
  // which only needed the width — silently lost the vertical centring every
  // other preview has. The two are separate flags now.
  it('fills the canvas width and stays vertically centred', async () => {
    const { dataTableDef } = await import('@/studio/lib/registry/composite/data-table');
    expect(dataTableDef.canvasFill, 'a shrink-to-fit flex item collapses the table').toBe(true);
    expect(dataTableDef.canvasAlign ?? 'center').toBe('center');
  });

  it('leaves the icon grid top-anchored, which it relies on', async () => {
    // Its height changes as you filter; re-centring makes the whole block jump.
    const { iconsDefs } = await import('@/studio/lib/registry/icons');
    const grid = iconsDefs.find((d) => d.canvasFill);
    expect(grid, 'no filling icon preview found').toBeDefined();
    expect(grid!.canvasAlign).toBe('top');
  });
});

/** One row per target field, a select of source fields — the mapping shape. */
interface MapRow {
  id: string;
  target: string;
  source: string;
}

const MAP_ROWS: MapRow[] = [
  { id: 'm1', target: 'Account id', source: 'acct' },
  { id: 'm2', target: 'Amount', source: 'amt' },
];

describe('DataTable — per-row editor options', () => {
  const columns = (
    editorOptions: DataTableColumn<MapRow>['editorOptions'],
  ): DataTableColumn<MapRow>[] => [
    { key: 'target', header: 'Target' },
    { key: 'source', header: 'Source', editable: true, editor: 'select', editorOptions, editorSearchable: false },
  ];

  it('calls the function with the row and offers what it returns', async () => {
    const onCommit = vi.fn().mockResolvedValue(undefined);
    render(
      <DataTable
        rows={MAP_ROWS}
        columns={columns((row) => [
          { value: row.source, label: `current: ${row.source}` },
          { value: 'other', label: 'other' },
        ]).map((c) => (c.key === 'source' ? { ...c, onCommit } : c))}
        rowKey={(r) => r.id}
      />,
    );
    await userEvent.click(screen.getAllByRole('button', { name: 'Edit acct' })[0]);
    await screen.findByRole('listbox');
    expect(screen.getByRole('option', { name: 'current: acct' })).toBeInTheDocument();
  });

  it('gives DIFFERENT rows different lists', async () => {
    // The assertion that matters: checking one row would pass just as well
    // against a column that ignored its argument and returned one array.
    render(
      <DataTable
        rows={MAP_ROWS}
        columns={columns((row) => [{ value: row.source, label: `only for ${row.target}` }])}
        rowKey={(r) => r.id}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Edit acct' }));
    await screen.findByRole('listbox');
    expect(screen.getByRole('option', { name: 'only for Account id' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'only for Amount' })).toBeNull();
  });

  it('runs for a CLOSED cell too, so the display resolves to a label', () => {
    // A function called only on open would leave every unedited cell showing
    // its raw value.
    render(
      <DataTable
        rows={MAP_ROWS}
        columns={columns((row) => [{ value: row.source, label: `Label of ${row.source}` }])}
        rowKey={(r) => r.id}
      />,
    );
    expect(screen.getByText('Label of acct')).toBeInTheDocument();
    expect(screen.getByText('Label of amt')).toBeInTheDocument();
  });

  it('still accepts a plain array, unchanged', async () => {
    const onCommit = vi.fn().mockResolvedValue(undefined);
    render(
      <DataTable
        rows={MAP_ROWS}
        columns={columns([
          { value: 'acct', label: 'Account' },
          { value: 'amt', label: 'Amount field' },
        ]).map((c) => (c.key === 'source' ? { ...c, onCommit } : c))}
        rowKey={(r) => r.id}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Edit acct' }));
    await screen.findByRole('listbox');
    await userEvent.click(screen.getByRole('option', { name: 'Amount field' }));
    expect(onCommit).toHaveBeenCalledWith(MAP_ROWS[0], 'amt');
  });

  it('carries a per-row disabled option through to the panel', async () => {
    // The two halves together — the motivating case is a row function that
    // greys out what another row has already claimed.
    render(
      <DataTable
        rows={MAP_ROWS}
        columns={columns((row) => [
          { value: row.source, label: row.source },
          { value: 'taken', label: 'taken — mapped elsewhere', disabled: true },
        ])}
        rowKey={(r) => r.id}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Edit acct' }));
    await screen.findByRole('listbox');
    expect(screen.getByRole('option', { name: 'taken — mapped elsewhere' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });
});
