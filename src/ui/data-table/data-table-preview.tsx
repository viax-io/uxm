import { useRef, useState } from 'react';

import type { PreviewProps } from '@/previews/types';
import {
  DataTable,
  Tag,
  type DataTableColumn,
  type DataTableSort,
  type DataTableStackAt,
  type EditableCellOption,
  type EditableCellValue,
  type MenuEntry,
  type TagType,
} from '@/ui';

import type { CSSProperties } from 'react';

type Styles = PreviewProps['styles'];

interface Row {
  /** Stable identity. `name` is editable and Duplicate repeats it, so keying
   *  by name gives duplicate React keys and a stale `activeRowId` the moment
   *  either happens. */
  id: string;
  name: string;
  /** Long free text — demonstrates the cell's max-width clip + hover tooltip. */
  description: string;
  status: string;
  /** Multiselect — stored as an array of option values. */
  regions: string[];
  /** Stored as a number — display formatting (`$84,500`) is handled by
   *  the EditableCell's `format` so editing returns the raw value. */
  amount: number;
  /** ISO `YYYY-MM-DD` — the date EditableCell stores and edits ISO. */
  closeDate: string;
}

const initialData: Row[] = [
  {
    id: 'r1',
    name: 'Enterprise SaaS',
    description: 'Annual enterprise agreement with committed seat expansion across every business unit',
    status: 'Active',
    regions: ['na', 'emea'],
    amount: 84500,
    closeDate: '2026-03-28',
  },
  {
    id: 'r2',
    name: 'Product-Led Growth',
    description: 'Self-serve',
    status: 'Active',
    regions: ['na'],
    amount: 215000,
    closeDate: '2026-03-25',
  },
  {
    id: 'r3',
    name: 'Channel Partner',
    description: 'Reseller agreement covering the EMEA territory with quarterly rebate tiers and co-marketing funds',
    status: 'Draft',
    regions: ['emea'],
    amount: 32750,
    closeDate: '2026-03-30',
  },
  {
    id: 'r4',
    name: 'Usage-Based Pricing',
    description: 'Metered API',
    status: 'Active',
    regions: ['na', 'apac'],
    amount: 156000,
    closeDate: '2026-03-20',
  },
  {
    id: 'r5',
    name: 'Marketplace Listing',
    description: 'Cloud marketplace private offer with a custom EULA and a multi-year ramp schedule',
    status: 'Archived',
    regions: ['na', 'emea', 'apac', 'latam'],
    amount: 67800,
    closeDate: '2026-02-15',
  },
];

const formatAmount = (n: EditableCellValue) => `$${Number(Array.isArray(n) ? n[0] : n).toLocaleString()}`;

const STATUS_OPTIONS: EditableCellOption[] = [
  { value: 'Active', label: 'Active' },
  { value: 'Draft', label: 'Draft' },
  { value: 'Archived', label: 'Archived' },
];

const REGION_OPTIONS: EditableCellOption[] = [
  { value: 'na', label: 'North America' },
  { value: 'emea', label: 'EMEA' },
  { value: 'apac', label: 'APAC' },
  { value: 'latam', label: 'LATAM' },
];

const STATUS_TO_TAG_TYPE: Record<string, TagType> = {
  Active: 'accent',
  Draft: 'warning',
  Archived: 'neutral',
};

/**
 * Must match the `scrollArrows` layout variant's option values in the studio
 * registry. `'default'` has no entry on purpose: it is the opt-OUT, and
 * `undefined` (passing nothing) is a different thing from passing a value.
 */
const SCROLL_ARROWS: Record<string, 'always' | 'hover' | 'none' | undefined> = {
  always: 'always',
  hover: 'hover',
  none: 'none',
};

/**
 * Must match the `stackAt` layout variant's option values in the studio
 * registry. The registry hands every variant back as a string; `stackAt` is a
 * closed numeric set, so narrow through this map rather than `Number()` — an
 * option added to the registry and not here falls back to the default instead
 * of reaching the atom as an unsupported width.
 */
