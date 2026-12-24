# DataTable

A generic, themeable table primitive for rendering tabular data with typed columns, optional row interactivity, and three density modes.

`DataTable<T>` is a single generic function component. The caller defines a column descriptor list and a row dataset; the table maps them into a native `<table>` element with BEM-classed wrappers. Row keying is delegated to a `rowKey` function (no implicit `id` lookup), and per-cell rendering can be customised via `column.render` while falling back to `row[column.key]` for the common case.

## Usage

```tsx
import { DataTable, type DataTableColumn } from '@viax.io/uxm';

type User = { id: string; name: string; email: string; signups: number };

const columns: DataTableColumn<User>[] = [
  { key: 'name', header: 'Name' },
  { key: 'email', header: 'Email' },
  { key: 'signups', header: 'Signups', align: 'right' },
  {
    key: 'actions',
    header: '',
    align: 'right',
    render: (row) => <a href={`/users/${row.id}`}>View</a>,
  },
];

function UsersTable({ users }: { users: User[] }) {
  return (
    <DataTable
      columns={columns}
      rows={users}
      rowKey={(u) => u.id}
      density="default"
      onRowClick={(u) => navigate(`/users/${u.id}`)}
    />
  );
}
```

### Sorting

Opt in per column with `sortKey`, then pick a mode. The table never sorts `rows` — it reports
what a click means and you apply it, which is what lets the same component back an in-page
sort and a server-paged one.

```tsx
// Callback mode — sort in component state.
const [sort, setSort] = useState<DataTableSort | null>(null);
const sorted = useMemo(() => applySort(users, sort), [users, sort]);

<DataTable columns={columns} rows={sorted} rowKey={(u) => u.id} sort={sort} onSortChange={setSort} />
```

```tsx
// Link mode — sort in the URL, so the list is linkable and the back button works.
// The server reads the query and renders the page already sorted.
<DataTable
  columns={columns}
  rows={page.rows}
  rowKey={(u) => u.id}
  sort={{ key: params.sort, direction: params.dir }}
  sortHref={(next) => `/users?sort=${next.key}&dir=${next.direction}`}
/>
```

```tsx
const columns: DataTableColumn<User>[] = [
  { key: 'name', header: 'Name', sortKey: 'name' },
  // Sort by a field the column does not render.
  { key: 'customer', header: 'Customer', sortKey: 'customer.lastName' },
  // First click opens on the newest / largest, not the oldest / smallest.
  { key: 'signups', header: 'Signups', align: 'right', sortKey: 'signups', firstSortDirection: 'desc' },
];
```

### Column widths

```tsx
// A mix of share and pixels: Element takes the remainder, the rest are pinned.
const columns: DataTableColumn<Line>[] = [
  { key: 'element', header: 'Element' },                         // remainder
  { key: 'drivenBy', header: 'Driven by', width: '34%' },
  { key: 'amount', header: 'Amount', width: 92, align: 'right', className: 'vm-amt' },
  { key: 'status', header: 'Status', width: 104 },
];
```

Declaring any width puts the table on `table-layout: fixed` — under auto layout a width
is a hint the browser drops once content is wider, so the two go together. Tables that
declare none are untouched.

Worth knowing:

- **Keep one column unsized.** It takes the remainder, and it has no minimum: if the
  declared widths already fill the table it collapses to nothing and the root's
  `overflow: hidden` clips it.
- **A pixel width is the column**, padding included — cells are `box-sizing: border-box`
  in fixed mode, so the same table measures the same in a border-box and a content-box app.
- **It does not truncate wrapping text.** `text-overflow: ellipsis` applies only to a
  single non-wrapping line, so an ordinary cell grows taller instead; the clip catches
  unbreakable strings. For real truncation with a tooltip use `maxWidth`, which clamps the
  *content* and is independent of `width` — both together is coherent — or `clampLines`
  for a few lines rather than one.
  The clamp's tooltip shows the whole value and wraps at 360px; an app that sets
  `--uxm-tooltip-max-width` gets its own width there instead.
- The actions column (`rowActions`) sizes itself to its trigger and is never clipped.

### Active row and row attributes

```tsx
<DataTable
  columns={columns}
  rows={rows}
  rowKey={(r) => r.id}
  activeRowId={openRow?.id ?? null}
  rowProps={(r) => ({ id: `line-${r.id}` })}   // deep-link target
/>
```

### Per-row editor options

`editorOptions` on an editable `select` / `multiselect` column takes an array — the same
choices for every row — or **a function of the row**, for a column whose choices differ
row to row:

```tsx
const columns: DataTableColumn<Mapping>[] = [
  { key: 'target', header: 'Target field' },
  {
    key: 'source',
    header: 'Source field',
    editable: true,
    editor: 'select',
    // Only type-compatible sources, and nothing another row has claimed —
    // except the row's own value, which stays pickable (see below).
    editorOptions: (row) => sources.map((s) => ({
      value: s.id,
      label: claimedElsewhere(s, row) ? `${s.name} — already mapped` : s.name,
      disabled: s.id !== row.source && (!compatible(s, row) || claimedElsewhere(s, row)),
    })),
    onCommit: (row, next) => save(row, next),
  },
];
```

A few things worth knowing before reaching for it:

- **It runs on every render, for every row whose cell is editable** — including rows
  nobody is editing, because a closed cell needs the list too, to turn its stored value
  into a label. (A row that `isEditable` excludes never calls it.) So a function that scans
  the other rows is O(rows) inside an O(rows) loop: nothing for a mapping table, something
  to think about for a long one.
- **The table does not cache it.** A correct cache key would have to include everything the
  function closes over, which the table cannot see; anything less serves options that are
  no longer true. Memoise on your side, where the dependencies are known.
- **The list is a mutable `EditableCellOption[]`**, not `readonly`. Widening it would
  cascade into `Listbox`'s own `items` and `filterItems` types, and `filterItems` cannot
  widen without breaking anyone who implemented it — so an `as const` list needs a spread
  on the way in.
- **Always include the row's own current value, and leave it enabled**, even when the rule
  would exclude it — put the reason in its label instead. Omitted, it still survives
  (`EditableCell` keeps it as a stand-in row so it round-trips and stays removable) but shows
  as its raw id. Disabled, it is worse: a disabled row is inert to the pointer, so a
  multiselect can only shed it through "Clear all" — every other value goes with it — and
  on a required column even that cannot commit.

