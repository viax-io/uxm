'use client';

import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

import { cn, rendersSomething } from '@/helpers';

import { useControllableState } from '../../hooks/use-controllable-state';
import { EditableCell, type EditableCellOption, type EditableCellType, type EditableCellValue } from '../editable-cell';
import { HoverTooltip } from '../hover-tooltip';
import { Icon } from '../icon';
import { IconButton } from '../icon-button';
import { Menu, type MenuEntry } from '../menu';

import type { CSSProperties, HTMLAttributes, KeyboardEvent, MouseEvent, ReactNode, RefObject } from 'react';

export type DataTableDensity = 'compact' | 'default' | 'relaxed';

/**
 * Container widths at which rows may reflow into stacked cards.
 *
 * A closed set, not `number`, and that is a constraint of the platform rather
 * than a preference: a container query will not read a custom property — the
 * condition parses and then never matches — so each threshold needs its own
 * `@container` block in the stylesheet. A free `number` would accept `500` and
 * silently do nothing, which is the one failure mode this union removes.
 */
export type DataTableStackAt = 320 | 480 | 640 | 768 | 960;

/**
 * What a column becomes once the table reflows into cards.
 *
 * Opt-in per column, and opt-in for the table: until at least one column names
 * a role, a stacked card is exactly what it has always been — every cell in
 * turn behind its `data-label`. Give one column a role and the whole table
 * switches to the card layout, so the roles are read as a set rather than a
 * card that is half one shape and half the other.
 *
 * - `title` — the value the row is found by. Rendered first, at the card's
 *   heading size, with no label above it.
 * - `field` — a labelled value in the card's `dl`.
 * - `actions` — pushed into a footer below a divider.
 * - `hidden` — dropped from the card. Still rendered as a table cell at full
 *   width; this is for the columns that only earn their place in a grid.
 */
export type DataTableStackedRole = 'title' | 'field' | 'actions' | 'hidden';

/**
 * When the horizontal scroll arrows are shown, and where they sit.
 *
 * Opt-in. A table that passes nothing keeps the long-standing behaviour to the
 * pixel: arrows whenever there is anything to scroll, dimmed at an end, 4px
 * inside the table's edges — including on touch.
 *
 * - `always` — as today, but inset past the pinned columns so they stand at
 *   the edges of the area that actually scrolls rather than on top of a pin.
 * - `hover` — shown while the table is hovered or holds focus, *hidden* at an
 *   end rather than dimmed, and not rendered at all where there is no hover.
 * - `none` — never rendered. For a table whose consumer provides its own
 *   affordance, or where swiping is the only interaction that matters.
 *
 * The placement change rides on this prop rather than landing as a default,
 * because insetting moves the arrows in every table that pins. It becomes the
 * default in the next major.
 */
export type DataTableScrollArrows = 'always' | 'hover' | 'none';

export type DataTableSortDirection = 'asc' | 'desc';

/** Which column is sorted, and which way. `null`/absent means "unsorted". */
/**
 * The direction actually in force, or `null` for "not sorted by this column".
 *
 * `sort.direction` is often read straight out of a URL (`?dir=asc`), so it can
 * arrive as anything at runtime despite the type. Normalising once, here, is
 * what stops the glyph, the next-click direction and `aria-sort` from
 * disagreeing about a value none of them recognise.
 */
function resolveSortDirection(
  sort: DataTableSort | null | undefined,
  sortKey: string | undefined,
): DataTableSortDirection | null {
  if (!sortKey || !sort || sort.key !== sortKey) return null;
  return sort.direction === 'asc' || sort.direction === 'desc' ? sort.direction : null;
}

/** The sort a click on this column should produce, given what is in force. */
function nextSort(
  sortKey: string,
  active: DataTableSortDirection | null,
  firstSortDirection: DataTableSortDirection = 'asc',
): DataTableSort {
  return {
    key: sortKey,
    direction: active === null ? firstSortDirection : active === 'asc' ? 'desc' : 'asc',
  };
}

/**
 * A column's name as plain text, or `undefined` when it has none.
 *
 * Falls back to `header` when it is a string, which is what `data-label` has
 * always used — so adding `label` only ever fills a gap. A `ReactNode` header
 * previously meant the cell rendered with no label at all in stacked mode,
 * silently; `label` is how that gets fixed without stringifying JSX.
 */
function columnLabel<T>(column: DataTableColumn<T>): string | undefined {
  return column.label ?? (typeof column.header === 'string' ? column.header : undefined);
}

/** A `numeric` column is right-aligned unless it says otherwise. */
function columnAlign<T>(column: DataTableColumn<T>): DataTableColumn<T>['align'] {
  return column.align ?? (column.numeric ? 'right' : undefined);
}

/** The glyph for a column in the given state. One source for all renderers. */
function sortGlyph(active: DataTableSortDirection | null): 'sort-none' | 'sort-asc' | 'sort-desc' {
  return active === null ? 'sort-none' : active === 'asc' ? 'sort-asc' : 'sort-desc';
}

export interface DataTableSort {
  /** Matches a column's `sortKey` — not its `key`, so the two can differ. */
  key: string;
  direction: DataTableSortDirection;
}