const STACK_AT: Record<string, DataTableStackAt | false> = { off: false, '320': 320, '480': 480, '640': 640, '768': 768, '960': 960 };

/** Must match `cellPaddingX`/`cellPaddingY` in the studio registry. */
const CELL_PADDING_DEFAULT = 12;

/** Must match `sortIconColor` in the studio registry. */
const SORT_ICON_COLOR_DEFAULT = 'var(--color-text-muted)';

/** Must match `expandedBackground` in the studio registry. */
const EXPANDED_BACKGROUND_DEFAULT = 'var(--color-card)';

function tableVars(styles: Styles): CSSProperties {
  return {
    '--uxm-data-table-header-bg': styles.headerBg as string,
    '--uxm-data-table-header-text': styles.headerText as string,
    '--uxm-data-table-row-bg': styles.rowBg as string,
    '--uxm-data-table-row-hover-bg': styles.rowHoverBg as string,
    '--uxm-data-table-row-active-bg': styles.rowActiveBg as string,
    '--uxm-data-table-row-active-rail': styles.rowActiveRail as string,
    '--uxm-data-table-row-active-hover-bg': styles.rowActiveHoverBg as string,
    '--uxm-data-table-row-focus-color': styles.rowFocusColor as string,
    '--uxm-data-table-border-color': styles.borderColor as string,
    '--uxm-data-table-border-radius': `${styles.borderRadius as number}px`,
    '--uxm-data-table-font-size': `${styles.fontSize as number}px`,
    // Padding is projected ONLY when the user has moved it off the registry
    // default. The density presets set their padding through the SAME vars as
    // a FALLBACK (`var(--…-cell-padding-y, 6px)`), so projecting the default
    // 12px silently kills compact and relaxed — the exact
    // "studio never runs the fallback path" trap in .claude/memory/gotchas.md
    // that killed ToggleSwitch's hover state.
    ...(styles.cellPaddingX !== CELL_PADDING_DEFAULT && {
      '--uxm-data-table-cell-padding-x': `${styles.cellPaddingX as number}px`,
    }),
    ...(styles.cellPaddingY !== CELL_PADDING_DEFAULT && {
      '--uxm-data-table-cell-padding-y': `${styles.cellPaddingY as number}px`,
    }),
    // 0 is the registry's "unset": the stylesheet falls back to `auto`, so
    // the row is sized by its padding, as in an app with no saved height.
    ...(typeof styles.rowHeight === 'number' && styles.rowHeight > 0 && {
      '--uxm-data-table-row-height': `${styles.rowHeight}px`,
    }),
    // Always projected: the registry defaults equal the stylesheet's
    // fallbacks (check:drift holds them together), so the canvas paints what
    // an app with no saved value does.
    '--uxm-data-table-stacked-label-transform': styles.stackedLabelTransform as string,
    '--uxm-data-table-stacked-label-letter-spacing': `${styles.stackedLabelLetterSpacing as number}em`,
    '--uxm-data-table-sticky-top': `${styles.stickyTop as number}px`,
    '--uxm-data-table-max-height': styles.maxHeight as string,
    // Omitted at the default: the stylesheet falls back to the row's own fill,
    // so a tuned Row Bg reaches the details as it does in an app.
    ...(styles.expandedBackground !== EXPANDED_BACKGROUND_DEFAULT && {
      '--uxm-data-table-expanded-background': styles.expandedBackground as string,
    }),
    '--uxm-data-table-expanded-border-color': styles.expandedBorderColor as string,
    // Omitted at the default too: the sides then follow the cell padding.
    ...(Number(styles.expandedPadding) !== 12 && {
      '--uxm-data-table-expanded-padding': `${styles.expandedPadding as number}px`,
    }),
    '--uxm-data-table-sort-color': styles.sortColor as string,
    '--uxm-data-table-sort-hover-color': styles.sortHoverColor as string,
    '--uxm-data-table-sort-active-color': styles.sortActiveColor as string,
    '--uxm-data-table-sort-focus-color': styles.sortFocusColor as string,
    // Omitted at the default: the stylesheet's fallback is `currentColor`, so
    // the glyph follows the sort button through hover and the sorted state. A
    // projected muted colour pinned it there, which an app never does.
    ...(styles.sortIconColor !== SORT_ICON_COLOR_DEFAULT && {
      '--uxm-data-table-sort-icon-color': styles.sortIconColor as string,
    }),
  } as CSSProperties;
}