`disabled` on an option shows it greyed out instead of offering it — see
[`EditableCell`](../editable-cell/README.md#options) for when to disable an option rather
than leave it out.

One thing to watch when a reason lives in the label: the label is also the **closed cell's
display text** and its tooltip, and the search box matches against it. If the row's own
committed value carries a reason, the cell reads "Account id — incompatible type" when it
is not being edited. `formatValue` is the escape hatch for the closed state.

### Scrolling and sticky columns

```tsx
<DataTable
  columns={[
    { key: 'name', header: 'Name', width: 220, sticky: 'start' },  // identity stays put
    { key: 'a', header: 'A', width: 160 },
    { key: 'b', header: 'B', width: 160 },
    { key: 'total', header: 'Total', width: 120, sticky: 'end', align: 'right' },
  ]}
  rows={rows}
  rowKey={(r) => r.id}
  scrollLabel="Orders"
/>
```

`sticky` turns the scroller on by itself — pinning only means something against a scroll.
Use `scrollable` on its own for a wide table that wants the affordances without pinning.

What you get, and what to know:

- **The scroller is a `role="region"`, focusable while it can scroll.** A scroll container
  reachable only by pointer fails 2.1.1, so it takes `tabIndex={0}` — but only while there is
  overflow, so a table that happens to fit adds no empty tab stop. Named by `scrollLabel`.
- **Scroll shadows and arrows** appear only while there is somewhere to scroll, both driven
  by the same measured state so they cannot disagree. The arrows move ~80% of a viewport and
  respect `prefers-reduced-motion`.
- **One sticky column per side.** Offsetting a second needs the first measured, and a wrong
  offset overlaps two columns rather than degrading gracefully.
- **Scrollable tables use `border-collapse: separate`.** With collapsed borders the border
  belongs to the table, not the cell, so a pinned cell scrolls out from under its own rules
  in Chrome and Safari. Only scrollable tables switch; every other table keeps collapsed
  borders, and the two render identically.
- **In card mode the actions cell follows the stacked reset** — it is a full-width block rather
  than its table-mode 1% sliver — but keeps its trailing alignment, so the ⋮ stays at the card's
  trailing edge.
- **Nothing applies in stacked mode.** At the stacking threshold (a 480px container by
  default, or `stackAt`) there is no horizontal axis: cells un-pin, shadows clear, the arrows
  are hidden, and a fixed-layout column stops clipping its content.
- **`scrollable` alone will not scroll a table that already fits.** Auto layout wraps content
  to the available width, so give columns a `width` (or `white-space: nowrap` content) if you
  want a horizontal scroll at all.
- **While there is overflow the arrows stay mounted and go `aria-disabled` at the ends**,
  rather than unmounting — removing the button you are pressing throws focus to the document.
  Both are absent only when there is nothing to scroll at all, which no button press can cause;
  a resize that removes the overflow can, so don't park focus on an arrow across one.
- **The studio preview demonstrates all of it.** It renders the real `<DataTable>` with column
  widths that overflow the canvas, a sticky identity column and `stickyActions`, so the
  scroller, the pinned columns and the arrows are visible and every knob is live.

### Stacking threshold

Rows reflow into stacked cards at or below a **480px container** by default (the query is
`max-width`, so the threshold itself stacks). `stackAt` moves that, up or down, or turns it off:

```tsx
<DataTable stackAt={768} columns={columns} rows={rows} rowKey={(r) => r.id} />
```

Raise it when the table lives somewhere narrow for its content — a side panel, a dashboard
column, one half of a two-up layout. Because the measurement is the **table's own
container** and not the viewport, the same table can stack inside a 600px panel and stay a
table full-bleed on the same screen.

`480` is the default and deliberately emits no class, so a table that doesn't set this
behaves exactly as before. Passing `stackAt={480}` explicitly is the same thing.

**Lower it, or turn it off** (unreleased):
- `stackAt={320}` keeps a short table — two or three narrow columns in a third-width column —
  as a table down to 321px and stacks it only from 320px.
- `stackAt={false}` never stacks: below its natural width the table scrolls sideways like any
  other overflowing table.

Both keep the fixed-layout clip (ellipsis in `layout="fixed"` cells) while they are tables, which
at the default only applies above 480px.

How they leave the default: every 480 rule sits behind a `:where(.uxm-data-table:not(--stack-off):not(--stack-320))`
gate. `:where()` adds no specificity, so every contest the 480 rules depend on resolves as before.
The root is an **unnamed** size container and every query in the stylesheet is unnamed, so a host
may name it (Tailwind `@container/foo`, `container: foo / inline-size`) without switching the
stacking off.

**A nested table takes only its own `stackAt`.** Every stacked rule walks down from its root with
child combinators (root › table, or root › scroller › table, › tbody › row › cell), so a table
nested in another DataTable's cell (a detail row, a review list with a table in a cell) is never
reached by the outer table's rules. A `stackAt={false}` table under a default one stays a table
however narrow it is, and a default table under a `stackAt={false}` one still stacks at its own
480px. The structural steps sit in `:where()`, so each rule keeps the specificity it had.
This holds for the stack rules and the fixed-layout clip. The table-mode density rules and the
scroll shadows (`--scrolled-*`) still reach a nested table's cells, and so do inherited custom
properties such as `--uxm-data-table-row-height`. Set those on the nested table too when they
shouldn't carry over.

**Why a prop and not a `--uxm-data-table-*` knob.** A **size** container condition cannot
contain `var()`: `@container (max-width: var(--bp))` parses, is kept in `cssRules` with its
`conditionText` intact, and then never matches — it fails silently rather than erroring.
(`calc()` is fine, and `@container style(--x: 1)` does read custom properties; it is the
size condition specifically that will not.) Each threshold therefore needs its own
`@container` block, which is also why the prop is a closed set rather than a `number`: a
value with no block behind it would type-check and do nothing.

**Every table pays for the presets, used or not.** Each opt-in threshold is a full copy of
the stacked rules (the card reflow, the scroll and sticky resets, the active rail) keyed to
its own class, and the stylesheet ships all four (320, 640, 768, 960) whether or not anything
sets `stackAt`. Measured on the `sass` compressed output, adding 320 and the off / 320 clip
copies took `data-table.css` from 29.3 KB to 35.1 KB, but only from 3.0 KB to 3.3 KB after gzip,
because the copies repeat each other almost exactly. That is the price of a closed set; adding a fourth
threshold adds another copy, so add one only for a width a real layout needs.

A table's own container is what counts, so `stackAt` has no relationship to the viewport
or to any app breakpoint. Pick it from how wide the table's slot actually gets.

In UXM Studio the threshold is a layout variant on the Data Table ("Stack Into Cards").
That is the only way to reach the stacked layout there: the canvas sits between the
sidebar and the properties panel and never narrows to 480px, so before this the cards —
and every knob that paints them — could not be seen at all.

### Card shape

By default a stacked card is every cell in turn, each behind its column header. For a table
of six columns that reads as a column of labels. `column.stackedRole` gives the card a shape
instead:

```tsx
const columns: DataTableColumn<Row>[] = [
  { key: 'name',    header: 'Name',    stackedRole: 'title' },
  { key: 'status',  header: 'Status',  stackedRole: 'field' },
  { key: 'owner',   header: 'Owner' },                      // unnamed → field
  { key: 'notes',   header: 'Notes',   stackedRole: 'hidden' },
];
```

| Role | In the card |
|---|---|
| `title` | First, at heading size, with no label above it — the value the row is found by. |
| `field` | A labelled value. The default for any column left unnamed. |
| `actions` | Pushed into a footer below a divider. A `rowActions` kebab goes there on its own. |
| `hidden` | Dropped from the card. Still a full table cell at wider widths. |

**Opt-in twice over.** The card shape applies only once at least one column names a role —
until then a stacked card is exactly what it has always been: every rule here is gated on a
class the component sets only for an opted-in table, and no existing rule changed. One role
switches the whole table, so a card is never half one shape and half the other.

**A field's label is real markup, not a pseudo-element.** Stacked mode hides the `<thead>`,
which takes every column header out of the accessibility tree, so the default card's
`content: attr(data-label)` leaves a screen reader a column of bare values. A `field` cell
renders a `<dl><dt>label</dt><dd>value</dd></dl>` instead, which is in the tree.

The `dl` is per cell rather than one per card, and that is forced: the switch to cards is a
container query, so **one DOM serves both layouts**, and a `dl` wrapping several `<td>`s is
not valid inside a `<tr>`. A one-pair list is legal and carries the association. Outside the
stacked width the `dt` is hidden and the browser's `dl`/`dd` margins are zeroed, so a table
cell looks untouched.

**The actions footer is visual, not structural.** The row *is* the card, so an actions cell
is necessarily inside it — including inside the row's activation target when `onRowClick` is
set. The `rowActions` kebab carries its own `stopPropagation`, so tapping it does not also
fire `onRowClick`. **A column you mark `actions` does not** — it is an ordinary cell, and a
button inside it fires the row click too unless you stop propagation yourself. That is true
of any cell and always has been; the footer framing does not change it.

An `actions` column and a `rowActions` kebab can both be in the footer. They share one
divider, and a footer with nothing in it is dropped rather than drawn empty.

**A field whose `header` is not a string needs `column.label`.** The label comes from
`columnLabel()`, which falls back to `header` only when it is a string — so an icon-only or
JSX header with no `label` renders the value with no label at all, sitting among labelled
ones. Outside production builds the table warns about it in the console, once per change
of the offending columns. The default card has the same gap, silently, through an empty
`attr()`.

**Declare the title first and the actions last.** `title` and `actions` are placed with CSS
`order`, which moves them visually but not in DOM or focus order — declaring them out of
order puts reading and tab order at odds with the layout (WCAG 1.3.2, 2.4.3).

Theming: `--uxm-data-table-stacked-title-{font-size,font-weight,color}`,
`--uxm-data-table-stacked-label-{font-size,font-weight,color}`, `--uxm-data-table-stacked-card-padding`,
`--uxm-data-table-stacked-gap`, `--uxm-data-table-stacked-footer-gap`.

The field labels' case and tracking are `--uxm-data-table-stacked-label-transform` (default
`uppercase`) and `--uxm-data-table-stacked-label-letter-spacing` (default `0.04em`); `none` /
`normal` gives sentence-case labels. They, and the `-label-{font-size,font-weight,color}` knobs,
reach both card shapes: a role card's field label and the `data-label` above each cell of a
card without roles. On the latter the colour still falls back to `--uxm-data-table-header-text`.