export interface DataTableColumn<T> {
  key: string;
  header: ReactNode;
  /** Optional cell renderer; defaults to `row[key]`. Ignored when the cell is editable (EditableCell handles display via `formatValue` below). */
  render?: (row: T) => ReactNode;
  align?: 'left' | 'right' | 'center';
  /**
   * The column holds figures (an amount, a quantity, a record number): it is
   * right-aligned unless `align` says otherwise, its digits are one width so
   * they line up, and it takes the theme's numeric typeface
   * (`--uxm-data-table-numeric-font`, then `--type-numeric-font`) when there
   * is one. Any right-aligned column gets the lined-up digits; only this one
   * gets the typeface, since a right-aligned column may hold buttons.
   */
  numeric?: boolean;
  /**
   * Makes the column sortable, and is the value reported back in
   * `DataTableSort.key`. Separate from `key` on purpose: the column you show
   * and the field you sort by are often not the same thing (a "Customer"
   * column sorted by `customer.lastName`, a rendered total sorted by cents).
   *
   * Opt-in. A column without it renders its header exactly as before — no
   * button, no link, no `aria-sort`.
   */
  sortKey?: string;
  /**
   * Which way the FIRST click sorts this column. Defaults to `'asc'`.
   *
   * Worth setting on dates and amounts: ascending-first means a date column
   * opens on the oldest row, which is almost never what someone clicking a
   * date header wants. Consumers were already carrying this by hand.
   */
  firstSortDirection?: DataTableSortDirection;
  /**
   * Accessible name for this column's sort control.
   *
   * Normally unnecessary — the control is named by `header`, per the APG
   * sortable-table pattern. But `header` is a `ReactNode`: an icon-only or
   * empty header leaves the button/link with NO accessible name, which is an
   * axe `button-name` / `link-name` violation. Set this whenever `header` is
   * not plain text.
   */
  sortLabel?: string;
  /**
   * Column width — a share (`'34%'`, `'1fr'` is NOT supported: this is a
   * table) or pixels (`120` or `'120px'`).
   *
   * Setting it on ANY column switches the table to `table-layout: fixed`,
   * which is what makes a declared width actually hold instead of being a
   * hint the browser may ignore once content is wide. Columns without a width
   * split what is left. A table where no column declares one is untouched —
   * auto layout, exactly as before.
   *
   * This replaces reaching into `.uxm-data-table__th:nth-child(n)` from a
   * consumer stylesheet, which is what people were doing.
   */
  width?: number | string;
  /**
   * Pin the column to the leading (`'start'`) or trailing (`'end'`) edge while
   * the table scrolls horizontally — the identity column and the actions
   * column being the two that earn it.
   *
   * Using it on any column turns the horizontal scroller on; see `scrollable`.
   * **One column per side**: offsetting a second one requires measuring the
   * first, and a wrong offset overlaps two columns rather than degrading. Give
   * the sticky column a `width` so its size is known rather than content-led.
   *
   * No effect in stacked mode — at or below the stacking threshold (a 480px
   * container by default, or `stackAt`) there is no horizontal axis to pin
   * against.
   */
  sticky?: 'start' | 'end';
  /**
   * Class applied to BOTH this column's `<th>` and every `<td>` in it —
   * which is the point: a column is a vertical thing, and styling one from
   * the outside otherwise means two `nth-child` selectors that renumber the
   * moment a column is inserted.
   */
  className?: string;
  /**
   * The column's name as plain text, for places a `ReactNode` header cannot
   * go: the `data-label` that stacked mode shows on each cell, and the
   * accessible name of the sort control.
   *
   * Defaults to `header` when it is a string, which is exactly today's
   * behaviour — so this only ever adds a label where there was none.
   */
  label?: string;
  /**
   * When true, every row's cell in this column renders an EditableCell —
   * click to enter edit mode, Enter commits, Esc cancels, blur commits.
   * The underlying primitive comes from `row[key]` (string or number);
   * use the sibling `formatValue` for display formatting (e.g. "$0.00").
   */
  editable?: boolean;
  /** Editor type when editable. Defaults to "text". */
  editor?: EditableCellType;
  /** Date format — only used when `editor="date"`. */
  dateFormat?: 'mdy' | 'dmy' | 'ymd';
  /**
   * Options for `editor="select"` or `editor="multiselect"`.
   *
   * A function is called **per row**, for a column whose choices differ row to
   * row — only the source fields of a compatible type, or only the ones no
   * other row has claimed.
   *
   * It runs on every render, for every row whose cell is editable — including
   * rows nobody is editing, because a closed cell needs the list too, to turn
   * its stored value into a label. (A row that `isEditable` excludes never
   * calls it.) So a function that scans the other rows is O(rows) inside an
   * O(rows) loop — fine for a mapping table, worth knowing for a long one.
   *
   * The library deliberately does not cache it. A correct cache key would have
   * to include everything the function closes over, which the table cannot see;
   * anything less hands back options that are no longer true. Memoise on your
   * side, where the dependencies are known.
   *
   * It must return an array. A function that throws takes the table down with
   * it, the same way a throwing `render` does.
   */
  editorOptions?: EditableCellOption[] | ((row: T) => EditableCellOption[]);
  /** Whether the select panel includes a search box. */
  editorSearchable?: boolean | 'auto';
  /** Clear affordance, per editor type: select/multiselect get a "Clear" footer action in the dropdown; text/number/date get a ✕ inside the editing input (draft-only — commit still via Enter/blur). `editorRequired` never hides it — clearing a required column surfaces the required warning; clearing an optional one empties to the placeholder. Defaults to `true` (EditableCell's own default, mirroring the input family) — pass `false` to opt a column out. */
  editorClearable?: boolean;
  /** Require a non-empty value — empty blocks commit with a warning, before `validate`. */
  editorRequired?: boolean;
  /** Override the default required message for this column. */
  editorRequiredMessage?: string;
  /** Display formatter for the editable cell's read-only state. */
  formatValue?: (value: EditableCellValue) => ReactNode;
  /** Synchronous per-cell validation. Returning a string blocks commit. */
  validate?: (value: EditableCellValue, row: T) => string | null | undefined;
  /**
   * Per-row override for editability (e.g. some rows are read-only). When
   * omitted, every cell in an editable column is editable.
   */
  isEditable?: (row: T) => boolean;
  /** Commit handler. Async — atom shows a submitting state, rejects surface inline. */
  onCommit?: (row: T, value: EditableCellValue) => void | Promise<void>;
  /**
   * Cap the column's content width, in px. One policy for both cell kinds:
   * editable cells receive it as their max-width (display values truncate
   * with an ellipsis, the editing input scrolls internally instead of
   * widening the column); plain cells truncate with an ellipsis. Without
   * it, editable cells fall back to the atom's own per-size Max Width
   * (320px at `size="small"`, uncapped at `"medium"`) and plain cells are
   * uncapped.
   *
   * In a stacked card a plain cell's value wraps instead: the one-line clamp
   * is a grid concern, and a card is read top to bottom (often on a phone,
   * where the tooltip can't be hovered). Add `clampLines` to hold it to a few
   * lines there too.
   */
  maxWidth?: number;
  /**
   * Hold a plain cell's value to this many lines, then an ellipsis, in the
   * grid and in a stacked card alike. The whole value is in a tooltip that
   * opens only when the clamp actually cuts it. Pair with `maxWidth` to cap
   * the column's width as well; without it the column is as wide as the
   * table gives it. Editable cells ignore it (see `EditableCell`'s
   * `type="textarea"` `lines`).
   */
  clampLines?: number;
  /**
   * What this column becomes in a stacked card. See `DataTableStackedRole`.
   *
   * Columns left without a role in a table that uses them render as plain
   * fields, so adding a role to one column does not mean annotating all of
   * them — only the ones whose card treatment differs from "labelled value".
   */
  stackedRole?: DataTableStackedRole;
}