/**
 * Every `--uxm-data-table-*` knob the registry exposes, projected onto the real
 * component.
 *
 * This preview renders the shipped `<DataTable>`. It used to be a hand-rolled
 * replica with inline styles, which meant the panel tuned a drawing rather than
 * the component: knobs that did nothing went unnoticed, and whole features
 * (sorting, sticky columns, the active row) could not be seen at all. Every
 * knob here reaches the atom through the same custom property a consumer would
 * set.
 */
export function DataTablePreview({ styles, variants }: PreviewProps & { componentId: string }) {
  // Owning the rows lets every editable column round-trip its commits, so a
  // designer sees the new value persist after an edit.
  const [rows, setRows] = useState<Row[]>(initialData);
  // Duplicate must mint a NEW id, or the copy collides with its source.
  const copies = useRef(0);
  // Sorted and active state are real, not painted: clicking a header sorts and
  // clicking a row moves the active marker, which is how a consumer drives
  // `sort` / `onSortChange` and `activeRowId`.
  const [sort, setSort] = useState<DataTableSort | null>({ key: 'name', direction: 'asc' });
  const [activeRowId, setActiveRowId] = useState<string | null>('r2');

  const sorted = [...rows].sort((a, b) => {
    if (!sort) return 0;
    const dir = sort.direction === 'asc' ? 1 : -1;
    const key = sort.key as keyof Row;
    const av = a[key];
    const bv = b[key];
    if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
    return String(av).localeCompare(String(bv)) * dir;
  });

  // One commit path for every column — simulated async so the submitting state
  // is visible, then patches the row. The cast is safe because each column's
  // editor type already matches its field shape; a real consumer would type
  // per column.
  const commit = (row: Row, key: keyof Row) => async (next: EditableCellValue) => {
    await new Promise((r) => setTimeout(r, 300));
    setRows((prev) => prev.map((r) => (r.id === row.id ? ({ ...r, [key]: next } as Row) : r)));
  };

  const columns: DataTableColumn<Row>[] = [
    {
      key: 'name',
      header: 'Name',
      sortKey: 'name',
      // Widths put the table past the canvas, which is the only way the
      // scroller, the sticky column and the arrows are ever visible here —
      // pinning means nothing without something to scroll.
      width: 180,
      sticky: 'start',
      editable: true,
      onCommit: (row, v) => commit(row, 'name')(v),
      validate: (v) => (String(v).trim() ? null : 'Name is required'),
    },
    {
      key: 'description',
      header: 'Description',
      width: 260,
      // `maxWidth` clamps the CONTENT (and adds the hover tooltip); `width`
      // sizes the column. Both together, deliberately.
      maxWidth: 220,
      editable: true,
      onCommit: (row, v) => commit(row, 'description')(v),
    },
    {
      key: 'status',
      header: 'Status',
      width: 130,
      editable: true,
      editor: 'select',
      editorOptions: STATUS_OPTIONS,
      formatValue: (v) => (
        <Tag type={STATUS_TO_TAG_TYPE[String(v)] ?? 'neutral'} size="small">
          {String(v)}
        </Tag>
      ),
      onCommit: (row, v) => commit(row, 'status')(v),
    },
    {
      key: 'regions',
      header: 'Regions',
      width: 200,
      editable: true,
      editor: 'multiselect',
      editorOptions: REGION_OPTIONS,
      onCommit: (row, v) => commit(row, 'regions')(v),
    },
    {
      key: 'amount',
      header: 'Amount',
      // Right-aligned, and in the brand's Numbers typeface when one is set.
      numeric: true,
      width: 140,
      sortKey: 'amount',
      // A first click on money should open on the largest, not the smallest.
      firstSortDirection: 'desc',
      editable: true,
      editor: 'number',
      formatValue: formatAmount,
      validate: (v) => (Number(v) < 0 ? 'Must be ≥ 0' : null),
      onCommit: (row, v) => commit(row, 'amount')(v),
    },
    {
      key: 'closeDate',
      header: 'Close date',
      width: 160,
      sortKey: 'closeDate',
      firstSortDirection: 'desc',
      editable: true,
      editor: 'date',
      onCommit: (row, v) => commit(row, 'closeDate')(v),
    },
  ];

  const rowActions = (row: Row): MenuEntry[] => [
    { key: 'edit', label: 'Edit', icon: 'pencil', onSelect: () => {} },
    {
      key: 'duplicate',
      label: 'Duplicate',
      icon: 'copy',
      onSelect: () =>
        setRows((prev) => {
          const at = prev.findIndex((r) => r.id === row.id);
          const next = [...prev];
          next.splice(at + 1, 0, { ...row, id: `${row.id}-copy-${copies.current++}`, name: `${row.name} (copy)` });
          return next;
        }),
    },
    {
      key: 'archive',
      label: 'Archive',
      icon: 'archive-x',
      disabled: row.status === 'Archived',
      onSelect: () =>
        setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, status: 'Archived' } : r))),
    },
    { separator: true, key: 'sep' },
    {
      key: 'delete',
      label: 'Delete',
      icon: 'trash',
      danger: true,
      onSelect: () => setRows((prev) => prev.filter((r) => r.id !== row.id)),
    },
  ];

  // The same columns with card roles, so the Stacked Cards variant shows what
  // `stackedRole` does rather than describing it. Name is what a row is found
  // by; description earns its place in a grid but not in a card.
  const roleColumns: DataTableColumn<Row>[] = columns.map((c) =>
    c.key === 'name'
      ? { ...c, stackedRole: 'title' as const }
      : c.key === 'description'
        ? { ...c, stackedRole: 'hidden' as const }
        : { ...c, stackedRole: 'field' as const },
  );

  return (
    <DataTable<Row>
      style={tableVars(styles)}
      density={(variants.density as 'compact' | 'default' | 'relaxed') ?? 'default'}
      stackAt={STACK_AT[variants.stackAt ?? ''] ?? 480}
      // Sorting replaces the rows, so it is exactly the case this guards:
      // without a key the preview's scrolled table stays mid-row on records
      // the reader has not seen. The key is the sort, so sorting resets and a
      // cell edit (which keeps the sort) does not.
      scrollResetKey={sort ? `${sort.key}:${sort.direction}` : 'unsorted'}
      columns={variants.stackedRoles === 'on' ? roleColumns : columns}
      scrollArrows={SCROLL_ARROWS[variants.scrollArrows ?? '']}
      rows={sorted}
      rowKey={(r) => r.id}
      sort={sort}
      onSortChange={setSort}
      activeRowId={activeRowId}
      onRowClick={(r) => setActiveRowId(r.id)}
      rowActions={rowActions}
      stickyActions
      // The preview always scrolls (its actions column is pinned), so the
      // header sticks inside the scroller: a short Max Height shows it.
      stickyHeader={variants.stickyHeader === 'on'}
      scrollLabel="Opportunities"
      // The description in full, which the grid clamps. The row with nothing
      // more to say shows no toggle.
      renderExpanded={
        variants.expandedRows === 'on'
          ? (r) => (r.description.length > 20 ? r.description : null)
          : undefined
      }
      defaultExpandedRowKeys={['r1']}
      expandLabel={(r) => `Details of ${r.name}`}
    />
  );
}
