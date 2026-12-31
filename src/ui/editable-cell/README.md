# EditableCell

An inline-editable cell: renders as plain text until clicked, then swaps in the matching editor in place. Six editor types (`text` / `number` / `date` / `select` / `multiselect` / `textarea`), two size presets (`small` / `medium`), async commit with inline warning/error surfacing. Designed primarily for `DataTable` columns, but works anywhere an edit-in-place semantic fits (PageHeader rename, StatCard label, detail side panels).

Three modes:

- **Display** (default) — the formatted value as a button-styled text run; hover reveals the affordance glyph (pencil for text/number/date, chevron for the pickers). Click / Enter / Space enters edit mode.
- **Editing** — a focused, select-all'd input replaces the display (date pairs it with a `Calendar` popover; the pickers open a `Listbox`/`MultiListbox` panel instead of a text input, and while the panel is open the trigger takes the same editing chrome — card surface, accent border, focus halo — so "being edited" reads identically across all five types). Enter commits, Esc cancels, blur commits. An Esc that cancels an edit stops there: it doesn't also dismiss the pane or dialog the cell sits in. Back in display mode, Esc reaches it as usual.
- **Submitting** — the input is disabled while an async `onCommit` is pending.

Problems never change the row's height: they ride in a `Popover`-anchored compact `Banner` under the cell — **warning** (yellow) for recoverable input problems (`validate` failures, `required` violations, unparseable drafts), **error** (red) for a rejected `onCommit`. Either way the cell stays in edit mode for correction / retry.

## Internals (for maintainers)

The folder is split by responsibility — all of it is private to the barrel, which exports only `EditableCell` and the public types:

| File | Owns |
|---|---|
| `editable-cell.tsx` | Applies the prop defaults once, runs the hook, picks the view by `type`. |
| `use-editable-cell.ts` | Every hook: state, effects, the commit paths (`commitValue` / `commitDate` / `handleCommit`), cancel/clear/keyboard handlers and the derived display values. Hook order is fixed here regardless of the view. |
| `editable-cell-text.tsx` | `text` / `number` — display button ↔ editing input. |
| `editable-cell-textarea.tsx` | `textarea` — wrapper holding the edit button and the Show more toggle as siblings ↔ `Textarea` over an auto-sizing ghost. Reuses the clamp / measure / toggle from `../expandable-text/` (`use-expandable-text.ts`, `expandable-text-toggle.tsx`). |
| `editable-cell-date.tsx` | `date` — display button ↔ masked input + calendar popover. |
| `editable-cell-select.tsx` | `select` / `multiselect` — Listbox-driven trigger. |
| `editable-cell.types.ts`, `editable-cell-utils.ts` | Public prop types; pure ISO/mask helpers. |

The four views are hook-free and read one `{ props, cell }` pair, so a behaviour change goes in the hook and a markup change in exactly one view. `tests/editable-cell.test.tsx` is the behavioural baseline for the split.

## Usage

```tsx
import { EditableCell } from '@viax.io/uxm';

// Text — rename-in-place
<EditableCell value={name} onCommit={(next) => rename(String(next))} required />

// Number — commits a Number; an emptied draft commits '' (the uniform "cleared" value)
<EditableCell type="number" value={amount} onCommit={saveAmount}
  format={(v) => `$${Number(v).toLocaleString()}`} placeholder="Add amount" />

// Date — masked input + Calendar; commits an ISO `YYYY-MM-DD` string
<EditableCell type="date" dateFormat="dmy" value={closeDate} onCommit={saveDate} />

// Select / multiselect — pick-only editors driven by `options`
<EditableCell type="select" value={status} options={STATUS_OPTIONS} onCommit={saveStatus}
  format={(v) => <Tag type={toTagType(v)} size="small">{String(v)}</Tag>} />
<EditableCell type="multiselect" value={regions} options={REGION_OPTIONS} onCommit={saveRegions} />

// Textarea — a paragraph in a form or side-pane row: wrapped, clamped to `lines`
// behind Show more, edited in a Textarea (Cmd/Ctrl+Enter commits)
<EditableCell type="textarea" size="medium" value={description} lines={3}
  placeholder="Add a description" onCommit={saveDescription}
  moreLabel={t('showMore')} lessLabel={t('showLess')} />

// Side panel / detail view — step up to the input-family scale
<EditableCell size="medium" value={title} onCommit={saveTitle} />
```