export interface DataTableProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  columns: DataTableColumn<T>[];
  rows: T[];
  density?: DataTableDensity;
  /**
   * Container width at or below which rows reflow into stacked cards.
   * Defaults to `480` — the long-standing threshold — which emits no class, so
   * a table that does not set this is unaffected down to the byte.
   *
   * Raise it when the table lives somewhere narrow for its content: a side
   * panel, a dashboard column, a two-up layout. The measurement is the
   * TABLE's own container, not the viewport, so the same table stacks in a
   * 600px panel and stays a table full-bleed on the same screen.
   *
   * Lower it to `320` for a table that stays readable narrower than 480px
   * (two or three short columns in a third-width column), or pass `false` to
   * never stack: below its width the table then scrolls sideways instead.
   */
  stackAt?: DataTableStackAt | false;
  /**
   * Draw the table's own 1px border and rounded corners. Default `true`.
   *
   * Pass `false` when the table is the BODY of a surface that already has a
   * frame (a card, a panel): the border and radius drop away, so the surface's
   * edge is the only one, and the rows run to it. Row dividers and the header
   * strip stay. This is what `TableCard` uses; set it yourself only when you
   * lay out your own surface. `--uxm-data-table-border-color` still colours the
   * dividers.
   */
  framed?: boolean;
  /**
   * Returns the horizontal scroller to its start edge whenever this value
   * changes. Opt-in: with no key the position is kept across a rows change,
   * which is what the table has always done.
   *
   * A scrolled table that swaps its rows for a filter or a sort leaves the
   * reader mid-table on records they have not seen, usually with the identity
   * column's neighbours off-screen. Derive the key from whatever caused the
   * swap — `` `${query}|${sort.key}|${sort.direction}` `` — and the scroller
   * goes back to the start with the new rows.
   *
   * Appending rows keeps the same key, so "load more" does not throw away the
   * reader's position. That is the reason this is a key rather than a watch on
   * `rows`: only the caller knows whether new rows replace the old ones or
   * continue them.
   */
  scrollResetKey?: string;
  /**
   * When the horizontal scroll arrows show, and where they sit. See
   * `DataTableScrollArrows`. Absent leaves today's behaviour untouched.
   */
  scrollArrows?: DataTableScrollArrows;
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  /**
   * Per-row action menu. When provided, a trailing column is appended
   * whose cell is a ⋮ `IconButton` that opens a `Menu` of these entries
   * (actions + separators) on click. The callback receives the row, so
   * each action's `onSelect` closes over its row. Return an empty array
   * to leave a row without a trigger (the column stays for alignment).
   * Clicks inside the actions cell don't bubble to `onRowClick`.
   */
  rowActions?: (row: T) => MenuEntry[];
  /**
   * Accessible name for the visually-empty actions COLUMN header.
   * Default `"Actions"`.
   */
  actionsColumnLabel?: string;
  /**
   * Accessible name for each row's ⋮ trigger and its menu. Default
   * `"Row actions"`. A bare default repeats identically on every row, so
   * override it with something row-specific where the row has a name.
   */
  rowActionsLabel?: string;
  /**
   * The current sort. Controlled — the table never sorts `rows` itself and
   * never holds sort state; it renders what you pass and reports intent. You
   * stay in charge of the comparator, which is the only way a server-paged
   * list can work at all.
   */
  sort?: DataTableSort | null;
  /**
   * Sort as a CALLBACK: the header renders a `<button>` and this fires with
   * the sort a click should produce. For in-page state (`useState`, a store).
   *
   * Never called with `null` — clicking a sorted column flips its direction
   * rather than cycling back to unsorted, because a three-state header gives
   * no hint which of the three a click lands on.
   */
  onSortChange?: (next: DataTableSort) => void;
  /**
   * Marks one row as the active one — the row whose detail is open in a pane
   * beside the table, typically. Compared against `rowKey(row)`.
   *
   * Sets `aria-current="true"` and a `--active` class. Separate from hover and
   * from `onRowClick`: a row stays active while the pointer is elsewhere.
   */
  activeRowId?: string | null;
  /**
   * Put the table in its own horizontal scroller, rather than letting it push
   * its container wide.
   *
   * Implied by any column with `sticky` — pinning only means something against
   * a scroll. Set it on its own for a wide table that wants the scroll
   * affordances without pinning anything.
   *
   * The scroller is a focusable `role="region"`, because a region you can only
   * reach with a pointer fails 2.1.1. It also carries scroll shadows and a
   * pair of arrow buttons, which appear only while there is somewhere to
   * scroll.
   */
  scrollable?: boolean;
  /**
   * Accessible name for the scroll region and its arrows. Default
   * `"Table"` — give it the table's subject ("Orders") when there is more than
   * one on a page, or every region announces the same.
   */
  scrollLabel?: string;
  /**
   * Names the two scroll arrows. Defaults to `Scroll {label} back` /
   * `… forward` — a callback rather than a prefix, so a translation can put
   * the table's name where its own grammar needs it instead of always in
   * front, and so no announced string is unreachable English.
   *
   * Not "left"/"right" by default: those are physical, and in RTL the start
   * arrow sits on the right.
   */
  scrollArrowLabel?: (direction: 'start' | 'end', tableLabel: string) => string;
  /** Id of the element naming the `<table>` (`aria-labelledby`), e.g. its heading. */
  tableLabelledBy?: string;
  /**
   * Keep the column-header row in view while the rows scroll past it.
   *
   * Without `scrollable`, the header sticks to the page (the nearest scrolling
   * ancestor), `--uxm-data-table-sticky-top` below its top, so it can sit
   * under the app's own sticky bars. With `scrollable` (or a `sticky` column),
   * the scroller is a scroll box on both axes, so it is capped at
   * `--uxm-data-table-max-height` (default `70vh`) and the header sticks to
   * its top instead. A pinned column's header cell sticks on both axes.
   * Nothing sticks in a stacked card, which has no header row.
   */
  stickyHeader?: boolean;
  /**
   * Pin the generated `rowActions` column to the trailing edge while scrolling.
   *
   * It needs its own prop because that column is generated, so there is no
   * `column` to put `sticky` on. Mutually exclusive with a data column that
   * sets `sticky: 'end'` — both would pin to the same edge and overlap.
   */
  stickyActions?: boolean;
  /**
   * Extra attributes per row, merged onto the `<tr>`.
   *
   * The escape hatch for everything `activeRowId` does not cover — an `id` to
   * deep-link to, a data attribute, a row-specific class.
   *
   * Merge rules, because they differ per key and silence here would be a trap:
   * - `className` is merged with the table's own classes, not replacing them.
   * - `onClick` is COMPOSED with `onRowClick`: yours runs first, then the row
   *   click, unless you call `preventDefault()`. Letting either one simply win
   *   would silently drop the other, which is what the first version did.
   * - `onKeyDown` is COMPOSED the same way, for the same reason: yours runs
   *   first, and `preventDefault()` cancels the Enter / Space activation.
   *   Note the asymmetry it leaves: keyboard activation calls `onRowClick`
   *   directly, so your `onClick` does NOT run on Enter / Space. That is
   *   deliberate — an `onClick` firing without a click would surprise more
   *   consumers than it helps — so put anything that must see every
   *   activation (analytics, say) in `onRowClick` itself, not in `onClick`.
   * - everything else wins over the default, `aria-current` and `tabIndex`
   *   included — a consumer may have its own idea of what "current" means,
   *   and `tabIndex: -1` is the escape hatch for running your own roving
   *   scheme over the rows.
   * - `children` and `dangerouslySetInnerHTML` are not accepted; they would
   *   fight the cells. A runtime `key` is ignored.
   */
  rowProps?: (row: T) => Omit<
    HTMLAttributes<HTMLTableRowElement>,
    'children' | 'dangerouslySetInnerHTML'
  >;
  /**
   * Details shown under a row, across the whole table: a line's chosen
   * options, a record's notes. Return `null` for a row that has none, which
   * then gets no toggle. In a stacked card they sit at the card's bottom.
   *
   * While the toggle shows, it runs for every row on every render (a closed
   * row has to know whether it can open), so keep it cheap.
   */
  renderExpanded?: (row: T) => ReactNode;
  /** The open rows, by `rowKey`. Controlled; pair with `onExpandedChange`. */
  expandedRowKeys?: string[];
  /** The rows open at first, when the table keeps the state itself. */
  defaultExpandedRowKeys?: string[];
  /** Fires with the new list of open keys when a row's toggle is pressed. */
  onExpandedChange?: (keys: string[]) => void;
  /**
   * Where the column with each row's toggle sits. Default `'start'`; `'end'`
   * puts it after the columns, before the row actions. `false` leaves it out,
   * for details that are always open or opened by a control of your own.
   */
  expandToggle?: 'start' | 'end' | false;
  /**
   * Accessible name of each row's toggle. Defaults to `expandColumnLabel` on
   * every row, so name the row where it has a name. Whether it is open is `aria-expanded`'s
   * to say, not the name's.
   */
  expandLabel?: (row: T) => string;
  /**
   * The toggle COLUMN's header, read out but not shown, and the label beside the
   * toggle in a stacked card. Default `"Details"`: translate it here.
   */
  expandColumnLabel?: string;
  /**
   * Sort as a LINK: the header renders an `<a href>` instead, built from the
   * sort a click should produce.
   *
   * This is not a nicety. When sort lives in the URL the list is linkable, the
   * back button works and a server-paged table can render on the server — and
   * a `<button>` cannot do any of it. Consumers were hand-building this header
   * for exactly that reason.
   *
   * Takes precedence over `onSortChange` if both are passed.
   */
  sortHref?: (next: DataTableSort) => string;
  /**
   * Render link mode's anchor yourself — for a client-side router.
   *
   * The default is a plain `<a href>`, which in a Next or React Router app
   * means a full document load on every sort click. Supply this to render the
   * framework's own link (`next/link`, `<Link>`) with the same look: you get
   * the computed `href`, the `className` the table's styling keys on, and the
   * label + glyph as `children`.
   *
   * Requires `sortHref` — this chooses the element, `sortHref` computes the URL.
   */
  renderSortLink?: (args: {
    href: string;
    sort: DataTableSort;
    className: string;
    children: ReactNode;
    'aria-label'?: string;
  }) => ReactNode;
}