In UXM Studio this is the Data Table's "Card Shape" layout variant. The label knobs are in its
Card Labels section; pick a Stack Into Cards width the canvas is under to see them.

### Sticky header

`stickyHeader` keeps the column headers in view on a long table:

```tsx
<DataTable columns={columns} rows={rows} rowKey={(r) => r.id} stickyHeader />
```

- **Without `scrollable`**, the header row sticks to the page (the nearest scrolling ancestor).
  `--uxm-data-table-sticky-top` (default `0px`) sets how far below that box's top it stops, so it
  can sit under the app's own sticky bars.
- **With `scrollable`** (or any `sticky` column), the scroller is a scroll box on both axes, so
  a page-level header can't stick through it. The scroller is capped at
  `--uxm-data-table-max-height` (default `70vh`) instead, and the header sticks to its top; the
  sticky-top offset doesn't apply there. Horizontal scrolling and pinned columns work as before,
  and a pinned column's header cell sticks on both axes.
- The root clips its corners with `overflow: clip` rather than `hidden`, so it isn't the box the
  header sticks to, and the table uses separated borders (as a scrollable table already does) so
  the stuck header keeps its bottom rule. Both look the same as before.
- The header cells are opaque (`--uxm-data-table-header-bg`), so rows pass beneath them.
- A stacked card has no header row, so nothing sticks there, and the scroller's height cap is
  lifted.

In UXM Studio, the Data Table's Sticky Header variant turns it on; the preview always scrolls, so
a short Max Height shows the header sticking.

### Expanded rows

`renderExpanded` shows details under a row, across the whole table: a line's chosen options, a
record's notes.