Inside a `DataTable`, don't compose this by hand — mark the column `editable` and use the `editor*` column options (`editor`, `editorOptions`, `editorClearable`, `editorRequired`, `dateFormat`, `formatValue`, `validate`, `isEditable`); the table wires them through to `EditableCell`.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `value` | `string \| number \| string[]` | – | **Required.** Current committed value (`string[]` for multiselect). The atom keeps its own draft while editing. |
| `onCommit` | `(next) => void \| Promise<void>` | – | **Required.** Fires on commit. Resolve → exit edit mode; reject → red error Banner, cell stays editing for retry. |
| `type` | `'text' \| 'number' \| 'date' \| 'select' \| 'multiselect' \| 'textarea'` | `'text'` | Editor type. `number` commits a `Number` (emptied → `''`); `date` commits ISO regardless of `dateFormat`; pickers commit an option `value` / `string[]`; `textarea` is the multi-line text editor — see [Textarea](#textarea). |
| `lines` | `number` | `4` | `textarea` only — lines the display shows before it clamps behind Show more. The editor is unaffected. |
| `size` | `'small' \| 'medium'` | `'small'` | Preset density. `small` = the dense DataTable scale (font inherits via `1em` until pinned, width capped at 320px); `medium` = the input-family scale (12/10px padding, the same as `TextInput`, 14px font, **no width cap** — fills its container) for standalone use in side panels / detail views. There is **no height knob** — height always derives from font-size + padding (a `1lh` floor keeps empty cells one line tall and clickable). |
| `dateFormat` | `'mdy' \| 'dmy' \| 'ymd'` | `'ymd'` | Date cells only — drives the rendered value, the empty-cell hint, the input mask, and parsing. Presentation only; storage stays ISO. |
| `options` | `{ value: string; label: string; disabled?: boolean }[]` | – | Required for `select` / `multiselect`. Display shows the label(s) unless `format` overrides. See [Options](#options) for `disabled`. |
| `searchable` | `boolean \| 'auto'` | `'auto'` | Pickers only — search box in the panel. `'auto'` reveals it past the shared Listbox threshold (6 options), matching the `Select` atom. |
| `clearable` | `boolean` | `true` | Clear affordance (see below). Pass `false` to opt out. |
| `required` | `boolean` | `false` | Empty commit is blocked with a warning, checked BEFORE `validate`. Uniform emptiness rule per type: `[]`, `NaN`, blank string. Never hides the clear affordance — it guards the outcome instead. |
| `requiredMessage` | `string` | per-type | Overrides the default message (`"Required"` / `"Select an option"` / `"Select at least one option"`). |
| `saveErrorMessage` | `string` | `'Failed to save'` | Shown at `error` severity when `onCommit` rejects **without** a message of its own. A rejection carrying an `Error.message` still wins — that text is the server's, not the atom's. |
| `invalidNumberMessage` | `string` | `'Enter a number'` | Shown at `warning` severity when a `type="number"` draft isn't a number. |
| `invalidDateMessage` | `string` | `invalidDateMessage(dateFormat)` | Shown at `warning` severity when a `type="date"` draft doesn't parse. The default names the expected mask (`` `Enter a valid date (YYYY-MM-DD)` ``) — a translation should keep the mask in it. |
| `invalidValueMessage` | `string` | `'Enter a valid value'` | Sample warning text for `forceMode="warning"`. Preview-only; production consumers never see it. |
| `validate` | `(next) => string \| null \| undefined` | – | Sync validation; a returned message blocks commit as a yellow warning. |
| `format` | `(value) => ReactNode` | – | Display-mode formatter (e.g. currency, a `Tag`). **Never called for an empty value** — a cleared cell renders its `placeholder` instead. |
| `align` | `'left' \| 'right' \| 'center'` | `'left'` | Applies to display AND edit modes — pass through from a DataTable column's `align`. |
| `placeholder` | `string` | – | Shown when the value is empty (date falls back to the format hint, e.g. `MM/DD/YYYY`). |
| `disabled` | `boolean` | – | Read-only: no edit affordance, clicks do nothing. |
| `className` / `style` / `aria-label` | – | – | Root passthroughs. |
| `forceMode` | `'editing' \| 'warning' \| 'error'` | – | **Preview-only.** Forces the editing branch (plus a sample message — `invalidValueMessage` / `saveErrorMessage` — at the given severity) so the UXM canvas can paint state knobs without stealing focus. Production consumers leave it unset. |
| `clearSelectionLabel` | `string` | `'Clear selection'` | Clear button — select / multiselect editors. |
| `clearDateLabel` | `string` | `'Clear date'` | Clear button — date editor. |
| `clearValueLabel` | `string` | `'Clear value'` | Clear button — text / number editors. |
| `openCalendarLabel` | `string` | `'Open calendar'` | Calendar trigger — date editor. |
| `calendarDialogLabel` | `string` | `'Choose date'` | Calendar popover dialog — date editor. |
| `addDateLabel` | `string` | `'Add date'` | Trigger name when the date editor is empty. |
| `moreLabel` | `string` | `'Show more'` | Toggle label while a `textarea` display is clamped. |
| `lessLabel` | `string` | `'Show less'` | Toggle label while a `textarea` display is expanded. |

Exports: `EditableCell`, `EditableCellProps`, `EditableCellType`, `EditableCellSize`, `EditableCellAlign`, `EditableCellValue`, `EditableCellOption`.

## Clearing

`clearable` (default `true`, the input-family convention) surfaces a per-type clear affordance:

- **text / number / date / textarea** — a ✕ inside the *editing* input (mirrors `TextInput`; date's ✕ sits inboard of the calendar toggle). It empties the **draft** only and keeps focus — nothing commits until Enter/blur, and Esc still restores the committed value. Works on `required` cells too: "wipe it and type the right value".
- **select** — a "Clear" action in the dropdown footer that commits `''` immediately.
- **multiselect** — a "Clear all" footer action that empties the *staged draft* and keeps the panel open ("clear all → pick one" never trips the required rule; the one commit happens on panel close).
- **pickers additionally clear from the field**: a ✕ on the trigger itself, inboard of the chevron, revealed **while the panel is open** and kept out of the tab order; it commits `''` / `[]` directly. The open panel is a picker's editing surface, so its ✕ lives there exactly as the text/number/date ✕ lives inside the editing input — hover keeps surfacing the chevron alone, so a table at rest never offers a one-click destroy.

`required` never hides a clear affordance — it guards the outcome: clearing a required cell surfaces the required warning (the value stays); clearing an optional one empties it back to the `placeholder`. text/number/date cells never show a ✕ in display mode — the pencil owns that gutter, and clearing them is an editing action (enter the cell, then ✕).

## Textarea

`type="textarea"` is the multi-line sibling of `text`, for a description or note in a **form or side-pane row**. It is not meant for a `DataTable` cell: a table row must not grow, so tables keep the single-line types. (`DataTableColumn.editor` is typed `EditableCellType`, so it will accept `'textarea'`, but the column has no `lines` / label options and the row would grow with the text — keep it out of tables.)

**Display.** The value wraps in full — no ellipsis — and clamps to `lines` lines (default `4`). A `Show more` / `Show less` toggle (labels: `moreLabel` / `lessLabel`) appears **only when the clamped text actually overflows**, or while expanded so it can collapse again; short text shows none. The toggle expands in place and does not enter edit mode. There is no `HoverTooltip` here — the toggle is how the rest is read. `placeholder`, `disabled`, `size`, `align` and the `aria-label` default (`"Edit {value}"`) behave as for `text`.

**Markup.** A button cannot nest inside a button, so the root is a wrapper holding two **siblings**: the click-to-edit button (`.uxm-editable-cell__textarea-trigger`) and the toggle (`.uxm-editable-cell__toggle`, the shared `ExpandableText` link). The clamp sits on a span *inside* the button (`.uxm-editable-cell__textarea-text`) because Chrome will not `-webkit-line-clamp` a `<button>`; the toggle's `aria-controls` points at that span. The padding, hover tint, focus halo and pencil that the single-line cell paints on its root are painted on the trigger instead, so hovering the toggle does not tint the text above it.

**Editing.** The library's own `Textarea`, sized to its content between 3 and 10 lines (taller scrolls inside) by an invisible ghost in the same grid cell — pure CSS, no height is written from JS. The caret lands at the **end** of the text rather than select-all: a paragraph is too easy to wipe with one stray keystroke.

| Key | Effect |
|---|---|
| `Enter` | Inserts a newline. **Does not commit.** |
| `Cmd+Enter` / `Ctrl+Enter` | Commits, then returns focus to the cell's edit button. |
| `Escape` | Cancels and restores the committed value, then returns focus to the edit button. Also stops propagating, so cancelling an edit does not dismiss the pane or dialog the cell sits in. |
| blur | Commits, as for every type. Focus stays where the user moved it. |

The cell's `aria-label` names the textarea in edit mode as well as the button in display mode — pass one, or the editor is announced by its placeholder at best.

`validate`, `required`, async `onCommit` and the warning / error banner work exactly as for `text`. The committed value is the draft verbatim — it is **not trimmed**, so trim in `onCommit` if you want that. The textarea is `disabled` while an async commit is pending, which the `Textarea` atom paints with its own disabled look.

The editor is re-chromed from the cell's own knobs (`--uxm-editable-cell-input-*`, `-focus-ring`, `-radius`, `-warning-border`, `-error-border`) by feeding the atom's `--uxm-textarea-*` variables on the element itself, so a saved override of the standalone `Textarea` does not out-rank the cell's colours.

## Options

An option is `{ value, label }`, plus an optional `disabled`.

A **disabled** option renders in the panel and refuses to be picked: greyed out, inert under
the pointer, and inert to Enter — but still reachable with the arrow keys, so a keyboard or
screen-reader user lands on it and hears its label. Reach for it when the option's *absence*
would be confusing — "that field exists, but it can't fill this one". When the option is
simply irrelevant to this cell, leave it out of the list; a long list of unavailable rows is
worse than a short list of usable ones.

The atom renders no reason of its own. If the user needs to know **why** an option is
unavailable, put it in the `label` — `"Account id — already mapped"`. The words are the
app's, and a second line inside the panel would change option rendering for every
`Listbox` consumer, which is a wider change than this is worth.

A disabled option that is **already selected** stays selected: `Listbox` makes the row inert
to the pointer, so it cannot be individually toggled off. In a multiselect the way out is
"Clear all" or the trigger's ✕; in a single select, picking anything else replaces it. So
disabling a value a row might already hold makes that value sticky — if the user needs to
remove it, leave it enabled and say so in the label instead.

### A committed value the list does not contain

The cell keeps it. A value absent from `options` is given a plain stand-in row labelled with
the raw value, so it renders, stays selected, round-trips through the next commit and can
still be removed. Without that, a multiselect filtered its unknown values out of the draft
and the next unrelated toggle committed an array they were never in — silent data loss, and
the likely shape once a `DataTable` column computes options per row.

The stand-in is deliberately *not* disabled, since a disabled row cannot be toggled off.
Prefer not to rely on it: keep the row's own value in its list — **enabled**, with the
reason in its label if the rule would otherwise exclude it — so it shows a real label rather
than an id and stays removable (see the sticky-value note above).

### Reading a disabled option

A disabled row inherits the shared `--uxm-listbox-option-disabled-opacity`, whose default
of `0.4` measures **2.46:1** against a light panel. WCAG 1.4.3 exempts inactive controls
from the contrast minimum, so that is allowed — but it works against the reason for
showing the option at all, and doubly so if the label carries a reason the user is meant to
read. Raise the knob on the cell, or anywhere above it, when readability matters more than
the greyed-out signal:

| `--uxm-listbox-option-disabled-opacity` | light panel | dark panel |
|---|---|---|
| `0.4` (default) | 2.46:1 | 3.60:1 |
| `0.55` | 3.78:1 | 5.62:1 |
| `0.65` | 5.19:1 | 7.35:1 |

Measured as `--color-text` blended at that opacity over `--color-card`, against
`--color-card`. Dark already clears 3:1 at the default, so for an unselected row this is a
light-theme concern: the same opacity over a dark panel lands further from its background
than over a white one.

A disabled row that is also **selected** is a different pair — `--color-accent-bold` on
`--color-accent-subtle`, both faded by the same opacity — and much lower:

| `--uxm-listbox-option-disabled-opacity` | light panel | dark panel |
|---|---|---|
| `0.4` (default) | 1.74:1 | 2.45:1 |
| `0.55` | 2.22:1 | 3.37:1 |
| `0.65` | 2.64:1 | 4.07:1 |

Raising the opacity barely helps it in light. One more reason to keep a value a row may
already hold **enabled** (see above) rather than disabled.

The default is left alone here on purpose: it is shared by every `Listbox` in the library,
and changing it would restyle every disabled option everywhere.

In a `DataTable` column the same options arrive through `editorOptions`, which also accepts
a function of the row — see [Per-row editor options](../data-table/README.md#per-row-editor-options).

## CSS variables

All theming follows the two-layer model: `var(--uxm-editable-cell-*, var(--color-*))`.

### Per size (dimensions)

Each size owns a symmetric knob set; the base rules read private `--_uxm-editable-cell-*` pipe vars that the size modifiers (double-class, specificity `(0,2,0)`) re-point.

In the studio both sizes expose the same control for the same property (Font Size and Max Width are dropdowns for `small` and `medium` alike) — only the default differs, because each has a keyword value no numeric stepper can express: `small`'s font is `inherit` and `medium`'s cap is `none`.

| Variable | Default | Affects |
|----------|---------|---------|
| `--uxm-editable-cell-small-max-width` | `320px` | `small` width cap — a long value truncates instead of pushing its table column. |
| `--uxm-editable-cell-small-padding-x` | `8px` | `small` inline padding (also derives every gutter). |
| `--uxm-editable-cell-small-padding-y` | `4px` | `small` block padding. |
| `--uxm-editable-cell-small-font-size` | `1em` (inherit) | `small` font — inherits the surrounding text until pinned. |
| `--uxm-editable-cell-medium-max-width` | `none` | `medium` width cap — `none` by default, so the cell fills its container like any input-family field. Pin a px value to cap it. |
| `--uxm-editable-cell-medium-padding-x` | `12px` (TextInput's `--uxm-input-text-padding-x`) | `medium` inline padding. |
| `--uxm-editable-cell-medium-padding-y` | `10px` (TextInput's `--uxm-input-text-padding-y`) | `medium` block padding: the input's, so the cell is the size of the input it edits in. |
| `--uxm-editable-cell-medium-font-size` | `14px` | `medium` font (pinned — standalone contexts have no table scale to inherit). |

> The pre-4.2 un-namespaced `--uxm-editable-cell-{min-height,padding-x,padding-y}` vars are gone; there is no min-height at all — height derives from font + padding.

### Shared

| Variable | Fallback token | Default | Affects |
|----------|----------------|---------|---------|
| `--uxm-editable-cell-radius` | – | `4px` | Display cell + editing input radius. |
| `--uxm-editable-cell-color` | `--color-text` | – | The value's text colour. Pinned, not inherited: primary text is `--color-text` system-wide, so inheriting only let a muted column / dimmed row bleed in. |
| `--uxm-editable-cell-hover-bg` | `--color-surface-alt` | – | Display hover tint. |
| `--uxm-editable-cell-hover-border` | – | `transparent` | Display hover border colour. Set it (and `--uxm-editable-cell-hover-bg: transparent`) for an outline instead of a tint. |
| `--uxm-editable-cell-pencil-color` | `--color-text-muted` | – | Hover pencil / calendar glyph. |
| `--uxm-editable-cell-chevron-color` | `--color-text-muted` | – | Picker hover chevron. |
| `--uxm-editable-cell-focus-border` | `--color-accent` | – | Keyboard-focus border (display). |
| `--uxm-editable-cell-focus-ring` | `--color-accent` | – | 2px offset focus ring (display + editing input). |
| `--uxm-editable-cell-placeholder-color` | `--color-text-subtle` | – | Empty-cell placeholder (italic). |
| `--uxm-editable-cell-disabled-opacity` | – | `0.55` | Disabled dimming. |
| `--uxm-editable-cell-outdent` | – | `0` | **Composition knob, not a design knob.** A flag (`1` / `0`), not a length: set it to `1` and the cell pulls itself back by its own `--uxm-editable-cell-text-inset` so its TEXT — not its padded box — lands on the host's content grid, while the hover pill bleeds into the gutter. `FormField` sets it on its control wrapper, so it reaches a cell at **any depth** (a cell wrapped in a row with a translation count aligns like a bare one). The cell does the arithmetic because the inset is declared here and resolves nowhere above. Alignment is handled internally: `align-right` pulls on the trailing side, `align-center` not at all. A cell that is *not* on its column's leading edge opts out with `0`, and see the inheritance note on the row below. |
| `--uxm-editable-cell-editing-track-floor` | – | `max-content` | **Composition knob, not a design knob** (like `--uxm-editable-cell-text-inset`, it isn't in the studio registry). Minimum width of edit mode's internal grid track. The `max-content` default is the width-keeper ghosts' anti-jump behaviour and is right in an **auto-sized** container (a DataTable column). A host that lays the cell out at a **definite** width sets it to `0` so the cell fits instead of asserting its own width — `FormField` does this for its control column.  Both this knob and `--uxm-editable-cell-outdent` are read from **inherited** custom properties, so a host sets them once on a wrapper and they reach a cell at any depth — which also means they reach cells the host never meant to touch. A component that nests its own cells inside such a wrapper (a `DataTable` rendered inside a `FormField` control, say) must reset both on its own root to keep its behaviour; `DataTable` does this. |
| `--uxm-editable-cell-input-bg` | `--color-card` | – | Editing input background. |
| `--uxm-editable-cell-input-color` | `--color-text` | – | Editing input text. |
| `--uxm-editable-cell-input-border` | `--color-border` | – | Editing input idle border (matches TextInput). |
| `--uxm-editable-cell-input-focus-border` | `--color-accent` | – | Editing input focused border. |
| `--uxm-editable-cell-clear-color` | `--color-text-muted` | – | Resting ✕ in the editing gutter (text / number / date). |
| `--uxm-editable-cell-clear-hover-color` | `--color-text` | – | Hovered ✕ glyph. |
| `--uxm-editable-cell-clear-hover-bg` | `--color-surface-alt` | – | Hovered ✕ backplate. |
| `--uxm-editable-cell-date-icon-hover-color` | `--color-text` | – | Hovered calendar toggle (its resting color is `--uxm-editable-cell-pencil-color`). |
| `--uxm-editable-cell-warning-border` | `--color-warning-text` | – | Input border while a warning shows. |
| `--uxm-editable-cell-error-border` | `--color-danger-text` | – | Input border while an error shows. |
| `--uxm-editable-cell-textarea-line-height` | – | `1.5` | `textarea` only — line-height ratio of the display and the editor (the clamp, the one-line floor and the editor bounds all derive from it). |
| `--uxm-editable-cell-textarea-min-lines` | – | `3` | `textarea` only — the editor's minimum height, in lines. |
| `--uxm-editable-cell-textarea-max-lines` | – | `10` | `textarea` only — the editor's maximum height, in lines; taller text scrolls inside. |
| `--uxm-editable-cell-textarea-gap` | – | `2px` | `textarea` only — space between the text and the Show more toggle. |

The toggle itself is the shared `ExpandableText` link, so its colour, size and weight are the `--uxm-expandable-text-toggle-*` knobs (see [ExpandableText](../expandable-text/README.md)).

## States & variants

| State / variant | Trigger | Visual |
|-----------------|---------|--------|
| Display | default | Transparent text run; hover tint + glyph fade-in. |
| Focus | keyboard | Accent border + 2px offset ring — the family focus language. |
| Editing | click / Enter / Space | TextInput-look input, auto-focused + select-all'd. Open pickers paint the same chrome on their trigger (`--open`, same `--uxm-editable-cell-input-*` vars). |
| Submitting | pending `onCommit` | Input disabled until the promise settles. |
| Warning | `validate` / `required` / bad draft | Yellow input border + compact Banner in a popover under the cell. |
| Error | rejected `onCommit` | Red input border + Banner; input refocused for retry. |
| Disabled | `disabled` | Dimmed, no affordance. |
| Size `small` / `medium` | `size` | Dense table scale / input-family scale. |
| Type × Align | `type`, `align` | Editor per type; alignment applies to both modes (right-aligned cells mirror the gutters). |
| Textarea · collapsed / expanded | `type="textarea"` | Wrapped text clamped to `lines`, Show more / Show less link beneath (only when it overflows). |

## Implementation notes

- **Width.** The cell is `width: 100%` + `box-sizing: border-box`, so it fills the column it sits in up to its per-size cap and its own padding/border stay inside that width — a 600px panel with 16px padding yields a 568px cell. Values that don't fit truncate with an ellipsis in display mode (the editing input scrolls internally instead); the ghosts below carry the same cap so editing can't widen the column past it.
- **Width-keeper ghosts.** Entering edit mode must not resize an auto-sized table column. The editing wrapper is an `inline-grid` stacking two invisible "ghost" spans (the display content and the live draft) under the input; the ghosts size the track, the input contributes zero intrinsic width and stretches to it. The ghosts mirror the display box's paddings *including* the gutters — a clearable date cell reserves both slots (calendar + ✕). **The track's floor is a published knob, because `max-content` is only right in an auto-sized container.** A `max-content` floor means "never narrower than the whole draft on one line", so in a container that is merely *narrower* than the draft — any fixed-width panel — the track, and the input stretched to it, overflowed the cell's own box. Capping to the container and preserving a `max-content` contribution are contradictory demands on one track, so the context picks: a host laying the cell out at a definite width sets `--uxm-editable-cell-editing-track-floor: 0` and the cell fills what it's given (`FormField` does this), while a DataTable leaves the default and keeps the anti-jump behaviour. The ghosts render either way. 
- **Gutters are reserved by modifiers**, not by icon presence (`--clearable`, `--type-date`), so the ✕ appearing/hiding with the draft never shifts text. The reservation is scoped to the state that reveals the control — `--clearable.--editing` for the text/number/date input, `--clearable.--open` for a picker's trigger — so a cell being *read* never pays for a control it can't reach. The trade on pickers is that a long label can re-ellipsize as the panel opens; opening already repaints the whole trigger, and the panel matches the anchor's width, so the full label sits right under the truncated one.
- **Date storage is ISO.** Committed date values are `YYYY-MM-DD` regardless of `dateFormat`; parsing accepts the mask first, ISO as fallback; re-picking the same day or blurring an unchanged date never fires `onCommit`.
- **Multiselect is a commit boundary.** It opts into `MultiListbox`'s staged mode (`commitMode="close"`): N toggles = one `onCommit` on panel close.

## Accessibility

- Display mode is a real `<button>` (or the picker's trigger button) — keyboard reachable, `aria-label` defaults to `"Edit {value}"` / `"Add date"` for empty date cells.
- A `textarea` display holds the Show more toggle as a **sibling** of the edit button (never nested), with `aria-expanded` and `aria-controls` pointing at the clamped text; plain `Enter` in its editor is a newline, so commit is `Cmd/Ctrl+Enter` or blur.
- The editing input carries `aria-invalid` and `aria-describedby` pointing at the Banner message while a problem shows. For `text`, `number` and `textarea` it is also named by the cell's `aria-label` — pass one, or the editor is announced by its placeholder at best.
- Ending a `text`, `number` or `textarea` edit from the keyboard (Enter / Cmd/Ctrl+Enter, Escape) returns focus to the cell's button, so a keyboard user keeps their place in the form. Ending it by blur leaves focus where the user moved it. `select` / `multiselect` get the same from `Listbox`, whose trigger stays mounted; their search box is named by its placeholder.
- The date calendar popover is `role="dialog"` with an accessible name, deliberately non-modal: focus stays in the typed input (the calendar augments typing; its mousedown is swallowed so a pick never blur-commits a stale draft).
- The clear ✕ buttons have explicit `aria-label`s (`"Clear value"` / `"Clear date"`) and swallow mousedown to keep focus in the field.
- The two in-gutter buttons (✕ and the calendar toggle) are `tabIndex={-1}` — pointer affordances only, so Tab keeps advancing to the next cell. Leaving them focusable would strand focus: the blur Tab fires commits the cell and unmounts them mid-focus-shift. The keyboard has equivalent paths for both — select-all + Delete clears, and entering edit mode on a date cell already opens the calendar.
- Focus visuals match the family: accent border + 2px offset ring on both the display cell and the editing input.

## Upgrading

**4.117.0 — `medium` is the input's box.** The default `medium` block padding went from `6px` to `10px` (`--uxm-editable-cell-medium-padding-y`), so a `medium` cell is the same height as the `TextInput` it edits in, and every `medium` cell is 8px taller. A saved studio override or your own value for the variable still wins. To keep the old height, set `--uxm-editable-cell-medium-padding-y: 6px`. The same release added `--uxm-editable-cell-hover-border` (hover border colour; unset by default, so nothing changes until you set it). `small` is unchanged. This shipped as a minor release: no prop or variable was removed.