/**
 * The header control for a sortable column — a `<button>` normally, an `<a>`
 * when the table was given `sortHref`.
 *
 * The accessible name is just the column's header text, per the APG sortable-
 * table pattern: `aria-sort` on the `<th>` carries the state, so the control
 * does not also narrate it. That also sidesteps the fact that `header` is a
 * `ReactNode` — there is no string to build "sort by X descending" from.
 *
 * The glyph is the 4.51.0 sort family, whose three members share one ink box,
 * so the header does not change weight as the column toggles.
 */
function SortHeader<T>({
  column,
  active,
  onSortChange,
  sortHref,
  renderSortLink,
}: {
  column: DataTableColumn<T>;
  active: DataTableSortDirection | null;
  onSortChange?: (next: DataTableSort) => void;
  sortHref?: (next: DataTableSort) => string;
  renderSortLink?: DataTableProps<T>['renderSortLink'];
}) {
  const next = nextSort(column.sortKey!, active, column.firstSortDirection);
  const body = (
    <>
      <span className="uxm-data-table__sort-label">{column.header}</span>
      <Icon glyph={sortGlyph(active)} size={12} className="uxm-data-table__sort-icon" />
    </>
  );
  // `sortLabel` is the sort-specific override; `label` is the column's general
  // plain-text name. Either beats nothing, and nothing is the right answer for
  // a string header — an aria-label there would merely restate the visible
  // text, and a redundant one is worse than none.
  // `sortLabel` is the sort-specific override; otherwise the column's plain
  // name, but ONLY when it says something the visible header does not. A label
  // identical to a string header would just restate it, and a redundant
  // accessible name replaces the visible text rather than adding to it.
  const columnName = columnLabel(column);
  const label =
    column.sortLabel ?? (columnName && columnName !== column.header ? columnName : undefined);

  // Link mode wins when both are supplied: an href is a stronger statement of
  // intent than a handler, and silently preferring the button would strand a
  // consumer whose sort lives in the URL.
  if (sortHref) {
    const href = sortHref(next);
    if (renderSortLink) {
      return <>{renderSortLink({ href, sort: next, className: 'uxm-data-table__sort', children: body, 'aria-label': label })}</>;
    }
    return (
      <a className="uxm-data-table__sort" href={href} aria-label={label}>
        {body}
      </a>
    );
  }
  return (
    <button
      type="button"
      className="uxm-data-table__sort"
      aria-label={label}
      onClick={() => onSortChange?.(next)}
    >
      {body}
    </button>
  );
}

/**
 * The horizontal scroller — rendered ONLY when the table scrolls, so a table
 * that doesn't produces exactly the DOM it always did.
 *
 * Focusable and named: a scroll region reachable only by pointer fails 2.1.1,
 * and an unnamed one tells a screen-reader user nothing about what they have
 * landed in.
 */
function ScrollRegion({
  enabled,
  focusable,
  innerRef,
  label,
  children,
}: {
  enabled: boolean;
  focusable: boolean;
  innerRef: RefObject<HTMLDivElement | null>;
  label: string;
  children: ReactNode;
}) {
  if (!enabled) return <>{children}</>;
  return (
    <div
      ref={innerRef}
      className="uxm-data-table__scroller"
      role="region"
      aria-label={label}
      // Only a tab stop while it can actually scroll: a region that fits its
      // content (or is stacked into cards) is a no-op stop otherwise. It MUST
      // be focusable when it does scroll, or it is pointer-only navigation
      // (axe scrollable-region-focusable, WCAG 2.1.1).
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- see above; the rule only whitelists tabpanel
      tabIndex={focusable ? 0 : undefined}
    >
      {children}
    </div>
  );
}

/**
 * Default arrow names. Deliberately NOT "left"/"right": those are physical, and
 * in RTL the start arrow is on the right, so the label would contradict what
 * the button does. "back"/"forward" reads correctly in both directions.
 */
function defaultScrollArrowLabel(direction: 'start' | 'end', tableLabel: string): string {
  return direction === 'start' ? `Scroll ${tableLabel} back` : `Scroll ${tableLabel} forward`;
}

/**
 * Tracks whether a scroller has anywhere left to go, in each direction.
 *
 * Drives both the shadows and the arrows' disabled state, so the two can never
 * disagree — a shadow promising content that the arrow says isn't there is
 * worse than neither. Re-measures on scroll AND on resize, because a container
 * that grows past the table's width stops being scrollable without any scroll
 * event firing.
 */
function useScrollEdges(ref: RefObject<HTMLDivElement | null>, enabled: boolean) {
  const [edges, setEdges] = useState({ start: false, end: false });

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return undefined;
    const measure = () => {
      // 1px of slack: fractional layout means scrollLeft rarely lands exactly
      // on the maximum, which would leave the end arrow enabled forever.
      const max = el.scrollWidth - el.clientWidth;
      // `Math.abs`: in RTL browsers report scrollLeft as 0 at the start and
      // NEGATIVE towards the end, so a raw `> 1` is never true there — the
      // start arrow never appears and the end arrow never goes away.
      const offset = Math.abs(el.scrollLeft);
      const next = { start: offset > 1, end: offset < max - 1 };
      // Bail out when nothing moved: a fresh object every scroll event
      // re-renders every row and cell of the table, unthrottled.
      setEdges((prev) => (prev.start === next.start && prev.end === next.end ? prev : next));
    };
    measure();
    el.addEventListener('scroll', measure, { passive: true });
    // Guarded: jsdom has no ResizeObserver unless a host polyfills it, and a
    // bare `new ResizeObserver` would throw for any consumer testing a
    // scrollable table.
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(el);
    // The TABLE too, not just the scroller: columns, rows or a font change can
    // alter the table's width while the scroller's own box never changes, and
    // nothing would fire.
    if (el.firstElementChild) observer?.observe(el.firstElementChild);
    return () => {
      el.removeEventListener('scroll', measure);
      observer?.disconnect();
    };
  }, [ref, enabled]);

  return edges;
}