```tsx
<DataTable
  columns={columns}
  rows={lines}
  rowKey={(l) => l.id}
  renderExpanded={(l) => (l.options.length ? <OptionSummary options={l.options} /> : null)}
  expandLabel={(l) => `Options of ${l.name}`}
/>
```

- **Which rows:** return `null` for a row with no details. It gets no toggle.
- **State:** the table keeps it, starting from `defaultExpandedRowKeys`. To hold it yourself, pass
  `expandedRowKeys` and `onExpandedChange`; both use `rowKey`'s values.
- **Toggle:** a column of its own, at the start by default. `expandToggle="end"` puts it after
  your columns; `expandToggle={false}` leaves it out, for details that are always open
  (`expandedRowKeys={lines.map((l) => l.id)}`) or opened by a control of your own.
- **Layout:** opening a row never changes the columns' widths. In a table that scrolls sideways
  the details keep to the part in view. A leading toggle is pinned along with a pinned first
  column; otherwise it scrolls with the rest.
- **Not a record:** the details take no hover, no `onRowClick` and none of `rowProps`. The active
  row's rail runs on past them, and a striped `TableCard` counts records only.
- **In a stacked card** the toggle is the card's last line, labelled with `expandColumnLabel`, and
  the details sit under it in the same card.
- **Cost:** while the toggle shows, `renderExpanded` runs for every row on every render, since a
  closed row has to know whether it can open.

### Scroll reset

A scrolled table that swaps its rows for a filter or a sort leaves the reader mid-table on
records they have not seen, usually with the identity column's neighbours off-screen. The
scroller is the same element across a rows change, so nothing resets it — measured on 4.81.0:
scrolled to 200px of 467, sorted, still at 200.

`scrollResetKey` fixes that. Derive it from whatever caused the swap:

```tsx
<DataTable
  columns={columns}
  rows={rows}
  rowKey={(r) => r.id}
  scrollResetKey={`${query}|${sort.key}|${sort.direction}`}
  scrollable
/>
```

**Why a key and not a watch on `rows`.** Only the caller knows whether new rows *replace* the
old ones or *continue* them. "Load more" appends and must keep the reader's position; a filter
replaces and must not. A key the caller controls says which happened; `rows` changing identity
cannot.

The reset is **forced** instant — the reader is being shown a different set of rows, and
animating several hundred pixels of travel to get there is slower and more disorienting than
arriving, which is also what leaves `prefers-reduced-motion` nothing to reduce. Forced, because
setting `scrollLeft` honours the element's computed `scroll-behavior`: a consumer with
`scroll-behavior: smooth` on this scroller would otherwise get the reset animated (measured in
Chrome). The table pins `auto` for the write and restores whatever was there.

It goes to the **start** edge — left in LTR, right in RTL — in browsers that follow the current
CSSOM View spec (Chrome 85+, Safari 14+, Firefox), which report `scrollLeft` as 0 at the start
and negative towards the end. Older WebKit used positive values with the start at
`scrollWidth - clientWidth`, where this would land at the *end*. There is deliberately no legacy
branch. (The edge shadows measure correctly under both models, via `Math.abs`; only this write
depends on the modern one.)

Nothing happens on the first render, and nothing happens at all on a table that does not
scroll. **Unsetting the key does not reset** either: `undefined` means "no key", and the
recorded key is left alone — `'a'` → `undefined` → `'a'` stays put.

### Scroll arrows

By default the arrows appear whenever there is anything to scroll, dim at an end, show on touch,
and sit 4px inside the table's edges. That last part puts them **on top of the pinned columns**
rather than at the edges of the area that actually scrolls. Measured in the portal: a 32px arrow
sitting entirely inside a 180px pinned Name column, and the end arrow inside a 56px actions
column, clipping one row's kebab by 24×12px.

```tsx
<DataTable columns={columns} rows={rows} rowKey={(r) => r.id} scrollArrows="hover" scrollable />
```

| value | arrows | at an end | touch | placement |
|---|---|---|---|---|
| *absent* | always | dimmed | shown | 4px from the edge |
| `'always'` | always | dimmed | shown | past the pinned columns |
| `'hover'` | while hovered or focused | **hidden** | **not rendered** | past the pinned columns |
| `'none'` | never rendered | – | – | – |

**The placement rides on the prop.** Insetting moves the arrows in every table that pins, so it
is not a default change — a table that passes nothing is untouched to the pixel. It becomes the
default in the next major.

**The pin widths are measured, not declared.** `column.width` may be a percentage, absent, or
`1%` for the actions column, so the component measures the sticky header cells with a
`ResizeObserver` and publishes the result for the stylesheet to add to its own inset. Nothing is
measured and no inline style is written for a table that does not opt in.

**`'hover'` hides with `visibility`, not just opacity** — an invisible control that is still
focusable is a worse problem than the clutter this removes. An arrow that holds focus is the one
exception: it stays visible and inert when it reaches an end, because hiding the button a
keyboard user is sitting on drops focus to `<body>` (WCAG 2.4.3).

The arrows sit before the scroller in the DOM, so in this mode a forward Tab reaches the
scroller rather than an arrow; the arrows are reachable by Shift+Tab once the table holds focus.
Nothing is lost either way — the focused scroller scrolls with the arrow keys.

The reveal fades over `--uxm-data-table-scroll-arrow-transition` (120ms), dropped under
`prefers-reduced-motion`.

Knobs: `--uxm-data-table-scroll-arrow-inset` (4px) and
`--uxm-data-table-scroll-arrow-transition` (120ms), alongside the existing `-bg` and `-shadow`.

In UXM Studio this is the Data Table's "Scroll Arrows" layout variant.

## Props

### `DataTableProps<T>`