/** The table's own header cells pinned to an edge, never a nested table's. */
const ownPinned = (scroller: HTMLElement, edge: 'start' | 'end') => [
  ...scroller.querySelectorAll<HTMLElement>(
    `:scope > table > thead > tr > .uxm-data-table__th--sticky-${edge}`,
  ),
];

/**
 * The width of the pinned column on each edge, so the arrows can stand at the
 * edges of the area that actually scrolls instead of on top of a pin.
 *
 * Measured rather than derived: `column.width` may be a percentage, absent, or
 * — for the actions column — `1%`, so the declared widths say nothing useful
 * about the rendered ones. The result is published as private custom
 * properties the stylesheet adds to its own inset, the same shape the popover
 * uses for its arrow offset.
 *
 * Only runs when a table opts in, so one that does not observes nothing and
 * carries no inline style.
 */
function usePinnedInsets(
  ref: RefObject<HTMLDivElement | null>,
  enabled: boolean,
  /** Re-observe when the set of pinned columns changes. See the call site. */
  stickySignature: string,
) {
  const [insets, setInsets] = useState({ start: 0, end: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) {
      // Back to zero when the table stops opting in, or the last measurement
      // would stick as a phantom offset.
      setInsets((prev) => (prev.start === 0 && prev.end === 0 ? prev : { start: 0, end: 0 }));
      return undefined;
    }
    // The HEADER cells, not the body's: a header row always exists, and its
    // cells carry the same widths as the column beneath them.
    const measure = () => {
      // All of them: a details toggle is pinned beside a pinned first column.
      const starts = ownPinned(el, 'start');
      const [end] = ownPinned(el, 'end');
      const next = {
        start: Math.round(starts.reduce((sum, th) => sum + th.getBoundingClientRect().width, 0)),
        end: end ? Math.round(end.getBoundingClientRect().width) : 0,
      };
      // Bail out when nothing moved — this sets state, and the arrows live in
      // the same tree as every row.
      setInsets((prev) => (prev.start === next.start && prev.end === next.end ? prev : next));
    };
    measure();
    // Guarded exactly as `useScrollEdges` guards its own: jsdom has no
    // ResizeObserver unless a host polyfills it, and a bare constructor would
    // throw for any consumer testing a table that opts in.
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    if (observer) {
      observer.observe(el);
      // The cells too: a column can change width while the scroller's own box
      // does not, and nothing would fire.
      for (const cell of [...ownPinned(el, 'start'), ...ownPinned(el, 'end')]) {
        observer.observe(cell);
      }
    }
    return () => observer?.disconnect();
  }, [ref, enabled, stickySignature]);

  return insets;
}

/**
 * The arrow pair. Scrolls by most of a viewport rather than a fixed step, so
 * one press moves a useful distance on any column layout, with a sliver of
 * overlap to keep your place.
 *
 * Both arrows stay MOUNTED and go `aria-disabled` at the ends. Unmounting the
 * one you are pressing destroys focus mid-interaction — press the end arrow
 * until it reaches the end and focus lands on <body> — which is 2.4.3. Native
 * `disabled` has the same problem in some browsers, hence `aria-disabled` plus
 * a no-op handler.
 */
function ScrollArrows({
  scrollerRef,
  edges,
  label,
  arrowLabel,
}: {
  scrollerRef: RefObject<HTMLDivElement | null>;
  edges: { start: boolean; end: boolean };
  label: string;
  arrowLabel: (direction: 'start' | 'end', tableLabel: string) => string;
}) {
  const nudge = (direction: 'start' | 'end') => {
    const el = scrollerRef.current;
    if (!el) return;
    // `start`/`end` are logical, so the physical sign flips in RTL — without
    // this the arrow on the trailing edge scrolls towards the leading one.
    const rtl = getComputedStyle(el).direction === 'rtl';
    const sign = (direction === 'start' ? -1 : 1) * (rtl ? -1 : 1);
    // Honour the OS setting: a smooth scroll is motion, and this is the only
    // motion the component has.
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: sign * el.clientWidth * 0.8, behavior: reduced ? 'auto' : 'smooth' });
  };
  return (
    <>
      {(['start', 'end'] as const).map((direction) => {
        const active = edges[direction];
        return (
          <IconButton
            key={direction}
            className={cn(
              'uxm-data-table__scroll-arrow',
              `uxm-data-table__scroll-arrow--${direction}`,
              !active && 'uxm-data-table__scroll-arrow--disabled',
            )}
            aria-label={arrowLabel(direction, label)}
            aria-disabled={!active || undefined}
            onClick={() => active && nudge(direction)}
          >
            <Icon glyph={direction === 'start' ? 'chevron-left' : 'chevron-right'} size={16} />
          </IconButton>
        );
      })}
    </>
  );
}