Extends `Omit<HTMLAttributes<HTMLDivElement>, 'children'>` — any standard div attribute (id, style, data-*, aria-*) is forwarded to the root wrapper. `children` is not accepted; row content comes exclusively from `rows` + `columns`.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `columns` | `DataTableColumn<T>[]` | – | **Required.** Column descriptors; render order matches array order. |
| `rows` | `T[]` | – | **Required.** Row dataset; rendered in order, one `<tr>` per item. |
| `rowKey` | `(row: T) => string` | – | **Required.** Stable key extractor for React's reconciliation; pick a value that doesn't change between renders. |
| `density` | `'compact' \| 'default' \| 'relaxed'` | `'default'` | Vertical cell padding modifier. See [States](#states--variants). |
| `stackAt` | `320 \| 480 \| 640 \| 768 \| 960 \| false` | `480` | Container width at or below which rows reflow into stacked cards; `false` never stacks. See [Stacking threshold](#stacking-threshold). |
| `framed` | `boolean` | `true` | Draw the table's own 1px border and rounded corners. `false` drops both (`uxm-data-table--frameless`) for a table that is the body of a surface with its own frame, such as `TableCard`; dividers and the header strip stay. |
| `scrollResetKey` | `string` | – | Returns the horizontal scroller to its start edge whenever this changes. Opt-in; without it the position is kept. See [Scroll reset](#scroll-reset). |
| `scrollArrows` | `'always' \| 'hover' \| 'none'` | – | When the scroll arrows show, and where they sit. Opt-in; absent keeps today's behaviour. See [Scroll arrows](#scroll-arrows). |
| `onRowClick` | `(row: T) => void` | – | When provided, rows render with a pointer cursor (`uxm-data-table__row--interactive`), forward clicks, and become keyboard-operable: each row takes `tabIndex={0}` and activates on `Enter` / `Space` with a focus ring. **Every row is its own tab stop**, so a long table is a long tab sequence — `rowProps` returning `tabIndex: -1` is the hook for your own roving scheme. A key pressed on a control inside the row stays that control's. Header clicks are not captured. |
| `className` | `string` | – | Merged with the root class via `cn`. |
| _(any native div attribute)_ | – | – | Spread onto the root `<div className="uxm-data-table">`. |
| `actionsColumnLabel` | `string` | `'Actions'` | Accessible name for the visually-empty actions column header, and the label the actions cell shows in stacked mode — translate it once and both follow. |
| `rowActionsLabel` | `string` | `'Row actions'` | Accessible name for each row's ⋮ trigger and menu. Repeats on every row — override where the row has a name. |
| `sort` | `DataTableSort \| null` | – | The current sort (`{ key, direction }`). **Controlled** — the table never sorts `rows` itself and holds no sort state; it renders what you pass and reports intent, which is the only way a server-paged list can work. |
| `onSortChange` | `(next: DataTableSort) => void` | – | Sort as a **callback**: the header renders a `<button>`. Never called with `null` — a sorted column flips rather than cycling back to unsorted. |
| `sortHref` | `(next: DataTableSort) => string` | – | Sort as a **link**: the header renders an `<a href>` instead. Use when sort lives in the URL, so the list is linkable, the back button works and the table can render on the server. Takes precedence over `onSortChange`. |
| `renderSortLink` | `(args) => ReactNode` | – | Render link mode's anchor yourself, for a client-side router — the default `<a href>` means a full document load per sort click in a Next / React Router app. Receives `{ href, sort, className, children, 'aria-label' }`. Requires `sortHref`. |
| `activeRowId` | `string \| null` | – | Marks one row active — the row whose detail is open in a pane beside the table. Compared against `rowKey(row)`. Sets `aria-current="true"` and a `--active` class. Distinct from hover and from `onRowClick`: the row stays active while the pointer is elsewhere. |
| `rowProps` | `(row: T) => HTMLAttributes<HTMLTableRowElement>` | – | Extra attributes merged onto the `<tr>` — an `id` to deep-link to, a data attribute, a row-specific class. `className` merges with the library's, and `onClick` / `onKeyDown` compose with the row's own (yours first; `preventDefault()` cancels the activation); everything else wins over the defaults, including `aria-current` and `tabIndex`. |
| `scrollable` | `boolean` | `false` | Puts the table in its own horizontal scroller instead of letting it push its container wide. Implied by any `sticky` column; set it alone for a wide table that wants the affordances without pinning. |
| `scrollLabel` | `string` | `'Table'` | Accessible name for the scroll region and its arrows. Give it the table's subject when a page has more than one, or every region announces the same. |
| `scrollArrowLabel` | `(direction, tableLabel) => string` | `Scroll {label} back` / `… forward` | Names the two arrows. A callback, not a prefix, so a translation can place the table's name where its grammar needs it. Not "left"/"right" by default — those are physical, and in RTL the start arrow sits on the right. |
| `tableLabelledBy` | `string` | – | Id of the element that names the `<table>` (`aria-labelledby`), usually the heading above it. Without it the table is announced unnamed. `TableCard` sets it to its title. |
| `stickyActions` | `boolean` | `false` | Pins the generated `rowActions` column to the trailing edge. It needs its own prop because that column has no `column` object to carry `sticky`. Mutually exclusive with a data column that sets `sticky: 'end'`. |
| `stickyHeader` | `boolean` | `false` | Keeps the column-header row in view while the rows scroll past. See [Sticky header](#sticky-header). |
| `renderExpanded` | `(row: T) => ReactNode` | – | Details shown under a row, across the whole table. Return `null` for a row with none. See [Expanded rows](#expanded-rows). |
| `expandedRowKeys` | `string[]` | – | The open rows, by `rowKey`. Controlled; pair with `onExpandedChange`. |
| `defaultExpandedRowKeys` | `string[]` | `[]` | The rows open at first, when the table keeps the state itself. |
| `onExpandedChange` | `(keys: string[]) => void` | – | Fires with the new list of open keys when a toggle is pressed. |
| `expandToggle` | `'start' \| 'end' \| false` | `'start'` | Where the toggle column sits, or `false` for none. |
| `expandLabel` | `(row: T) => string` | `expandColumnLabel` | Accessible name of each row's toggle. Name the row where it has a name. |
| `expandColumnLabel` | `string` | `'Details'` | The toggle column's header, read out but not shown, and the label beside the toggle in a stacked card. Translate it here. |

### `DataTableColumn<T>`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `key` | `string` | yes | Used for the `<th>`/`<td>` React key and as the default cell value lookup (`row[key]`). |
| `header` | `ReactNode` | yes | Rendered into the `<th>` cell. Accepts text, icons, or composite nodes. |
| `render` | `(row: T) => ReactNode` | no | Custom cell renderer. When absent, the table falls back to `(row as Record<string, ReactNode>)[key]`. |
| `maxWidth` | `number` | no | Caps the column's content, in px. A plain cell holds its value on one line with an ellipsis and the whole value in a tooltip that opens only when it's cut; an editable cell takes the cap as its max width. In a stacked card a plain cell's value wraps to the card instead, since a card is read top to bottom and a phone has no hover for the tooltip. |
| `clampLines` | `number` | no | Holds a plain cell's value to that many lines, then an ellipsis, in the grid and in a stacked card alike, with the whole value in a tooltip that opens only when the clamp cuts it. Pair with `maxWidth` to cap the column's width too. Editable cells ignore it (use `EditableCell`'s `type="textarea"` `lines`). |
| `stackedRole` | `'title' \| 'field' \| 'actions' \| 'hidden'` | no | What the column becomes in a stacked card. Naming it on any column switches the table to the card layout; unnamed columns then render as fields. See [Card shape](#card-shape). |
| `align` | `'left' \| 'right' \| 'center'` | no | Applies `uxm-data-table__{th,td}--{align}` modifier classes; left is the implicit default. A right-aligned column's digits are tabular (one width), so amounts line up. |
| `numeric` | `boolean` | no | The column holds figures (an amount, a quantity, a record number). Right-aligned unless `align` says otherwise, tabular digits, and the theme's numeric typeface when one is set. A right-aligned column without it keeps the table's face, since it may hold buttons. |
| `sortKey` | `string` | no | Makes the column sortable and is the value reported back in `DataTableSort.key`. Separate from `key` on purpose — the column you show and the field you sort by are often different (a "Customer" column sorted by `customer.lastName`). A column without it renders its header exactly as before: no control, no `aria-sort`. |
| `firstSortDirection` | `'asc' \| 'desc'` | no | Which way the **first** click sorts. Defaults to `'asc'`. Set `'desc'` on dates and amounts — ascending-first opens a date column on the oldest row, which is almost never wanted. |
| `sortLabel` | `string` | no | Accessible name for the sort control. Normally unnecessary (the header text names it), but **required when `header` is not plain text** — an icon-only header otherwise produces a control with no accessible name. |
| `width` | `number \| string` | no | Column width — a share (`'34%'`) or pixels (`120` / `'120px'`). **Setting it on any column switches the table to `table-layout: fixed`**, which is what makes a declared width hold; columns without one split the remainder. A table where nobody declares a width keeps auto layout, exactly as before. Replaces reaching into `.uxm-data-table__th:nth-child(n)` from a consumer stylesheet. |
| `className` | `string` | no | Applied to **both** the `<th>` and every `<td>` in the column — added to the library classes, not replacing them. A column is a vertical thing; styling one from outside otherwise takes two `nth-child` selectors that renumber the moment a column is inserted. |
| `label` | `string` | no | The column's name as plain text, for places a `ReactNode` header cannot go: the `data-label` stacked mode shows on each cell, and the sort control's accessible name. Defaults to `header` when it's a string — so it only ever fills a gap. A JSX header previously rendered cells with **no** stacked-mode label at all. |
| `editorOptions` | `EditableCellOption[] \| ((row: T) => EditableCellOption[])` | no | Choices for an editable `select` / `multiselect` column. A function is called per row — see [Per-row editor options](#per-row-editor-options) for the call-frequency caveat. |
| `sticky` | `'start' \| 'end'` | no | Pins the column to the leading or trailing edge while the table scrolls. Turns the scroller on by itself. **One column per side** — offsetting a second requires measuring the first, and a wrong offset overlaps columns rather than degrading. Give it a `width`. No effect in stacked mode. |

### `DataTableDensity`

```ts
type DataTableDensity = 'compact' | 'default' | 'relaxed';
```

The `density` prop is exported as a discriminated string union so consumers can build density-toggle controls without re-declaring the literals.

## CSS variables

DataTable reads a small set of `--uxm-data-table-*` custom properties on the root for per-instance fine-tuning. Each colour variable falls back to a MODO-configurable design token (see [Design tokens](#design-tokens-modo-configurable) below); set them inline or globally on a higher scope (e.g. `:root` or a theme wrapper).

| Variable | Fallback token | Default | Affects |
|----------|----------------|---------|---------|
| `--uxm-data-table-border-color` | `--color-border` | – | Root border, `<th>` / `<td>` bottom rule. |
| `--uxm-data-table-font-size` | – | `13px` | Base table font size (cells, header). |
| `--uxm-data-table-header-bg` | `--color-surface-alt` | – | `<thead>` row background. |
| `--uxm-data-table-header-text` | `--color-text-muted` | – | `<th>` text colour. |
| `--uxm-data-table-sort-color` | `--uxm-data-table-header-text` → `--color-text-muted` | – | Sortable header control, at rest. |
| `--uxm-data-table-sort-hover-color` | `--color-text` | – | Sortable header on hover. |
| `--uxm-data-table-sort-active-color` | `--color-text` | – | The header of the column currently sorted — so the sorted column reads stronger than its neighbours without relying on colour alone (the glyph says which way). |
| `--uxm-data-table-sort-focus-color` | `--color-accent-bold` | – | Focus ring on the sortable header control. |
| `--uxm-data-table-sort-icon-color` | `currentColor` | – | The sort glyph, if you want it to diverge from the label. |
| `--uxm-data-table-row-active-bg` | `--color-accent-subtle` | – | Fill of the active row. |
| `--uxm-data-table-row-active-rail` | `--color-accent-bold` | – | The 3px rail on the active row's first cell. Drawn with `box-shadow`, so it costs no layout and can't nudge a measured column width under fixed layout. |
| `--uxm-data-table-row-active-hover-bg` | `--color-accent-subtle` | – | Active row while hovered — set it if you want hover to read differently there. |
| `--uxm-data-table-scroll-shadow` | `--shadow-ink` at 18 % | `6px 0 6px rgb(0 0 0 / 18%)` | Shadow cast by a `sticky: 'start'` column once scrolled. A full `box-shadow` value, not a colour — CSS-only, deliberately not a studio knob. |
| `--uxm-data-table-scroll-shadow-end` | `--shadow-ink` at 18 % | `-6px 0 6px rgb(0 0 0 / 18%)` | The same for a `sticky: 'end'` column. Unset, both seams (and the edge fade a table with no pinned column draws) are mixed from the `--shadow-ink` token, so a theme with no shadows removes them. |
| `--uxm-data-table-scroll-arrow-bg` | `--color-card` | – | Fill of the scroll arrow buttons. |
| `--uxm-data-table-scroll-arrow-shadow` | `--shadow-sm` | – | Lift under the arrows, so they read above the rows. |
| `--uxm-data-table-scroll-focus-color` | `--color-accent-bold` | – | Focus ring on the scroll region. Inset, because the root clips. |
| `--uxm-data-table-row-bg` | `--color-card` | – | `<tr>` background. |
| `--uxm-data-table-row-focus-color` | `--color-accent-bold` | – | Focus ring on a keyboard-focused clickable row (2px, inset). Re-drawn on sticky cells, which would otherwise paint over it. |
| `--uxm-data-table-row-hover-bg` | `--color-surface-alt` | – | Row hover fill. Defaults to the same token as the header band — see [Hover and the header band](#hover-and-the-header-band). |
| `--uxm-data-table-cell-padding-x` | – | `12px` | Horizontal cell padding (default density). |
| `--uxm-data-table-numeric-font` | `--type-numeric-font` | `inherit` | Typeface of `numeric` columns. The stacked card's column labels keep the table's face. |
| `--uxm-data-table-cell-padding-y` | – | `10px` (th) / `12px` (td) | Vertical cell padding (default density). |
| `--uxm-data-table-row-height` | – | unset (`auto`) | Body cells' height, for fixed rows (Carbon's 48 / 40 / 32px with `--uxm-data-table-cell-padding-y: 0`). A cell treats it as a minimum and centres its content, so a taller cell still grows. Unset, the rows are sized by padding and density. Header cells keep their padding-based height. Not applied to stacked cards. It inherits, so a `DataTable` nested in a cell takes it too unless reset there. In Studio, Row Height 0 means unset. |
| `--uxm-data-table-expanded-background` | `--uxm-data-table-row-bg` → `--color-card` | – | Fill of the details under an open row. |
| `--uxm-data-table-expanded-border-color` | – | `transparent` | The line between a row and its details. |
| `--uxm-data-table-expanded-padding` | – | `12px`, the sides as the cells' | Padding around the details, on top of the indent that lines them up under a leading toggle. |

> **Density override:** the `--compact` and `--relaxed` density modifiers override `padding` directly with fixed values (`6px 12px` and `16px 12px` respectively); the `--uxm-data-table-cell-padding-*` vars only take effect in the `default` density.

> **The root re-asserts two [`EditableCell`](../editable-cell/README.md) composition knobs** — `--uxm-editable-cell-editing-track-floor: max-content` and `--uxm-editable-cell-outdent: 0`. Both are inherited custom properties that a host may set on a wrapper to lay out a *single* cell ([`FormField`](../form-field/README.md) does), and a table dropped inside such a wrapper would inherit them and lose what its own cells depend on: the `max-content` floor is what stops an auto-sized column jumping when editing starts, and the outdent would pull the leading column's text off the header grid. These are the defaults everywhere else, so the reset is a no-op outside that composition. Setting either on a `DataTable` instance still works — the reset is on the root, so an inline style or a more specific rule wins.

### Hover and the header band

`--uxm-data-table-row-hover-bg` and `--uxm-data-table-header-bg` both default to
`--color-surface-alt`, so a hovered row paints the same colour as the header band.

```css
/* A hover distinct from the header, and a smaller step from the card-white row. */
.my-table { --uxm-data-table-row-hover-bg: var(--color-surface); }
```

Light: rows are `--color-card` `#FFFFFF`, `--color-surface` is `#F8F7F6`, `--color-surface-alt`
is `#F2F1F0`. Dark: `#1B1A18`, `#232220`, `#2A2927`.

Either value clears AA for `--color-text` and `--color-text-muted` in both themes — measured,
worst case `4.76:1` (muted on `--color-surface-alt`, light). `--color-text-subtle` is 3.25–3.66:1
on all three surfaces and is below AA as body text whichever hover you pick, so don't use it for
cell content. The hover choice is about distinguishing hover from the table's own chrome, not
about contrast.

**The default is deliberately left alone.** Changing it is a visible change for every existing
table, so not something a patch should do silently; which release it belongs in is a
maintainer call. The knob is how you take the new look today.

## Design tokens (MODO-configurable)

When the component-scoped variables above are not overridden, DataTable resolves colour through the global design-token layer exported by `@viax.io/uxm/tokens`. These tokens are the customization surface exposed to MODO's brand-settings editor: changes saved there flow into `:root` as `--color-*` declarations and re-tint every table instantly.

| Token | Group / name | Used for |
|-------|--------------|----------|
| `--color-border` | Borders / Border | Root border, cell bottom rule. |
| `--color-surface-alt` | Surfaces / Surface Alt | Header background, row hover background. |
| `--color-text-muted` | Text / Text Muted | Header text. |
| `--color-card` | Surfaces / Card | Row background. |
| `--color-text` | Text / Text | Cell text. |

The token group / name pairs map 1-to-1 to entries in `themeTokens` (`src/tokens/index.ts`) — that array is the canonical source for MODO's editor UI.

## States & variants

| State / variant | Trigger | Visual |
|-----------------|---------|--------|
| Density: `compact` | `density="compact"` | Cell padding clamped to `6px 12px`. |
| Density: `default` | `density="default"` (or omitted) | Cell padding from `--uxm-data-table-cell-padding-*` vars (`10–12px`). |
| Density: `relaxed` | `density="relaxed"` | Cell padding clamped to `16px 12px`. |
| Row hover | `:hover` on `<tr>`, or the `uxm-data-table__row--state-hover` class | Background shifts to `--uxm-data-table-row-hover-bg` with a 0.1s transition (`--uxm-data-table-row-active-hover-bg` on the active row). |
| Row interactive | `onRowClick` provided | Adds `uxm-data-table__row--interactive` → pointer cursor; `tabIndex={0}`; click, `Enter` and `Space` all fire the handler. |
| Row focused | `:focus-visible` on an interactive `<tr>`, or the `uxm-data-table__row--state-focus` class | 2px ring from `--uxm-data-table-row-focus-color`, continued across any pinned cells so it is not broken by their `z-index`. |
| Cell alignment | `column.align` | `--right` / `--center` modifier on `<th>` and `<td>`. Left is the implicit default. |
| Row expanded | `renderExpanded` returns something and the row's key is open | `uxm-data-table__row--expanded` on the row, then a `<tr class="uxm-data-table__expanded">` with one cell across the table. The chevron turns over. |
| Last row | Structural | Trailing `<td>`s drop their bottom border so the root border isn't doubled. |

The two `--state-*` classes force a row's hover or focus look with no pointer or keyboard
involved, for a still sample (a theme review, a design-system import). They share every rule
with the real pseudo-classes, pinned cells and stacked cards included, at the same specificity.
Add one through `rowProps`, whose `className` merges with the library's:

```tsx
<DataTable
  columns={columns}
  rows={rows}
  rowKey={(r) => r.id}
  rowProps={(r) => (r.id === sampleId ? { className: 'uxm-data-table__row--state-hover' } : {})}
/>
```

## Accessibility

- Renders a semantic `<table>` with `<thead>` / `<tbody>` — screen readers announce row/column counts and navigation via standard table-traversal shortcuts.
- **Row clicks are keyboard-operable.** With `onRowClick`, each `<tr>` takes `tabIndex={0}` and
  activates on `Enter` or `Space`, with a focus ring from `--uxm-data-table-row-focus-color`. A
  table without `onRowClick` is unchanged and stays out of the tab order.
  - The key must land on the **row itself**. `Enter` on a cell's button, link or editable cell is
    that control's and does not also open the row.
  - `Space` is `preventDefault`ed, or it would scroll the region as well as activate.
  - `rowProps` composes: your `onKeyDown` runs first, and `preventDefault()` in it suppresses the
    row activation — the same contract `onClick` has. Your `tabIndex` overrides the default, so
    you can run a roving-tabindex scheme of your own.
  - Each row is its own tab stop. On a long table that is a lot of stops; a roving scheme (one
    stop, arrow keys between rows) is the APG grid answer and is not built in yet.
- Column headers (`<th>`) have no `scope` attribute.
- **The active row** carries `aria-current="true"`, and is cued by an accent rail as well as a tint: at AA the difference between two adjacent row fills is necessarily subtle, and colour alone is not an acceptable sole cue (1.4.1).
- **An expandable row's toggle** is a button with `aria-expanded`, and `aria-controls` while the details are open. A screen reader meets the details as the next row's single cell. Every toggle is named "Details" unless `expandLabel` names its row.
- **Sorting** follows the APG sortable-table pattern. A column with `sortKey` renders a `<button>` (or an `<a>` with `sortHref`) inside its `<th>`, and the `<th>` carries `aria-sort`: `ascending` / `descending` on the sorted column, and `none` on every other sortable column. (`none` is ARIA's default, so screen readers announce nothing for it — emitting it explicitly is valid and harmless, and makes the sortable set visible in the DOM. The APG example sets the attribute only on the sorted header.) Non-sortable columns carry no `aria-sort` at all.
  - The control's accessible name is just the column header text. State lives in `aria-sort`, so the control does not also narrate it — and `header` is a `ReactNode`, so there is no string to build "sort by X descending" from.
  - The glyph is the `sort-none` / `sort-asc` / `sort-desc` family, whose three members share one ink box, so the header keeps its weight as the column toggles.
  - The control stretches to the cell's width, so the whole header row is clickable. On **target size** it meets WCAG 2.2 2.5.8 through the *spacing* exception (nothing else sits within 24px), not by being 24px itself — its own box is the line box, ~16–18px at the 12px header type and tighter at `compact` density.
  - **Sorting disappears in stacked mode.** At the stacking threshold (480px by default, or `stackAt`) the `<thead>` is `display: none` (each cell labels itself as a card), which takes the sort controls and `aria-sort` with it. Provide another way to sort at that width — a `Select` above the table — if sorting matters on phones.
  - `sortLabel` sets the control's `aria-label`. Needed whenever `header` is not plain text: an icon-only header otherwise leaves the button or link with **no accessible name at all**, which axe reports as `button-name` / `link-name`.
  - In link mode the anchor carries no `aria-current` or disabled cue; state is on the `<th>` via `aria-sort`, which is where assistive tech looks for it.
- Density modifiers preserve a minimum touch target of `~32px` in `compact`; verify against your specific row content if you add custom row controls.
- In stacked mode (at or below a 480px container by default, or `stackAt`) the table, its `tbody`, the rows and the cells all become blocks so each row fills the container as a card. The `tbody` is part of that list on purpose: it carries no class, and left as a `table-row-group` inside a block table it gets wrapped in an anonymous `table` box that shrinks to min-content — which made rows render at a fraction of their container (measured: 318px table, 81px row). If you ever restyle this block, keep the `tbody` in it.
- **What stacked mode keeps and loses for assistive tech.** The markup stays a `<table>`, and current engines keep its table semantics under `display: block` — Chromium, Gecko, and WebKit from Safari 17. Safari 16 and older drop them, so there the cards read as plain text.
  - Every engine loses the header row: `display: none` on the `<thead>` takes the `<th>`s out of the accessibility tree, so table navigation announces a cell without its column name (and sorting goes with it, see above).
  - The label each card shows comes from `::before { content: attr(data-label) }`. Screen readers generally read that generated text as part of the cell's content, not as a header relationship — so keep `header` / `label` short, because a listener hears it before every value.
  - If a stacked table must still read as a table, with headers announced per cell, test it with the screen readers you support. Explicit ARIA table roles (`table`, `row`, `cell`, `columnheader`) are the known workaround; they are not built in.
- The root container is a `<div>` with `overflow: hidden` and a rounded border. For tables wider than the viewport, use `scrollable` (or any `sticky` column, which implies it) rather than wrapping the component yourself — it brings the named, conditionally-focusable scroll region, the edge shadows and the arrows, and it is the path the stacked-mode resets know about.