export function DataTable<T>({
  columns,
  rows,
  density = 'default',
  stackAt,
  framed = true,
  scrollResetKey,
  scrollArrows,
  rowKey,
  onRowClick,
  rowActions,
  actionsColumnLabel = 'Actions',
  rowActionsLabel = 'Row actions',
  sort,
  scrollable,
  scrollLabel = 'Table',
  scrollArrowLabel = defaultScrollArrowLabel,
  tableLabelledBy,
  stickyHeader,
  stickyActions,
  activeRowId,
  rowProps,
  onSortChange,
  sortHref,
  renderSortLink,
  renderExpanded,
  expandedRowKeys,
  defaultExpandedRowKeys,
  onExpandedChange,
  expandToggle = 'start',
  expandLabel,
  expandColumnLabel = 'Details',
  className,
  // Pulled out of `...rest` so the measured pin widths can be merged into
  // it rather than replacing whatever the consumer set.
  style,
  ...rest
}: DataTableProps<T>) {
  // Pinning only means something against a scroll, so a sticky column implies
  // the scroller rather than quietly doing nothing.
  const hasSticky = columns.some((c) => c.sticky) || Boolean(stickyActions);
  const scrolls = Boolean(scrollable) || hasSticky;
  // One column naming a role switches the whole table's card layout, so a card
  // is never half title-and-fields and half label-above-value. Until then the
  // stacked look is untouched, which is what keeps this a PATCH-safe opt-in.
  const stackedRoles = columns.some((c) => c.stackedRole !== undefined);
  // A `field` with no plain-text name gets no `<dt>`, and the stacked card
  // hides the `<thead>` — so its value reaches a screen reader bare, which is
  // what the `<dl>` exists to prevent. Keyed on the joined column keys, so an
  // inline `columns` array warns once per change, not on every render.
  const unnamedFields = stackedRoles
    ? columns
        .filter((c) => (c.stackedRole ?? 'field') === 'field' && columnLabel(c) === undefined)
        .map((c) => c.key)
        .join(', ')
    : '';
  useEffect(() => {
    if (process.env.NODE_ENV === 'production' || !unnamedFields) return;
    console.warn(
      `[uxm] DataTable: stacked field column(s) ${unnamedFields} have no plain-text name — ` +
        'their cards show the value with no label. Give each a `label` (or a string `header`).',
    );
  }, [unnamedFields]);
  const [openKeys, setOpenKeys] = useControllableState(
    expandedRowKeys,
    defaultExpandedRowKeys ?? [],
    onExpandedChange,
  );
  const expandedIds = useId();
  const togglesAt = renderExpanded ? expandToggle : false;
  const columnCount = columns.length + (rowActions ? 1 : 0) + (togglesAt ? 1 : 0);
  // Beside a pinned first column the toggle is pinned too, or it would scroll
  // away from the row it opens (and take the active row's rail with it).
  const togglePinned = togglesAt === 'start' && columns[0]?.sticky === 'start';
  const toggleHeader = togglesAt && (
    <th
      className={cn(
        'uxm-data-table__th uxm-data-table__th--toggle',
        togglePinned && 'uxm-data-table__th--sticky-start',
      )}
    >
      <span className="uxm-data-table__toggle-heading">{expandColumnLabel}</span>
    </th>
  );
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const edges = useScrollEdges(scrollerRef, scrolls);
  // The placement change rides on the prop: without it nothing is measured and
  // the arrows keep their 4px, which is the whole point of it being opt-in.
  // The sticky signature is the load-bearing half: the effect must re-run when
  // the SET of pinned columns changes. `measure()` always reads fresh
  // elements, but WHICH ones the observer watches is fixed at effect time, so
  // a column pinned after mount would never be observed and a later width
  // change on it would go unnoticed.
  //
  // `scrolls` is belt-and-braces, not a second fix. The scroller ELEMENT only
  // exists while the table scrolls, but any pinned column already forces
  // `scrolls` true — so "pins exist and the scroller does not" is unreachable,
  // and with no pins there is nothing to measure either way. It is here
  // because it states that invariant at the call site, and because
  // `useScrollEdges` next door keys off the same thing.
  const stickySignature = `${columns.map((c) => `${c.key}:${c.sticky ?? ''}`).join('|')}|${stickyActions ?? false}|${togglePinned}`;
  const insets = usePinnedInsets(
    scrollerRef,
    scrolls && scrollArrows !== undefined && scrollArrows !== 'none',
    stickySignature,
  );

  // Return to the start edge when `scrollResetKey` changes. Skips the first
  // run: there is nothing to reset on mount, and a table that renders already
  // scrolled did so because its consumer put it there.
  //
  // `scrollLeft = 0` is the START edge, left in LTR and right in RTL — in
  // browsers that follow the current CSSOM View spec (Chrome 85+, Safari 14+,
  // Firefox), which report 0 at the start and negative towards the end. Older
  // WebKit used positive values with the start at `scrollWidth - clientWidth`,
  // where this would land at the END. `useScrollEdges`'s `Math.abs` measures
  // correctly under both models, but this write only holds under the modern
  // one; no legacy branch, deliberately.
  //
  // `useLayoutEffect`, not `useEffect`: the reset has to land in the same frame
  // as the new rows. A passive effect can run after paint, so a key change
  // arriving from a non-discrete update — a debounced query, a transition —
  // paints one frame of the new rows at the old offset and then jumps.
  //
  // Unsetting the key does NOT reset: `undefined` means "no key", and the
  // recorded key is left alone, so `'a'` → `undefined` → `'a'` stays put.
  const lastResetKey = useRef(scrollResetKey);
  useLayoutEffect(() => {
    if (scrollResetKey === undefined || lastResetKey.current === scrollResetKey) return;
    lastResetKey.current = scrollResetKey;
    const el = scrollerRef.current;
    if (!el) return;
    // Forced instant for the duration of the write. Setting `scrollLeft`
    // honours the element's computed `scroll-behavior`, so a consumer with
    // `scroll-behavior: smooth` on this scroller would get the reset ANIMATED
    // across several hundred pixels — measured in Chrome: the offset is
    // unchanged immediately after the write and only settles a frame later.
    // The reader is being shown a different set of rows; arriving beats
    // travelling. Keeping it instant is also what leaves `prefers-reduced-
    // motion` nothing to reduce. An inline style rather than
    // `scrollTo({ behavior: 'instant' })`: that enum value is newer than the
    // method, so engines whose IDL predates it throw on the options object,
    // and jsdom has no `Element.prototype.scrollTo` at all.
    const previousBehavior = el.style.scrollBehavior;
    el.style.scrollBehavior = 'auto';
    // Programmatic, so it fires a scroll event and the edge shadows and arrows
    // re-measure themselves — they must not keep promising content to the left.
    el.scrollLeft = 0;
    el.style.scrollBehavior = previousBehavior;
  }, [scrollResetKey]);

  return (
    <div
      className={cn(
        'uxm-data-table',
        `uxm-data-table--${density}`,
        !framed && 'uxm-data-table--frameless',
        // 480 is the stylesheet's unconditional threshold, so it needs no
        // class — and emitting one would be worse than redundant: the opt-in
        // rules carry an extra class of specificity, so a `stack-480` table
        // would resolve its stacked rules differently from every table that
        // leaves this alone.
        stackAt === false && 'uxm-data-table--stack-off',
        typeof stackAt === 'number' && stackAt !== 480 && `uxm-data-table--stack-${stackAt}`,
        stackedRoles && 'uxm-data-table--stacked-roles',
        scrollArrows === 'hover' && 'uxm-data-table--arrows-hover',
        scrollArrows !== undefined && scrollArrows !== 'none' && 'uxm-data-table--arrows-inset',
        scrolls && 'uxm-data-table--scrollable',
        stickyHeader && 'uxm-data-table--sticky-header',
        togglesAt && 'uxm-data-table--expandable',
        togglesAt === 'start' && 'uxm-data-table--toggle-start',
        scrolls && edges.start && 'uxm-data-table--scrolled-start',
        scrolls && edges.end && 'uxm-data-table--scrolled-end',
        className,
      )}
      // The measured pins, published for the arrow rules. Private (`--_uxm-`),
      // because this is an implementation detail of the inset and not a knob
      // anyone should set — and the snapshot of theming knobs only pins the
      // public `--uxm-` names.
      style={
        insets.start || insets.end
          ? ({
              ...style,
              '--_uxm-data-table-pin-start': `${insets.start}px`,
              '--_uxm-data-table-pin-end': `${insets.end}px`,
            } as CSSProperties)
          : style
      }
      {...rest}
    >
      {/* `table-layout: fixed` ONLY once a column declares a width. Under auto
          layout a declared width is a suggestion the browser drops as soon as
          content is wider, so the two go together — but switching every table
          to fixed would re-lay-out every existing consumer, which is a major
          decision, not a side effect of adding a prop. */}
      {/* `edges.start || edges.end` is false ONLY when there is nothing to
          scroll: with any overflow, `end` is true at the start, `start` is true
          at the end, and both are true in between. So this gates on REAL
          overflow while never unmounting an arrow mid-scroll — which is the
          2.4.3 problem the mounted-but-inert shape exists to avoid.

          Without it the arrows keyed off configuration alone, so ANY sticky
          column put two permanently-inert buttons over a table that fits.
          cs-ops-portal pins an Open column on every list, so every list in that
          portal carried them. The scroller's own `focusable` has always been
          measured this way; the arrows just did not follow. */}
      {scrolls && scrollArrows !== 'none' && (edges.start || edges.end) && (
        <ScrollArrows
          scrollerRef={scrollerRef}
          edges={edges}
          label={scrollLabel}
          arrowLabel={scrollArrowLabel}
        />
      )}
      <ScrollRegion
        enabled={scrolls}
        focusable={edges.start || edges.end}
        innerRef={scrollerRef}
        label={scrollLabel}
      >
      <table
        aria-labelledby={tableLabelledBy}
        className={cn(
          'uxm-data-table__table',
          columns.some((c) => c.width != null) && 'uxm-data-table__table--fixed',
        )}
      >
        <thead className="uxm-data-table__head">
          <tr>
            {togglesAt === 'start' && toggleHeader}
            {columns.map((c) => {
              // A column without `sortKey` is untouched: same markup, no
              // aria-sort, no wrapper. Existing tables render byte-identically.
              const sortable = Boolean(c.sortKey) && Boolean(onSortChange || sortHref);
              const active = sortable ? resolveSortDirection(sort, c.sortKey) : null;
              return (
                <th
                  key={c.key}
                  // The width lands on the <th> only: under fixed layout the
                  // first row decides every column, so repeating it on each
                  // <td> is noise that can only disagree with itself.
                  style={c.width != null ? { width: c.width } : undefined}
                  className={cn(
                    'uxm-data-table__th',
                    columnAlign(c) && `uxm-data-table__th--${columnAlign(c)}`,
                    sortable && 'uxm-data-table__th--sortable',
                    c.sticky && `uxm-data-table__th--sticky-${c.sticky}`,
                    c.className,
                  )}
                  // Only a sortable column carries aria-sort, and only the
                  // active one carries a direction — "none" on every other
                  // column is what tells a screen reader the table IS sorted
                  // by exactly one of them.
                  aria-sort={
                    !sortable ? undefined : active === 'asc' ? 'ascending' : active === 'desc' ? 'descending' : 'none'
                  }
                >
                  {sortable ? (
                    <SortHeader
                      column={c}
                      active={active}
                      onSortChange={onSortChange}
                      sortHref={sortHref}
                      renderSortLink={renderSortLink}
                    />
                  ) : (
                    c.header
                  )}
                </th>
              );
            })}
            {togglesAt === 'end' && toggleHeader}
            {rowActions && (
              // Trailing actions column — header is visually empty (the ⋮
              // affordance speaks for itself) but carries an accessible
              // name. `--actions` shrinks the column to the trigger width.
              <th
                className={cn(
                  'uxm-data-table__th uxm-data-table__th--actions',
                  stickyActions && 'uxm-data-table__th--sticky-end',
                )}
                aria-label={actionsColumnLabel}
              />
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => {
            const id = rowKey(row);
            const isActive = activeRowId != null && activeRowId === id;
            // Spread BEFORE the table's own attributes for className (merged,
            // not replaced) and AFTER for everything else, so a consumer can
            // override `aria-current` — it may well have its own idea of what
            // "current" means — without having to fight the defaults.
            const extra = rowProps?.(row);
            const {
              className: rowClassName,
              onClick: rowOnClick,
              onKeyDown: rowOnKeyDown,
              ...restRowProps
            } = extra ?? {};
            // Compose rather than let one win: `onClick` sitting after the
            // spread meant a consumer's handler was dropped every time, and
            // `onClick={undefined}` clobbered it even with no `onRowClick`.
            const handleClick =
              rowOnClick || onRowClick
                ? (event: MouseEvent<HTMLTableRowElement>) => {
                    rowOnClick?.(event);
                    if (!event.defaultPrevented) onRowClick?.(row);
                  }
                : undefined;
            // A clickable row has to be operable from the keyboard (2.1.1).
            // The row takes `tabIndex` below; this is its activation.
            const handleKeyDown =
              rowOnKeyDown || onRowClick
                ? (event: KeyboardEvent<HTMLTableRowElement>) => {
                    rowOnKeyDown?.(event);
                    if (event.defaultPrevented || !onRowClick) return;
                    // Only when the ROW ITSELF has focus. A key pressed on a
                    // control inside the row — a cell's input, an actions
                    // menu, a link — belongs to that control, and Enter there
                    // must not also open the row's detail.
                    if (event.target !== event.currentTarget) return;
                    if (event.key !== 'Enter' && event.key !== ' ') return;
                    // Space would otherwise scroll the scroll region.
                    event.preventDefault();
                    onRowClick(row);
                  }
                : undefined;
            // Not called for a closed row nobody can open from here.
            const wantsOpen = openKeys.includes(id);
            const details = renderExpanded && (togglesAt || wantsOpen) ? renderExpanded(row) : null;
            const canExpand = rendersSomething(details);
            const isOpen = canExpand && wantsOpen;
            const detailsId = `${expandedIds}-${rowIndex}`;
            const toggleCell = togglesAt && (
              <td
                className={cn(
                  'uxm-data-table__td uxm-data-table__td--toggle',
                  togglePinned && 'uxm-data-table__td--sticky-start',
                )}
                data-label={expandColumnLabel}
                // Opening the details must not also fire the row click.
                onClick={(e) => e.stopPropagation()}
              >
                {canExpand && (
                  <IconButton
                    className="uxm-data-table__toggle"
                    aria-label={expandLabel?.(row) ?? expandColumnLabel}
                    aria-expanded={isOpen}
                    // Only while the row it names is in the DOM.
                    aria-controls={isOpen ? detailsId : undefined}
                    onClick={() =>
                      setOpenKeys(isOpen ? openKeys.filter((key) => key !== id) : [...openKeys, id])
                    }
                  >
                    <Icon glyph="chevron-down" size={16} />
                  </IconButton>
                )}
              </td>
            );
            return (
            <Fragment key={id}>
            <tr
              aria-current={isActive ? 'true' : undefined}
              // Before the spread, so `rowProps` can override it — the same
              // treatment `aria-current` gets. Only a row that is already a
              // click target joins the tab order.
              tabIndex={onRowClick ? 0 : undefined}
              {...restRowProps}
              className={cn(
                'uxm-data-table__row',
                onRowClick && 'uxm-data-table__row--interactive',
                isActive && 'uxm-data-table__row--active',
                isOpen && 'uxm-data-table__row--expanded',
                rowClassName,
              )}
              onClick={handleClick}
              onKeyDown={handleKeyDown}
            >
              {togglesAt === 'start' && toggleCell}
              {columns.map((c) => {
                // Cells fall into three rendering paths:
                //   1. Editable + this row is editable → EditableCell
                //      with click-to-edit and async commit
                //   2. Column has a custom `render` → use that (read-only)
                //   3. Default → stringify `row[key]`
                //
                // (1) reads its primitive from `row[key]` (typed) and
                // ignores `render`, since the editor needs to round-trip
                // string/number values. Custom display formatting goes
                // through `formatValue`.
                const rowEditable =
                  c.editable && (c.isEditable ? c.isEditable(row) : true);
                const staticContent = c.render
                  ? c.render(row)
                  : (row as Record<string, ReactNode>)[c.key];
                const plainContent = rowEditable ? (
                  <EditableCell
                    value={(row as Record<string, EditableCellValue>)[c.key]}
                    onCommit={(next) => c.onCommit?.(row, next)}
                    type={c.editor ?? 'text'}
                    dateFormat={c.dateFormat}
                    options={
                      typeof c.editorOptions === 'function'
                        ? c.editorOptions(row)
                        : c.editorOptions
                    }
                    searchable={c.editorSearchable}
                    clearable={c.editorClearable}
                    required={c.editorRequired}
                    requiredMessage={c.editorRequiredMessage}
                    align={columnAlign(c)}
                    format={c.formatValue}
                    validate={
                      c.validate
                        ? (next) => c.validate?.(next, row)
                        : undefined
                    }
                    // Column-level cap routes through the atom's own
                    // max-width vars so display truncation, editing ghosts,
                    // and the input all honor the same limit. Written for BOTH
                    // sizes on purpose: the cap is per-size in the atom (small
                    // caps at 320px, medium is uncapped so a side-panel cell
                    // fills its container), and a column cap must win whichever
                    // size the cell renders at — today always `small`, but this
                    // stays correct if a size ever gets passed through.
                    style={
                      c.maxWidth != null
                        ? ({
                            '--uxm-editable-cell-small-max-width': `${c.maxWidth}px`,
                            '--uxm-editable-cell-medium-max-width': `${c.maxWidth}px`,
                          } as CSSProperties)
                        : undefined
                    }
                  />
                ) : c.maxWidth != null || c.clampLines != null ? (
                  <HoverTooltip content={staticContent} tooltipClassName="uxm-data-table__clamp-tooltip">
                    <span
                      className={cn(
                        'uxm-data-table__clamp',
                        c.clampLines != null && 'uxm-data-table__clamp--lines',
                      )}
                      // Private vars rather than inline `max-width`: a
                      // stacked card lifts the width cap, and an inline
                      // declaration would beat its rule.
                      style={
                        {
                          ...(c.maxWidth != null && {
                            '--_uxm-data-table-clamp-max-width': `${c.maxWidth}px`,
                          }),
                          ...(c.clampLines != null && {
                            '--_uxm-data-table-clamp-lines': Math.max(1, Math.floor(c.clampLines)),
                          }),
                        } as CSSProperties
                      }
                    >
                      {staticContent}
                    </span>
                  </HoverTooltip>
                ) : (
                  staticContent
                );
                const cellContent = c.numeric ? (
                  <div className="uxm-data-table__numeric">{plainContent}</div>
                ) : (
                  plainContent
                );
                // With roles in play a field cell carries its label as real
                // markup rather than the `::before` pseudo below. That pseudo
                // is decorative: `content: attr(data-label)` is not reliably
                // exposed to assistive tech, and the stacked card hides the
                // `<thead>`, so today a screen reader meets a column of bare
                // values. A `dt`/`dd` pair is in the tree.
                //
                // One `dl` per cell, not one per card: the switch to cards is
                // a container query, so BOTH layouts are served by the same
                // DOM, and a `dl` wrapping several `<td>`s is not valid inside
                // a `<tr>`. A one-pair list is legal and carries the
                // association; the `dt` is hidden outside the stacked query.
                const role = stackedRoles ? (c.stackedRole ?? 'field') : undefined;
                const fieldLabel = role === 'field' ? columnLabel(c) : undefined;
                const body =
                  fieldLabel !== undefined ? (
                    <dl className="uxm-data-table__field">
                      <dt className="uxm-data-table__field-term">{fieldLabel}</dt>
                      <dd className="uxm-data-table__field-value">{cellContent}</dd>
                    </dl>
                  ) : (
                    cellContent
                  );
                return (
                  <td
                    key={c.key}
                    // `data-label` carries the column header text down to the
                    // cell so the card-list mode at narrow container widths
                    // (see `.uxm-data-table` container query in
                    // data-table.scss) can surface it via a CSS
                    // pseudo-element. Only stringifiable headers participate
                    // — a ReactNode header (icon, JSX) can't reach a
                    // pseudo-element via `attr()`, so those cells fall back
                    // to value-only rendering, which is the existing
                    // behaviour at normal widths.
                    data-label={columnLabel(c)}
                    className={cn(
                      'uxm-data-table__td',
                      columnAlign(c) && `uxm-data-table__td--${columnAlign(c)}`,
                      c.numeric && 'uxm-data-table__td--numeric',
                      rowEditable && 'uxm-data-table__td--editable',
                      c.sticky && `uxm-data-table__td--sticky-${c.sticky}`,
                      role && `uxm-data-table__td--stacked-${role}`,
                      c.className,
                    )}
                    // Stop the row click from firing when the user clicks an
                    // editable cell — otherwise both onRowClick and the
                    // EditableCell's enter-edit handler race.
                    onClick={rowEditable ? (e) => e.stopPropagation() : undefined}
                  >
                    {body}
                  </td>
                );
              })}
              {togglesAt === 'end' && toggleCell}
              {rowActions && (() => {
                const actions = rowActions(row);
                return (
                  <td
                    className={cn(
                      'uxm-data-table__td uxm-data-table__td--actions',
                      // The `rowActions` kebab is an actions cell by nature, so
                      // it joins the footer whenever roles are in use without
                      // anyone having to say so on a column.
                      stackedRoles && 'uxm-data-table__td--stacked-actions',
                      stickyActions && 'uxm-data-table__td--sticky-end',
                    )}
                    data-label={actionsColumnLabel}
                    // Opening the menu must not also fire the row click —
                    // same guard the editable cells use.
                    onClick={(e) => e.stopPropagation()}
                  >
                    {actions.length > 0 && (
                      <Menu
                        items={actions}
                        aria-label={rowActionsLabel}
                        renderTrigger={({ open, triggerProps }) => (
                          <IconButton
                            {...triggerProps}
                            aria-label={rowActionsLabel}
                            className={cn(
                              'uxm-data-table__actions-trigger',
                              open && 'uxm-icon-button--active',
                            )}
                          >
                            <Icon glyph="kebab" size={18} />
                          </IconButton>
                        )}
                      />
                    )}
                  </td>
                );
              })()}
            </tr>
            {isOpen && (
              // Its own block, not a `__row`: it isn't a record, so it takes no
              // hover, no row click and none of `rowProps`.
              <tr
                id={detailsId}
                className={cn('uxm-data-table__expanded', isActive && 'uxm-data-table__expanded--active')}
              >
                <td className="uxm-data-table__expanded-cell" colSpan={columnCount}>
                  <div className="uxm-data-table__expanded-content">{details}</div>
                </td>
              </tr>
            )}
            </Fragment>
            );
          })}
        </tbody>
      </table>
      </ScrollRegion>
    </div>
  );
}
