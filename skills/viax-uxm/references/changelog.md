# @viax.io/uxm — release history (skill changelog)

Older "New in X.Y.Z" sections of `SKILL.md`, in ascending order, moved here verbatim so the
skill itself stays short. `SKILL.md` keeps the five most recent releases plus `### Unreleased`;
at every release the pipeline (`scripts/stamp-skill-version.mjs`) promotes `### Unreleased` to
`### New in X.Y.Z` and rolls the oldest surplus section to the END of this file. Never hand-edit
the version markers; content edits are fine.

Read this file when a consumer is pinned below the oldest version still listed in `SKILL.md`, or
when a name in existing code is not in `references/component-catalog.md` (it was probably
renamed — the breaking notes for 3.0.0 and 4.0.0 are below).

### 2.0.0 baseline

- **`Alert` is REMOVED** → use `Banner` (same `variant`/`title`/`icon`/`children`; adds
  `onDismiss`/`dismissLabel`). CSS: `--uxm-alert-*` → `--uxm-banner-{variant}-*`.
- **`NumberField` is RENAMED to `NumberStepper`** (same props + new `error`).
  CSS: `--uxm-number-field-*` → `--uxm-number-stepper-*`.
- **New since 1.1.0:** `Toast`/`Toaster` + imperative `toast.*()` API, `Dialog` + `Modal`
  (compound `Modal.Header/Body/Footer`), `Popover`, `Listbox`/`MultiListbox`, `Banner`,
  `EditableCell`, `FieldError`, `NumberStepper`.
- **`Select` is now Listbox-backed** (cross-browser panel) with a compatible native-like API
  (`<option>` children, `onChange(e.target.value)`). (It gained an opt-in `clearable` here that
  3.0.0 later REMOVED — clearability is now placeholder-driven; see "New in 3.0.0".)
  `SearchDropdown` and
  `PillSelect` ride the same Listbox/MultiListbox infrastructure; `PillSelect` gained
  `chipsPosition: 'inside' | 'below'`.
- **Error convention:** every input-family atom (`TextInput`, `Textarea`, `Select`,
  `SearchDropdown`, `PillSelect`, `TimeInput`, `NumberStepper`, …) takes `error?: string` —
  red border + `aria-invalid` + an icon-led message below the field (rendered via the shared
  `FieldError`). Field errors belong on the ATOM, not on `FormField` (which owns only
  label + help) and not on a `Banner`.
- **`DataTable` supports inline editing** (per-column `editable`, `editor`, `formatValue`,
  `validate`, `isEditable`, async `onCommit`) and per-column `maxWidth` clamping, both built
  on `EditableCell`.

### New since 2.0.0 (2.1.0–2.3.0)

- **`HoverTooltip` — new atom (84th component).** Behavior layer the render-only `Tooltip`
  lacks: pairs a hover trigger (owned `openDelay`) + optional truncation gate
  (`truncatedOnly` — only reveals when the wrapped element actually overflows) with `Popover`
  for positioning/portal, rendering the existing `Tooltip` inside. Props: `content`,
  `children` (a single `ReactElement`), `placement: 'top' | 'bottom'`, `truncatedOnly`,
  `openDelay`, `disabled`, `showArrow`. Non-interactive (closes on pointer-leave). Use it to
  reveal clamped table/cell values on hover.
- **`EditableCell` gained 3 editor types.** `type` is now
  `'text' | 'number' | 'date' | 'select' | 'multiselect'`; value type widened to
  `EditableCellValue = string | number | string[]`. New props: `dateFormat`
  (`'mdy' | 'dmy' | 'ymd'`, default `'ymd'` — date editor is a masked input + Calendar hybrid,
  commits an ISO string), `options: EditableCellOption[]` (for select/multiselect, rendered via
  Listbox/MultiListbox with optimistic toggles), `searchable?: boolean | 'auto'`, `clearable`.
  Truncated display values reveal via the built-in `HoverTooltip`. New exports
  `EditableCellValue`, `EditableCellOption`.
- **`DataTable` editable columns** now accept the full editor surface: `editor` is an
  `EditableCellType` (`date`/`select`/`multiselect` too), plus `dateFormat`, `editorOptions`,
  `editorSearchable`, `editorClearable`. Capped (`maxWidth`) plain cells auto-wrap in
  `HoverTooltip`.
- **`Listbox` / `Select` auto-search.** `searchable?: boolean | 'auto'` — `'auto'` reveals the
  search box only past `SEARCHABLE_AUTO_THRESHOLD` (6 items, exported). `Listbox` also gained
  `maxPanelWidth` (caps panel width; long labels truncate). `Select` defaults `searchable` to
  `'auto'`.
- **`Popover` width control + first-open fix.** `matchAnchorWidth?: boolean | 'min'` (`'min'`
  floors at the anchor width but grows to content), new `maxWidth`. Positioning now resolves
  correctly for popovers that mount already-open.
- **`Calendar`** gained a "Today" footer button (jumps the view to the current month) and a
  `shadow?: boolean` prop (default `true`; pass `false` for a flat, embedded calendar).
- **`DateInput` / `TimeInput` open-on-focus.** Focusing the field opens the picker popover —
  type-or-pick, no separate trigger click. (Behavioral; no new prop.)

### New since 2.3.0 (2.3.1–2.4.1) — embeddable style editor + per-state theming

- **Every atom is fully themeable via per-component CSS vars — now including per-STATE colours
  (2.4.0).** Each atom reads `--uxm-{id}-{prop}` and, for stateful atoms,
  `--uxm-{id}-{state}-{prop}` (`hover`/`active`/`focus`/`disabled`) with the design token as
  fallback — so the default look is unchanged, but any of these can be overridden per instance or
  globally. The var names match what the studio's `generateOverridesCss` emits
  (`--uxm-{id}-{kebab(prop)}`). This is what makes a host's saved theme repaint real component
  *states* (hover/checked/…), not just the resting look.
- **`uxm/studio` ships the live style editor as a mountable component (`UxmApp`)** — the MODO
  design workbench, embeddable in any host portal. See "Embedding the style editor" below. (Present
  since 2.2.x; matured through 2.3.1–2.4.1 with brand-asset handling, a light/dark toggle, and a
  brand-aware colour picker.)
- **Studio colour picker is brand-aware (2.4.1).** Swatch markers paint the token's live
  `var(--color-*)` value, so they reflect the applied brand, not the library's static default.
- **Accent-ramp recalc + exported palette maths.** `--color-accent`
  is now the lead of the Accent token group (first in `themeTokens`); editing any accent shade in
  Brand Settings prompts a "Recalculate accent palette?" modal that re-tints the rest of the group
  to that hue across both light and dark, rebuilding each derived shade from its designed default.
  The colour-space maths is now **public API on `@viax.io/uxm`**: `rgbToHsl`, `hslToRgb`, `hexToHsl`,
  `hslToHex`, `retintHue` (+ the `HSL` type). Use `retintHue(color, hue)` to derive a palette from
  one brand hue. See `references/design-tokens.md` → "HEX ↔ HSL / palette maths".

### New in 2.6.0 — action menus, bulk bar, destructive button

- **`Menu` — new atom (85th component).** Action / dropdown menu built on the headless `Popover`
  (positioning, portal, outside-click, Escape) with proper menu semantics (`role="menu"` /
  `menuitem` / `separator`), arrow-key nav that skips separators + disabled rows, leading icons,
  trailing hints, and destructive (danger) rows. **Distinct from `Listbox`/`Select` by design: a
  menu has NO selected value and NO checkmarks** — picking a row runs its action and closes the
  menu. Reach for `Listbox`/`Select` to HOLD a chosen value; reach for `Menu` for row ⋮ actions,
  overflow menus, and command lists. The consumer owns the trigger via `renderTrigger` (spread
  `triggerProps` onto an `IconButton` ⋮, a `Button`, anything) — same contract as `Listbox`.
  Props: `items: MenuEntry[]`, `renderTrigger: (api: { open, triggerProps }) => ReactNode`,
  `placement?: PopoverPlacement` (default `'bottom-end'`), controlled `open?` / `onOpenChange?`,
  `minWidth?` (160) / `maxWidth?` (280), `aria-label?`, `className?`, `panelClassName?`,
  `panelStyle?`. Exports: `Menu`, `MenuProps`, `MenuItem`, `MenuSeparator`, `MenuEntry`,
  `MenuTriggerProps`. `MenuEntry = MenuItem | MenuSeparator`; `MenuItem = { key, label, icon?,
  hint?, onSelect?, disabled?, danger? }`; `MenuSeparator = { separator: true, key? }`. The
  portaled panel is studio-themed on BOTH selectors (`.uxm-menu, .uxm-menu__panel`).
- **`BulkActionBar` — new atom (86th component).** Floating toolbar that appears once rows are
  selected: "{N} selected · actions · × clear". Purely presentational — the consumer wires it to
  its own `selectedKeys` state and positions it (typically fixed/sticky near the bottom of a table
  view); pairs with `DataTable` row selection. Props: `count: number`, `actions?: BulkAction[]`,
  `onClear?: () => void` (renders the trailing ×), `countLabel?: (count) => ReactNode` (override
  the "{n} selected" label), `className?`, `style?`. Exports: `BulkActionBar`,
  `BulkActionBarProps`, `BulkAction` (`{ key, label, icon?, danger?, disabled?, onClick? }`).
- **`ButtonDanger` — new Button-family export.** Outlined destructive action button for
  irreversible operations (Delete / Remove / Discard): danger-tinted surface + danger text +
  danger border at rest, deepening to a solid danger fill when pressed. Reuses the semantic
  `--color-danger-*` token trio (no new palette tokens) and reads per-state
  `--uxm-button-danger-{state}-*` vars. Same API as the rest of the family (`ButtonPrimary` /
  `ButtonSecondary` / `ButtonTertiary` / `ButtonGhost`) — native `<button>` attributes via
  `...rest`, `type` defaults to `"button"`. Reserve for genuinely destructive actions; everything
  else uses primary/secondary/tertiary/ghost. From `./button`.
- **`DataTable` gained `rowActions`.** `rowActions?: (row: T) => MenuEntry[]` — when provided,
  `DataTable` appends a trailing column whose cell is a ⋮ `IconButton` that opens a `Menu` of the
  row's entries. The callback receives the row, so each action's `onSelect` closes over its row.
  Return an empty array to leave a row without a trigger (the column stays for alignment). Clicks
  inside the actions cell don't bubble to `onRowClick`.
- **`Listbox` panel shadow decomposed (studio).** The single `panelShadow` text knob is **REMOVED**
  → replaced by three studio knobs Color / Blur / Offset-Y (`--uxm-listbox-shadow-color`,
  `--uxm-listbox-shadow-blur`, `--uxm-listbox-shadow-offset-y`), matching the `Calendar` / `Menu`
  pattern. The `<Listbox>` component API and default look are unchanged; only the editable shadow
  surface changed. Any saved studio override for `panelShadow` must be re-applied after upgrade.

### New in 2.7.0 — determinate progress + clearable text fields

- **`ProgressBar` — new atom (87th component).** Determinate progress (0–100%) in the Feedback
  category — the companion to `Loader`'s indeterminate spinner/dots/bar. Use it when the share of
  work done is known (uploads, batch ops, stepped flows); use `Loader` for "something is happening,
  no ETA". Two variants share one value: **`linear`** (default — a track with a filling bar,
  caption + percentage above) and **`ring`** (a circular gauge drawn with a CSS `conic-gradient`,
  no SVG, percentage centered, caption below). Props: `value: number` (0–100, clamped),
  `variant?: 'linear' | 'ring'` (default `'linear'`), `label?: string` (caption; also the
  accessible name), `valueText?: string` (override the `${Math.round(value)}%` text), plus
  `...rest` (`HTMLAttributes<HTMLDivElement>` minus `color`). Renders `role="progressbar"` with
  `aria-valuenow/min/max`. Root is layout-only; all theming routes through `--uxm-progress-bar-*`
  vars on inner elements (studio kebab-fallback, no PER_COMPONENT_MAPPING). The single
  `--uxm-progress-bar-value` var (set inline from `value`) drives both the linear fill width and
  the ring sweep. Exports `ProgressBar`, `ProgressBarProps`, `ProgressBarVariant` from `./progress-bar`.
- **`TextInput` & `Textarea` gained `clearable` (✕).** Both free-text atoms now render a trailing
  clear button when they have content: `clearable?: boolean` — **defaults to `true`** — plus an
  optional `onClear?: () => void`. The ✕ self-clears (resets the field and fires `onChange` with
  `""`), so any controlled `value` + `onChange` usage gets it for free; pass `clearable={false}`
  to opt out. `onClear` is only for custom reset logic beyond emptying the value. (`Select` had its
  own opt-in `clearable` here — REMOVED in 3.0.0, now placeholder-driven; `InputWithIcon` already
  had a clear ✕. Only the plain `TextInput`/`Textarea` are new here.)
- **Studio-only polish (no app API change):** the editable-cell canvas preview now re-renders to
  the selected editor type for all five `EditableCell` types (was text/number only), and the
  right-hand properties panel is always white (`bg-card`) for text contrast in both standalone and
  embedded studio.

### New in 2.8.0 — form-control error states

Found by the `/sync-audit` parity check — these existed in the modo `@modo/uxm` version but had not
reached the published library; now shipped in 2.8.0.

- **`Checkbox`, `RadioGroup`, `ToggleSwitch` gained `error?: string`.** Same convention as the rest
  of the input family: a non-empty string sets `aria-invalid` and renders a `FieldError` message
  below in the danger color. Per the small-control convention the box / track / circle AND the label
  stay neutral — the message is the sole signal; `.uxm-{id}--error` rides the root as a state hook.
  Each also sets `{Component}.hasError = true`, so `FormField` forwards its `error` into them. New
  editor knobs `errorColor` / `errorMessageSize` + an `error` state-variant option.
- **`FileUpload` page-error prop renamed `errorMessage` → `error`.** The atom-level prop is now
  `error?: string` (matches the input family); `errorMessage` stays as a **deprecated alias**
  (`error` wins when both are set). Per-file `FileUploadFileMeta.errorMessage` is unchanged.

### New in 2.9.0 — NumberInput clear/error, InputWithIcon error, aria-describedby wiring

- **`NumberInput` gained `clearable?: boolean` + `error?: string`** (parity with the rest of the
  input family). `clearable` **defaults to `true`** and renders a trailing ✕ when the field has a
  value; the component owns the reset — it clears its own uncontrolled state and fires
  `onChange("")`, so there is **no `onClear`** (mirrors `Select`/`DateInput`, unlike
  `TextInput`'s optional `onClear`). A non-empty `error` sets the red border
  (`.uxm-number-input--error`), `aria-invalid`, and a `FieldError` message below. When clearable,
  the input sits in a layout-only `.uxm-number-input-wrap`; visible chrome stays on
  `.uxm-number-input` so saved studio vars keep applying.
- **`InputWithIcon` gained `error?: string`** — the `--error` modifier re-tones the border,
  background and leading icon, `aria-invalid` lands on the `<input>`, and the message renders
  below via `FieldError`. Its clear ✕ is now the shared atomized affordance (an `IconButton` with
  the `uxm-field-clear` class) instead of a bespoke button.
- **`FieldError` gained `id?: string`, and every input-family control now links its error message
  via `aria-describedby`.** When `error` is set, the control renders `aria-invalid` +
  `aria-describedby` pointing at the `FieldError`'s id (a `useId` per instance) — so assistive
  tech reads *why* the field is wrong, not just that it is. Applies across the family
  (`TextInput`, `Textarea`, `Select`, `NumberInput`, `InputWithIcon`, `NumberStepper`,
  `TimeInput`, `PillSelect`, `SearchDropdown`, `Checkbox`, `RadioGroup`, `ToggleSwitch`, …). No
  consumer change needed.
- **`EditableCell` number editor is masked per keystroke.** The `number` editor uses
  `type="text"` + `inputMode="decimal"` (input-family convention — no native number input) and
  filters each keystroke through the shared `maskNumeric` from `NumberInput`, so illegal
  characters never land in the cell.
- **Studio-knob reliability sweep (no app API change).** Knob-backed props across many atoms
  (`Button` geometry/type, `Card` colour/geometry, `DataTable` cell padding in every density +
  radius, `ToggleSwitch` resting/disabled, lifecycle-connector, and more) now route through
  `--uxm-*` component vars, so saved studio overrides actually repaint them; `Listbox`'s selected
  option shows its colour as soon as the panel opens; studio previews exercise the real `error`
  props. Also `'use client'` directives were dropped from the touched files (the library never
  needed them — see "Writing the JSX").

### New in 2.10.0

- **`ColorInput` / `ColorInputPopover` — new atoms.** Full color picker in the Inputs
  category: saturation/brightness area, hue + opacity sliders, current-color swatch, screen
  eyedropper (EyeDropper API — Chromium only, auto-hidden elsewhere), and a format select
  (HEX/RGB/RGBA/HSL) whose value editor adapts per format — one hex text field, or R/G/B(/A)
  or H/S/L numeric fields; switching format converts the current color. Two concerns are
  deliberately separate: the select changes only the DISPLAYED representation, while
  `outputFormat?: ColorFormat` (default `'hex'`) fixes what `onChange(color: string)` returns
  (hex with alpha < 1 → 8-digit `#rrggbbaa`). `formats?: ColorFormat[]` limits the offered
  representations (a single entry hides the select). Enter commits the focused field and fires
  `onEnter(color)`; Escape reverts the draft and fires `onEsc()`. `ColorInputPopover` wraps the
  same panel behind a swatch trigger button (`open`/`defaultOpen`/`onOpenChange`,
  `placement`, `triggerLabel`) — Enter/Escape additionally close the popover. Both are
  controlled/uncontrolled (`value`/`defaultValue`) and take `alpha`, `eyedropper`, `disabled`,
  `error`. Theming: `--uxm-color-input-*`.
- **`Popover` tolerates nested floating layers.** A Select/Listbox/Menu opened from INSIDE a
  popover panel portals to `document.body`; picking one of its options no longer
  outside-click-dismisses the hosting popover (same `.uxm-popover` exclusion Dialog uses).
- **New icon `eyedropper`** in the shared glyph set.

### New in 3.0.0 — clear-button rollout across inputs (breaking: `Select`)

- **BREAKING — `Select` no longer accepts a `clearable` prop.** Clearability is now inferred from
  the presence of a placeholder option: include `<option value="" disabled>Choose…</option>` and
  the trigger shows a ✕ (once a value is selected) that resets to that placeholder; a select with
  NO placeholder option is not clearable. Migration: drop `clearable` / `clearable={false}` and
  model the empty state as a disabled placeholder `<option value="">`. `searchable` is unchanged.
- **Clear ✕ reached the rest of the input family.** `CurrencyInput`, `DateInput`, `PhoneInput` and
  `TimeInput` each gained `clearable?: boolean` (**defaults to `true`**) — a trailing ✕ shown when
  the field has a value that self-clears (the component owns its own state and fires the change), so
  there is **no `onClear`** (mirrors `NumberInput` / `Select`). Opt out with `clearable={false}`.
  This completes the family-wide clear affordance started in 2.7.0 (`TextInput`/`Textarea`) and
  2.9.0 (`NumberInput`).
- **`CurrencyInput` also left-aligns the amount and dropped `pickerPosition`.** The currency-picker
  position is no longer configurable.

### New in 3.1.2

- **Brand Settings → Typography now works end-to-end in the studio.** Two fixes:
  - **Live font application.** The studio mounts `BrandFontStyles` (alongside `BrandTokenStyles`):
    when `brand.fontFamily` is set it loads the Google-Fonts stylesheet and applies
    `:root { --brand-font: … }` + `body { font-family: var(--brand-font) }` — the exact mirror of
    what `generateOverridesCss` emits after Publish. Picking a typeface re-fonts the studio and
    all previews immediately (previously nothing visible happened until a host applied the saved
    config).
  - **The font picker is the library `Select`** (was a raw native `<select>`, whose OS-level popup
    dropped picks under the canvas event-capture re-renders — selections never landed).
- **`fontFileUrl` / `safeFontFamily` are now exported from `uxm/studio/generate-css`** —
  the Google-Fonts css2 URL builder (weights 400–700) and the font-name sanitiser the Build path
  uses. Reuse these in host appliers instead of hand-rolling font URL/escaping logic.

### New in 3.3.0

- **New icon `globe`** in the shared glyph set — language / locale switchers, region pickers,
  website links, public-visibility states.

### New in 3.4.0

- **`Select` gained `mode="multi"`.** `SelectProps` is now a discriminated union —
  `SelectSingleProps` (`mode="single"`, the default, unchanged) | `SelectMultiProps` (`mode="multi"`).
  Multi keeps the same `.uxm-select-dropdown` trigger chrome and `<option>` children, but takes
  `value?: string[]` / `defaultValue?: string[]`, fires `onChange(next: string[])` on every toggle,
  renders checkbox rows and a "N selected" trigger, and accepts `clearable?: boolean` (a ✕ on the
  trigger **and** a "Clear all" in the panel footer). Both modes still extend
  `SelectHTMLAttributes<HTMLSelectElement>` minus the five keys `mode` re-shapes (`value`,
  `defaultValue`, `onChange`, `required`, `multiple`), and the leftover native attributes are now
  actually forwarded onto the trigger instead of silently dropped.

  ```tsx
  <Select mode="multi" value={regions} onChange={setRegions} clearable aria-label="Regions">
    <option value="" disabled>Select regions</option>
    <option value="na">North America</option>
    <option value="emea">EMEA</option>
  </Select>
  ```

  Use `PillSelect` instead when the selection should read as chips; use `Select mode="multi"` for
  the compact count-in-the-trigger pattern.
- **`required` + `requiredMessage` across the pickers** — `Select` (both modes), `PillSelect`,
  `EditableCell` and `DataTable` columns (`editorRequired` / `editorRequiredMessage`). The wording
  is shared: `DEFAULT_MULTI_REQUIRED_MESSAGE` (`'Select at least one option'`) is exported from
  `uxm/ui` so every picker reports the identical text. Semantics differ by family, on purpose:
  the **live** input-family atoms (`Select`, `PillSelect`) let you empty the field and just flag it
  (`aria-required` + a `FieldError` below), while the **commit-boundary** `EditableCell` refuses the
  commit and shows a warning Banner — checked BEFORE your `validate`, so you never hand-write the
  empty rule again.
- **A shared "Clear" / "Clear all" action inside every dropdown panel.** Alongside the existing
  trigger ✕, `Select` (both modes), `PillSelect` and `EditableCell` now render a clear action in the
  panel footer, all styled by one class — `.uxm-listbox__footer-clear-option`, themable via
  `--uxm-listbox-footer-clear-{gap,padding,font-size,radius}`. Consumers building their own picker
  on `Listbox`/`MultiListbox` should reuse that class rather than restyling a `ButtonGhost`.
- **`MultiListbox` gained `commitMode`, `required` and a richer `footer`.** `commitMode?: 'change' |
  'close'` defaults to **`'change'`** — the existing behaviour, `onChange` per toggle — so nothing
  changes for current consumers. Opt into `'close'` for a commit-boundary editor: picks stage in an
  internal draft and `onChange` fires once when the panel closes, which is what makes "clear all →
  pick one" safe on a required field (the transient empty set never commits). `required` /
  `requiredMessage` / `onRequiredViolation(message)` put the empty-set rule in the atom while
  leaving the *display* to the consumer (the panel is gone by the time it matters). The function
  form of `footer` now receives `({ close, clear, selected })`, where `clear` empties the working
  selection **without** closing the panel and `selected` is the live draft — enough to render a
  self-hiding "Clear all".
- **`EditableCell.searchable` now defaults to `'auto'`** (was `undefined`, which inherited the raw
  Listbox `true`). A select/multiselect cell therefore matches the `Select` atom: the search box
  appears only past 6 options. Pass `searchable` explicitly to force it either way.

### New in 4.0.0

- **New `Configuration` component set — `SegmentRow`, `SegmentCard`, `ComponentRow`, `OptionList`.**
  A studio **Configuration** category groups the four building blocks of a Configuration model's
  segment tree (ported 1:1 from the v1 config-builder look/feel + knobs):
  - `SegmentRow` — segment header (drag · accent line · expand chevron · name · count badge).
  - `SegmentCard` — the container that wraps a nested segment (SegmentRow header · divider · inset
    body); the compositional segment-tree container. (Supersedes the former monolithic
    `SegmentTreeRow`, which has been removed — a breaking change.)
  - `ComponentRow` — a config field row (drag · type-icon badge · optional chevron · name · type
    label); badge tint is per-type at runtime via `iconBg`/`iconColor`.
  - `OptionList` — indented options list under a Predefined-Options component (drag · bullet · name);
    optional per-row `rowActions` slot (hover-revealed).

  All four are fully studio-themeable via `--uxm-segment-row-*` / `--uxm-segment-card-*` /
  `--uxm-component-row-*` / `--uxm-option-list-*`. Compose a tree as
  `SegmentCard(header: SegmentRow)` › `ComponentRow`(s) + `OptionList` under options rows, with
  nested segments wrapped in further `SegmentCard`s. To wire the disclosure→region a11y link, pass
  `SegmentCard`'s `bodyId` to the `SegmentRow` header's `aria-controls`.

### New in 4.1.0

- **`SideFlexpane` extended (additive) with a fuller detail-pane header.** New optional props:
  `icon` (leading tinted `IconTile` slot), `subtitle` (line under the title), `actions` (trailing
  header controls, before expand/close), `onBack`/`backLabel` (a top back-link bar — an `onBack`
  action `<button>`, not the `BackLink` navigation anchor), and `expandable` +
  `expanded`/`defaultExpanded`/`onExpandedChange`/`expandedWidth` (a maximize toggle that pins the
  pane to `expandedWidth` and hides the resize handle while expanded; the toggle uses `aria-pressed`,
  not `aria-expanded`). New themable knobs
  `--uxm-side-flexpane-{subtitle-color,divider-color,back-color,back-hover-color,back-focus-ring-color}`.
  The existing eyebrow/title/close/footer API and the drag-resizable left edge are unchanged.

### New in 4.1.2

- **New icons `product`, `organization`, `business-interaction`** in the shared glyph set —
  Viax domain-entity marks (cube / two-tower building / exchange arrows). `business-interaction`
  is the transaction itself; the existing `model-business-interaction` (chat mark) stays the
  model/blueprint glyph.

### New in 4.3.0

- **`EditableCell` gained a `size` prop** (`'small' | 'medium'`, new export `EditableCellSize`).
  `small` (default) is the dense DataTable scale — visually unchanged (its font-size falls back
  to the inherited `1em` until pinned). `medium` steps the cell up to the input-family scale
  (12/6px padding, 14px font) for standalone use in side panels / detail views, where a
  table-dense cell looks undersized next to real inputs. Each size owns a symmetric themable
  knob set `--uxm-editable-cell-{small|medium}-{padding-x,padding-y,font-size}`. There is no
  height knob anymore: the cell's height always derives from font-size + padding (a `1lh`
  floor on the value keeps empty cells one text line tall and clickable). ⚠️ The old
  un-namespaced `--uxm-editable-cell-{min-height,padding-x,padding-y}` vars are GONE — nothing
  reads them any more, so a studio override of Min Height / Padding X/Y saved before this
  version is now inert (padding must be re-saved per size; min-height has no replacement by
  design). The retired keys stay mapped in `generate-css.ts` precisely so they emit those dead
  custom properties instead of falling through to REAL `min-height` / `padding-inline`
  declarations, which would hard-override both size presets.
- **`EditableCell.clearable` now also covers `text` / `number` / `date`** — a ✕ inside the
  EDITING input (mirrors TextInput/NumberInput/DateInput; for date it sits inboard of the
  calendar toggle) that empties the draft and keeps focus. Nothing commits until Enter/blur, so
  `required`/`validate` still guard, and Esc still restores the committed value — which is why
  the ✕ works on required cells too (wipe-and-retype). `required` never hides any clear
  affordance — it guards the outcome: clearing a required cell surfaces the required warning
  (the value stays), clearing an optional one empties it to the placeholder. Display mode
  never shows a ✕.
  ⚠️ `clearable` now **defaults to `true`** (the input-family convention; was opt-in) — every
  editable cell and DataTable editable column gets the affordance uniformly, including the
  pickers' dropdown-footer Clear; pass `clearable={false}` / `editorClearable: false` to opt
  out. Related fix: `format` is no longer called for an empty value — a cleared cell renders
  its `placeholder` (previously a Tag/Badge `format` would paint an empty pill).

### New in 4.4.0

- **Card**: `padding` (any value) and opt-in column `gap` between the card's direct
  children (`number | string | true`; `true` = themed `--uxm-card-gap` default) — content
  arrangement stays composed (`Stack`/`Cluster` inside; `Divider` between rows). Shadow is
  now tunable (`--uxm-card-shadow-{color,blur,offset-y}`) with a theme-aware dark default.
  ⚠️ **`shadow` now reads visibly stronger** — it used to paint the very subtle two-layer
  `--shadow-card` token and now uses Calendar's 6/20 floating-surface geometry (the
  `--shadow-lg` step) at ~3× the alpha, so EXISTING `<Card shadow>` instances change
  appearance. To approximate the old flatter look set `--uxm-card-shadow-{offset-y,blur,color}`
  to `4px` / `12px` / `rgba(0,0,0,0.04)` — that's the token's dominant layer only; the
  composition is single-layer, so its tight `0 1px 2px` contact shadow can't be expressed
  (paint `box-shadow: var(--shadow-card)` yourself if you need it exactly).
  `--shadow-card` is still exported as a public
  elevation alias; Card just no longer reads it (the composition needs a colour, not a
  whole `box-shadow`).
- **FormField**: two orthogonal label axes — `labelTint` (`strong | default | muted`,
  per-tint colour tokens `--uxm-form-field-label-tint-*`) and `labelVariant`
  (`default | overline`, caps eyebrow with its own `--uxm-form-field-overline-*` typography
  tokens; colour comes from the tint). An `EditableCell` child is auto-outdented to align
  its text with the label edge. Note for workbench themes: the single `labelColor` knob the
  tints replaced is migrated to the **strong** tint (the old, and still default, label
  colour), so a theme saved before the split keeps the look it had.

### New in 4.5.0


- **`EditableCell` open pickers now wear the editing chrome.** While a select / multiselect
  panel is open, the trigger paints the same card surface + accent border + focus halo as the
  text/number/date editing input (same `--uxm-editable-cell-input-*` vars) — "being edited"
  reads identically across all five editor types.
- **`EditableCell`'s width cap is per size.** `small` keeps the 320px cap (a long value must not
  push a table column — it truncates with an ellipsis instead); `medium` has **no cap** and fills
  its container, like every other input-family field in a side panel (`width: 100%` +
  `border-box`, so a 600px panel with 16px padding gives a 568px cell, its own padding inside).
  Knobs are `--uxm-editable-cell-{small|medium}-max-width` (medium's is a select defaulting to
  `none`). ⚠️ The shared `--uxm-editable-cell-max-width` is retired — a pre-split saved override
  of Max Width no longer applies and must be re-saved per size.
- **`EditableCell`'s value colour is now pinned, not inherited.** The cell (and a picker's
  trigger) reads `--uxm-editable-cell-color` with `--color-text` as the fallback, exposed as a
  **Text Color** knob beside Placeholder Color. Font-size still inherits by design (a cell must
  read at the scale around it), but colour never varied that way — inheriting only let a muted
  column or dimmed row bleed in, which consumers were pinning back on the wrapping `<td>`.
- **`EditableCell` pickers clear from the field.** A clearable select / multiselect also
  renders a ✕ on the trigger, inboard of the chevron, revealed **while the panel is open**
  (a picker's editing surface, mirroring where the text/number/date ✕ lives) and kept out of
  the tab order; it commits `""` / `[]` directly — matching the standalone
  `Select`/`PillSelect` convention, on both sizes. The dropdown-footer Clear stays. In the
  studio both the open chrome and this ✕ are tunable via the new `Open` state (the pickers'
  counterpart to `Editing`), and the previously unreachable Pencil / Chevron / Clear colour
  knobs now render — `styleProperties.showWhen` accepts a `string[]` ("match any of"), so the
  old `'!select|multiselect'` clauses that could never match are gone.

### New in 4.7.0

- **`Menu` items gained an optional `subtitle` — two-line rows.** Set `subtitle?: ReactNode` on
  any `MenuItem` and the row renders as a headline (`label`) with a supporting line beneath it;
  omit it and the row stays single-line with its exact previous DOM. Themeable via
  `--uxm-menu-item-subtitle-{font-size,color,gap}` (defaults `11px` / `--color-text-strong` /
  `2px` — strong, **not** the muted tone icons and hints use, which measures 2.54:1 on the panel
  in the light theme and fails AA for real text); on an active or danger row the subtitle
  inherits the row's text colour at full strength, with no opacity applied — hierarchy comes
  from the smaller font, since an opacity multiplier can push 11px text under AA. Studio adds a
  "Subtitles" On/Off variant (off by default) with Font Size / Color / Row Gap knobs. `MenuItem` is now
  `{ key, label, subtitle?, icon?, hint?, onSelect?, disabled?, danger? }`. From `./menu`.

### New in 4.8.0

- **`LifecycleConnector` routes elbows.** New `routing?: 'auto' | 'straight' | 'bezier' |
  'orthogonal'` (default `auto` — the previous straight-when-aligned / Bezier-otherwise split,
  unchanged path output). `orthogonal` draws a square elbow as three axis-aligned runs
  (stem → cross → drop) from a single connector, with `crossAt?: number` (0–1, default `0.5`)
  placing the cross bus along the vertical span — a caller putting group pills on that bus picks
  its own level rather than inheriting the midpoint. The arrowhead now takes its angle from the
  path's **last** run instead of the whole-edge vector, so an elbow's head is axis-aligned rather
  than diagonal; degenerate runs (`crossAt` at 0 or 1, anchors sharing an x) are dropped before
  that angle is read, and the tip pullback is clamped to the final run so a near-1 `crossAt`
  can't reverse the drop. Also new: `startDot?: boolean` (default `true`) — turn it off on all but
  the first edge of a shared fan-out so one bus shows one dot. `cornerRadius?: number` (default
  `4`, pass `0` for square turns) fillets the elbow, clamped per corner to half the shorter
  adjoining run — `stroke-linejoin` can't do this on its own, it only rounds by half the 1.5px
  stroke. Studio adds Routing / Start Dot variants; `crossAt` and `cornerRadius` get no knob by
  design (see below). ⚠️ Two elbows sharing a `crossAt` stack their cross segments on one line —
  invisible on a solid stroke, visible with `state="dashed"`. Anchoring both at the bus with
  `crossAt={0}` collapses the shared stem and avoids it entirely.
  From `./lifecycle-connector`.
- **Arrow size follows the theme now — it used to be published and ignored.** The studio has always
  had an Arrow Size knob, and it moved the canvas (the preview passes it as a prop), but on Publish
  it emitted a var no rule read, so a consumer's arrowheads never changed. The var is now spelled
  `--uxm-lifecycle-connector-arrow-size` and the component reads it back off its own element
  (`getComputedStyle` in a layout effect, re-read when `data-theme` flips) — the cascade can't
  apply it, since it sizes an SVG polygon rather than setting a CSS property. Resolution is **prop → CSS var → default**, so
  an explicit `arrowSize` still wins and skips the read; the read lands after mount, so a value
  differing from `7` paints one frame at the default first. The var takes **a bare number or a `px`
  length only** (`7`, `7px`, `10.5px`) — any other unit is refused and `7` stands, since `parseFloat`
  would strip a `rem`/`em` rather than convert it and leave a sub-pixel, invisible arrowhead.
  `crossAt` and `cornerRadius` are
  **props only, with no custom property and no studio knob** — where a cross bus sits is per-edge
  layout, the same kind of value as `from`/`to`, not something a theme should carry.
- **`dashPattern` actually applies now — it never did.** The prop was rendered as a `stroke-dasharray`
  presentation attribute, which CSS ranks below every author rule, and the stylesheet's dashed rule
  always resolves (literal `6 4` fallback) — so it always won and `dashPattern="2 2"` painted `6 4`.
  The prop now writes an inline `--uxm-lifecycle-connector-dash-pattern`, giving it the same
  **prop → CSS var → default** order as `arrowSize`. It has **no default value** any more: a
  defaulted prop would stamp that inline var on every connector and no published theme could win.
  Nothing to migrate — the prop had no observable effect to preserve.
- **`LifecycleConnector`'s dashed state is themable at last.** Its colour and width were hardcoded,
  so no knob or override reached them — now `--uxm-lifecycle-connector-dashed-{color,stroke-width}`
  (defaults `--color-text-muted` / `1.5`), matching the idle and active pairs. In the studio the
  three colour/width pairs are no longer three parallel knobs: they collapse into one **Per State**
  Color + Stroke Width that follows the State picker (Dash Pattern rides along on `dashed`), with
  Arrow Size left in a genuinely shared section.
- **`LifecycleConnector`'s idle stroke is `--color-text-subtle`, not `--color-border`.** Border grey
  was tuned for edges on white cards and effectively vanished on the sunken canvas the atom is
  built for; consumers were re-tinting it at canvas level. Arrowhead and start dot follow, since
  all three read one var.
- **`LifecycleConnector` override vars lost their doubled segment.** The studio used to publish
  `--uxm-lifecycle-connector-connector-idle-color` (the generator prefixed an already-`connector`-
  prefixed knob key); the canonical names are now
  `--uxm-lifecycle-connector-{idle,active}-{color,stroke-width}` and
  `--uxm-lifecycle-connector-dash-pattern`. The doubled spellings still resolve as a fallback
  alias for one minor — re-save the component in the studio to move a stored theme across.

### New in 4.9.0

- **`LifecycleNodeCard` gained a `--uxm-lifecycle-node-card-min-height` knob** (studio: "Min
  Height", default `0`). Opt-in uniform-height floor for canvas layouts — set it so every node
  card shares a minimum height and connector endpoints can key off a single number instead of
  guessing per-kind card heights. Default `0` keeps today's content-driven height. The card now
  also declares `box-sizing: border-box` itself, so the number **is** the rendered card height —
  no reliance on the host shipping a reset (`ui.css` ships none, and eight sibling atoms already
  set it on themselves). ⚠️ That makes the existing `--uxm-lifecycle-node-card-width` (default
  `280px`) mean 280px **total** rather than 280px plus padding and border. Hosts with a global
  reset — the studio's Tailwind preflight, modo — are unaffected; a consumer importing `ui.css`
  with no reset of its own will see the card narrow by its horizontal padding + border (34px at
  the defaults). Purely a themeable-var addition otherwise — no React API change.
  From `./lifecycle-node-card`.

### New in 4.10.0


- **New atom `LifecycleGroupBox` — the frame around one lifecycle group, and its drop zone.** A
  frosted, absolutely-positioned region frame: translucent `--color-card` tint over a
  `backdrop-filter` blur, hairline border, internal inset ring. Position and size are the
  consumer's (same contract as `LifecycleEdgeLabel`), and the members render as **siblings**, not
  children — the box is a frame *behind* the cards, not a container. `interactive?: boolean`
  (default `false`) is what turns on pointer events: the frame paints over its own members, so a
  read-only diagram must not let it swallow their hover or clicks. `target?: boolean` adds the
  drop-target outline. Extends `HTMLAttributes<HTMLDivElement>` by design — the consumer hangs
  `onDragEnter` / `onDragOver` / `onDragLeave` / `onDrop` and its own `data-*` straight on the box.
  A group's NAME is not a slot here: it's an editable `Chip` the canvas positions on the frame's
  edge. Themeable via `--uxm-lifecycle-group-box-{bg,border-color,border-width,radius,padding,blur}`
  and `--uxm-lifecycle-group-box-target-{color,width,offset}`; `padding` (20px) is the group's
  single spacing number — the canvas insets its members by the same value. `…-bg` takes a **plain**
  colour (default `--color-card`) — the atom mixes it to 55% itself, so *frosted, not solid* can't be
  undone by setting an opaque fill. From `./lifecycle-group-box`.
- **`LifecycleNodeCard` gained a fourth kind: `interaction`.**
  `LifecycleNodeKind` is now `'state' | 'condition' | 'task' | 'interaction'`. A Business Interaction
  node used to ride `kind="state"` with a substituted `kindLabel`, borrowing the green accent and
  checkmark of a different meaning — the first three kinds describe **steps** in a lifecycle, a BI is
  the **object** the lifecycle runs on. It takes the `business-interaction` glyph (exchange arrows —
  the mark the product already uses for a BI in its sidebar and dashboard; deliberately NOT a
  clipboard, which reads as a checklist and collides with `task`), keeps **`state`'s green tint** on
  purpose — a BI is marked green everywhere else in the product, including the Available Targets
  panel, so re-tinting the canvas for the same entity would read as a different thing; the glyph and
  the label carry the distinction — and defaults its `kindLabel` to `Business Interaction`. Purely
  additive — existing `kind` values are untouched. Studio adds the kind to the
  Node Type picker. From `./lifecycle-node-card`.
- **New atom `LifecycleDropSlot` — the dashed slot showing where a dragged node can land.** Two
  shapes: `shape="card"` (default) is node-sized, standing in for the node a drop would create;
  `shape="pill"` is group-pill sized. **One appearance, no states** — the slot exists only while it
  *is* the target (the canvas mounts it for the hovered zone and unmounts it on leave), so its
  appearance is the signal and there is no quiet variant to keep legible. Text and dashes are
  `--color-accent-bold` on a flat `--color-accent-subtle` fill: 5.54:1 in light, 8.54:1 in dark. `interactive?: boolean` defaults to **`false`**: a card slot in a real drop zone
  passes `true`, a preview placeholder stays inert so the drag can't flicker between it and the real
  slot. `label?: ReactNode` — without it a card shows a centred plus glyph. Width is the consumer's,
  with a `72px` floor (`--uxm-lifecycle-drop-slot-card-min-width`) so a labelless slot can't collapse
  to its glyph. Its card height chains `--uxm-lifecycle-drop-slot-card-min-height` → the node card's
  own `--uxm-lifecycle-node-card-min-height` (4.9.0) → `64px`, so a slot standing alone is node-sized
  and a canvas that sets the card's height on a COMMON ANCESTOR moves both — the studio's own knob
  writes it on `.uxm-lifecycle-node-card`, which never reaches a sibling slot. ⚠️ **On a real canvas, give the slot the same `height` you give the nodes and zero its
  floor** — `--uxm-lifecycle-drop-slot-card-min-height: 0` — because a `min-height` floor outranks a
  smaller `height` and the shared node-height token is only a floor: a node card whose own type knobs
  grow outgrows it (90px at `titleSize: 18`) while a slot would stay at 64, and the row goes crooked.
  Dashes and label take separate colours (`--uxm-lifecycle-drop-slot-border-color` and
  `--uxm-lifecycle-drop-slot-color`) sharing one `--color-accent-bold` default, so they read as one
  signal until a theme moves them apart. ⚠️ Unlike `LifecycleGroupBox`, neither rides
  `--color-drop-target`: that alias resolves to `--color-accent`, which is 1.92:1 as ink on this fill,
  and a filled slot with text needs the dark end of the ramp where a bare ring does not.
  ⚠️ **No dash-pattern variable exists**: CSS derives a dashed border's dash length from its
  width and exposes nothing for the pattern — `border-style` (`dashed`/`solid`/`dotted`, the same
  select FileUpload's drop area has) and `border-width` are the only levers. Also themeable via
  `--uxm-lifecycle-drop-slot-{bg,border-style,card-radius,card-padding-x,card-font-size,pill-radius,pill-padding-y,pill-padding-x,pill-font-size}`.
  Studio adds a Shape picker with the card-only and pill-only knobs in their own
  per-shape sections (Border Width stays shared); `interactive` gets no knob.
  From `./lifecycle-drop-slot`.
- **New token `--color-drop-target` — one colour for every "you can drop here" highlight.**
  Declared in `tokens.css` as `var(--color-accent)`, so it tracks the brand through both themes and
  needs no dark override. Deliberately **not** in `themeTokens`: an entry there carries a
  light/dark hex pair, and pinning one would freeze the colour away from accent. Atoms read
  **own knob → token → accent** (`var(--uxm-…-target-color, var(--color-drop-target,
  var(--color-accent)))`), so a consumer re-colours every drop target at once by setting the single
  token, while a per-component override still wins locally. Outline *width* and *offset* stay
  per-component knobs — the studio's editor model is per-component, and non-colour values don't
  belong in the token layer.

### New in 4.12.0


- **Every icon-only control now has a translatable accessible name.** Four atoms hardcoded
  English `aria-label`s on buttons that carry no visible text, so the label was the *only* thing
  assistive tech announced and it could not be localised. All are now props with the previous
  strings as defaults, so nothing changes unless you pass one: `NumberStepper` gains
  `decrementLabel` / `incrementLabel` (`"Decrement"` / `"Increment"`), `Modal` gains `closeLabel`
  (`"Close"`, declared on the root next to `onClose` and reaching `Modal.Header` through context),
  and `BulkActionBar` gains `clearLabel` (`"Clear selection"`). `BulkActionBar`'s *toolbar* name
  needed no prop — `...rest` is spread after the default, so `aria-label` already overrode
  `"Bulk actions"`.
- **`ColorInput` takes a `labels` object.** Seven accessible names — `area`, `areaValueText`,
  `hue`, `alpha`, `eyedropper`, `format`, `hex` — merged over the English defaults, exported as
  `ColorInputLabels`. One object rather than seven props because a consumer localising the picker
  sets all of them at once. `areaValueText` is a **function** `(saturation, brightness) => string`,
  not a template: it feeds the 2-D area's `aria-valuetext` (a single `aria-valuenow` can't carry
  both axes), and a translation must be able to reorder the two numbers.
  `ColorInputPopover`'s `triggerLabel` is separate and already existed.
- **The same rollout across the remaining 19 atoms.** Every icon-only control in the library now
  takes its accessible name as a prop, each defaulting to the string that was previously
  hardcoded — so nothing changes unless you pass one. Clear buttons use **`clearLabel`**
  everywhere (`TextInput`, `Textarea`, `Select` — per-mode default, `NumberInput`,
  `InputWithIcon`, `DateInput`, `TimeInput`, `CurrencyInput`, `PhoneInput`, `PillSelect`,
  `SearchDropdown`). Pickers add a trigger and dialog name (`openCalendarLabel` /
  `calendarDialogLabel`, `openPickerLabel` / `pickerDialogLabel`, `chooseCurrencyLabel`,
  `chooseCountryLabel`); `TimeInput` also names its three columns (`hourColumnLabel`,
  `minuteColumnLabel`, `meridiemColumnLabel`). Elsewhere: `Chip.removeLabel`,
  `Calendar.previousMonthLabel` / `nextMonthLabel` / `drillUpLabel`,
  `PasswordInput.showLabel` / `hideLabel`, `Loader.loadingLabel`,
  `AppSidebar.closeLabel` / `expandLabel` / `collapseLabel`, `AppTopBar.menuLabel`,
  `SideFlexpane.closeLabel` / `resizeLabel` / `expandLabel` / `collapseLabel`,
  `LifecycleZoomControl.zoomOutLabel` / `zoomInLabel`,
  `DataTable.actionsColumnLabel` / `rowActionsLabel`, and six on `EditableCell`
  (`clearSelectionLabel`, `clearDateLabel`, `clearValueLabel`, `openCalendarLabel`,
  `calendarDialogLabel`, `addDateLabel`).
- **Two root-level names need no prop — pass `aria-label`.** `Breadcrumb`'s `"Breadcrumb"` and
  `BulkActionBar`'s `"Bulk actions"` are defaults on the root element with `...rest` spread
  **after** them, so a plain `aria-label` already wins. Worth passing when a page has two trails
  or two toolbars, since a repeated landmark name is ambiguous to a screen-reader user.
- **`Chip.removeLabel` deserves a per-instance value** — it defaults to a generic string that
  repeats identically on every chip; `Remove ${name}` is what actually tells a screen-reader
  user which one they are on. **`DataTable.rowActionsLabel` is one `string` for the whole
  table** (default `"Row actions"`) — there is NO per-row callback: a function value is
  silently dropped by React and every trigger's accessible name degrades to the inner kebab
  icon's own label ("Kebab (More)"). Pass a table-level noun like `"Customer actions"`.

### New in 4.13.0


- **`FormField`'s side layout no longer lets a non-wrapping control escape its container.**
  The input column was a bare `1fr`, i.e. `minmax(auto, 1fr)`, whose automatic minimum is the
  column's min-content width — and a control that can't wrap contributes its FULL single-line
  width to that. An `EditableCell` is exactly such a control, so a long value grew the column
  instead of truncating in it: the field ran clean out of its `Card` and ellipsized against
  some distant ancestor's overflow. The track is now `minmax(0, 1fr)`, so it shrinks to the
  space that's there and the control makes its own truncation decision. No API change; nothing
  relied on the auto minimum (the label column is a fixed width, this one is the remainder).
- **`EditableCell` now owns its box model instead of inheriting it.** `box-sizing: border-box`
  is declared on the cell, the editing input, the width-keeper ghosts and the picker trigger —
  each combines a percentage/capped width with its own padding and border, and the atom had
  been relying on the consumer's global reset for them to add up. ⚠️ Same caveat as
  `LifecycleNodeCard`: hosts with a reset (the studio's Tailwind preflight, modo) are
  unaffected, while a consumer importing `ui.css` with no reset of its own will see cells
  narrow by their horizontal padding + border (46px at the `medium` defaults) — they were
  overflowing their container by that much before.
- **New knob `--uxm-editable-cell-outdent` — a wrapped `EditableCell` now lines up with its
  neighbours.** `FormField` outdents a cell by its own text inset so the VALUE, not the cell's
  padded box, sits on the label's content grid. That used to be a `.uxm-form-field__control >
  .uxm-editable-cell` rule, so it silently skipped any cell inside a wrapper — and pairing the
  cell with something (a translation count, a unit suffix) is the common composition, which
  rendered visibly 13px off from every other row. The mechanism moved into the atom: the cell
  applies the outdent itself (and owns the direction — `align-right` pulls on the trailing side,
  `align-center` not at all), while the host just raises an inheriting flag,
  `--uxm-editable-cell-outdent: 1`. It is a FLAG, not a length, on purpose:
  `--uxm-editable-cell-text-inset` is declared *by* the cell, so a host computing the length
  itself resolves an undefined var and silently lands on the `9px` fallback — the `small` value,
  4px short at `medium`. Standalone and DataTable cells are untouched (default `0`); a cell that
  isn't on its column's leading edge opts out with `0`.
- **New knob `--uxm-editable-cell-editing-track-floor` — and edit mode no longer overflows a
  fixed-width panel.** Edit mode sizes its internal grid track from invisible width-keeper ghosts
  (`minmax(max-content, 1fr)`) so entering edit mode can't shrink an auto-sized table column. But
  a `max-content` floor means "never narrower than the whole draft on one line", so in a container
  that is merely *narrower* than the draft — any fixed-width panel — the track, and the input
  stretched to it, ran past the cell's own box (281px past a 436px field in a Card; `small` did it
  too wherever the column was narrower than its 320px cap). Capping to the container and preserving
  a `max-content` contribution are contradictory demands on one track, so the floor became a knob
  and the *context* picks: `FormField` sets it to `0` on its control wrapper — **not** on the cell
  via a child selector, so it inherits to an `EditableCell` at any depth, including a wrapped one
  (a labelled field is laid out at a definite width) — while a DataTable leaves the default and
  keeps the anti-jump behaviour unchanged at both sizes. A composition knob like
  `--uxm-editable-cell-text-inset`, not a designer one — deliberately not in the studio registry.
- **Both new knobs are INHERITED, so a component that composes `EditableCell` must re-assert them.**
  `FormField` sets them on its control wrapper precisely so they reach a cell at any depth — which
  means a `DataTable` nested inside that control inherits them too and loses the behaviour it
  depends on (the `max-content` floor is what stops an auto-sized column jumping on edit; the
  outdent would pull the first column off the header grid). `DataTable` now resets both on its own
  root. If you build anything else that renders `EditableCell`s, do the same:
  `--uxm-editable-cell-editing-track-floor: max-content; --uxm-editable-cell-outdent: 0;`.

### New in 4.14.0


- **New `ComponentDef.canvasFill` — a studio-canvas layout flag.** Exported from
  `uxm/studio`. The canvas centres a preview on both axes by default; set `canvasFill: true`
  on a def and it fills the width and top-aligns instead. For gallery/list previews, where
  centring wastes horizontal space and — worse — re-centres vertically as content height changes,
  so filtering a list makes the whole block jump. Optional and additive: every def that omits it
  keeps the exact previous layout.
- **The studio's Icon preview is now the whole set, not one glyph.** It renders every entry in
  `ICONS` as a searchable, labelled grid — each cell shows the real `<Icon>` above its `id`, the
  exact string you pass to `glyph=`, with the human label on `title` and a polite live region
  announcing the filtered count. The `size` / `strokeWidth` / `color` knobs now tune every cell at
  once. Consequently the `glyph` layoutVariant is **gone** from that def: there is no single glyph
  to pick. Nothing about the `Icon` component's own API changed — `glyph`, `size`, `strokeWidth`
  are untouched.
- **Retiring a layoutVariant no longer leaks the old value into saved overrides.**
  `stripVariantKeysFromOverrides` matched loaded keys against the *live* registry, so it stopped
  stripping a key the moment the variant was removed — the persisted value then read as a style
  edit, kept the panel's "has overrides" check true forever, and got emitted as a dead
  `--uxm-{id}-{key}` on every save. It now also matches an append-only `RETIRED_VARIANT_KEYS` map
  (`icon: ['glyph']` is the first entry). Add to that map whenever you delete a `layoutVariant`
  that users could already have selected.

### New in 4.15.0

- **`LifecycleConnector` gained a `dashed-active` state**
  (`LifecycleConnectorState = 'idle' | 'active' | 'dashed' | 'dashed-active'`). A dashed edge shown
  in the active/selected emphasis — accent colour + the `active` stroke width, still dashed — for
  when a future/conditional branch is the selected or hovered one. It reuses the
  `--uxm-lifecycle-connector-active-*` vars (so "active" stays defined once) plus the shared
  `dash-pattern`; additive, the existing `idle`/`active`/`dashed` states are unchanged. The studio
  State picker adds a "Dashed · Active" option. From `./lifecycle-connector`.
- **`LifecycleConnector` gained a choosable `arrowhead`**
  (`LifecycleConnectorArrowhead = 'triangle' | 'line'`, default `'triangle'`). `triangle` = the
  existing filled triangle; `line` = an open two-stroke chevron (`fill: none`, drawn at the
  connector's stroke width), same span and direction. Additive — omitting the prop keeps the
  filled triangle. The studio adds an "Arrowhead" variant (Triangle / Line). From
  `./lifecycle-connector`.

### New in 4.17.0

- **`AppSidebar` gained `autoIconColors`** (`boolean | AppSidebarIconColor[]`, default `false`).
  When on, each nav item's icon tile is auto-assigned a distinct colour from a categorical
  palette, **cycling by position** (unbroken across section boundaries) — a scannable / eye-track
  scheme instead of the monochromatic default. `true` uses the exported
  `DEFAULT_SIDEBAR_ICON_COLORS` (four DS hue pairs — warm / cool / accent / indigo — each clearing
  3:1 non-text contrast in BOTH themes); pass an array of `{ bg, color }` for your own palette.
  Setting **either** `iconColor` or `iconBg` on an item opts it out of auto **entirely** — the
  half you left unset falls to the component default, NOT to the palette — so a pinned colour is
  never spliced onto an auto half picked for a different tile. One item can pin its colour while
  the rest auto-fill. If you supply a custom palette, measure both themes: tile and ink are
  separate tokens that flip independently. New exports:
  `AppSidebarIconColor`, `DEFAULT_SIDEBAR_ICON_COLORS`. Additive — omitting it keeps today's
  monochromatic icons. From `./app-sidebar`.

### New in 4.17.1

- **`Icon` is decorative by default.** Without an explicit `aria-label` it now renders
  `aria-hidden="true"` (no role, no label) instead of auto-applying the registry entry's label —
  which used to leak into every icon+text control's accessible name (the studio's Publish button
  announced as "Cursor Arrow Rays (Publish) Publish", and `getByRole('button', { name })`
  lookups failed on such buttons). Passing `aria-label` switches it to `role="img"` + your
  label; an explicit `aria-hidden` in the spread props still wins. Migration: none for
  icon+text controls (their names just get cleaner) and none for the library's icon-only
  atoms (`IconButton`/`ButtonIcon` require `aria-label` on the control); only a **raw**
  icon-only `<button>` that relied on the inner icon's implicit label must now name itself —
  which it always should have.
- **The input family owns its box model.** `.uxm-input-text`, `.uxm-textarea`,
  `.uxm-select-dropdown`, `.uxm-input-with-icon__input`, `.uxm-search-dropdown__trigger`,
  `.uxm-menu__item` and `.uxm-color-input__channel-field` now declare
  `box-sizing: border-box` themselves — each pairs `width: 100%` with its own padding/border,
  which only adds up under border-box. Hosts with a global reset (modo, the studio's Tailwind
  preflight) see no change; in a reset-less host these fields used to overflow their `Card` /
  panel by padding + border (same fix `LifecycleNodeCard` got in 4.9.0 and `EditableCell` in
  4.13.0). A border-box host baseline is still recommended (see quick-recipes §0).

### New in 4.18.0

- **`Listbox` / `MultiListbox` — `columns?: 1 | 2`.** Wraps a long option list
  into up to two balanced columns to roughly halve the panel height (20 rows → two
  columns of ~10) instead of a deep scroll. Rows keep source order top-to-bottom
  down column one then continue in column two, so arrow-key nav still reads
  naturally. A **max**, not a fixed count — each column keeps a min width
  (`--uxm-listbox-list-column-min-width`, 150px), so a narrow panel falls back to
  one column instead of cramping; widen the panel (wider anchor, or
  `matchAnchorWidth={false}` + `minPanelWidth`) to reveal the second. Works with
  `groupBy` — each header spans full width above its group. Additive, default `1`
  (single column, unchanged). Drives `--uxm-listbox-list-columns` /
  `--uxm-listbox-list-column-min-width` / `--uxm-listbox-list-column-gap`. From `./listbox`.

### New in 4.19.0

- **`Menu` gained a `current` row — context switchers.** Set `current?: boolean` on a
  `MenuItem` and the row marks where the user already IS (the workspace they're in, the
  view they're on): `aria-current="true"`, a trailing ✓, and a heavier label. It
  **composes** rather than excludes — a current row under the keyboard cursor keeps the
  highlight surface and reads as both (the `--current` CSS rule sits before `--active` so
  source order gives the highlight the surface). No colour of its own by design: the tone
  owns colour, `current` owns weight + ✓, so `--uxm-menu-item-color` / the danger tone
  still reach a current row and the ✓ inherits it. Knobs
  `--uxm-menu-item-current-{bg,font-weight}` (defaults `transparent` / `600`), workbench
  Row State gains a **Current** option and a **Shape** picker swaps the live demo between the
  atom's two shapes (row actions / switcher — same knobs and classes either way, only the
  entries differ). Deliberately **not** `role="menuitemradio"` +
  `aria-checked` (a radio set needs `aria-checked` on EVERY sibling, which a flat
  `MenuEntry[]` can't infer — one forgotten `current: false` leaves a lone radio) and not
  `aria-selected` (invalid on `menuitem`). Opening still highlights the FIRST row, not the
  current one — menu semantics, not select semantics. This is why a workspace switcher is a
  `Menu`: switching is an action with side effects, and the panel usually hosts a command
  ("New workspace") that `role="listbox"` cannot legally contain.
- **A `Menu` with a `current` row now opens with NOTHING highlighted.** The `current` row already
  says where you are, so lighting a second row competes with it — and because hover and keyboard
  highlight share one `--active` class, that row is indistinguishable from "your pointer is here".
  Scoped to `current` on purpose: a menu **without** it still lights row one on open exactly as
  before, so **no existing consumer changes behaviour** (none of them pass `current` yet). A
  KEYBOARD open (Enter / Space / ArrowDown on the trigger) still lands on row one either way, or
  ArrowDown-to-open would need a second ArrowDown to enter the list. From "nothing highlighted" the
  first ArrowDown lands on the FIRST row, and Enter / Space is a no-op. Opening never follows
  `current` — even a keyboard-opened switcher starts at row one, not at the current row.
- **`Menu` items gained `iconColor`.** `iconColor?: string` tints ONE row's leading glyph
  inline — for icons carrying *identity* (a workspace's own colour), not decoration. Prefer
  a `var(--color-*)` reference so MODO re-tinting still reaches it; a raw hex is only
  legitimate when the colour is entity DATA from a backend. Being inline it wins over the
  `color: inherit` that active / danger rows apply to the glyph — deliberate, so an identity
  colour survives highlighting, but a `danger` row with `iconColor` keeps that colour
  instead of folding to the danger tone.
- **`Menu` can tie its panel width to the trigger.** `matchAnchorWidth?: boolean | 'min'`
  (default `false`, unchanged behaviour) forwards to `Popover`: `true` makes the panel equal
  to the trigger, `'min'` makes the trigger width a floor it may grow past. Use it for a
  **field-like trigger that displays a value** (a workspace switcher) — the `<select>`
  convention, where the panel reads as a continuation of the control; prefer `'min'` since
  user-authored labels outgrow a fixed width. Never with an icon-only / ⋮ trigger — you'd
  get a 32px panel, which is why the default is `false` and `placement` is `bottom-end`
  (content width, aligned to the trailing edge). ⚠️ Setting it also **drops the default
  160/280 clamp**: `Popover` applies `maxWidth` unconditionally, so keeping 280 would paint
  a panel NARROWER than a trigger wider than 280. Pass `minWidth`/`maxWidth` explicitly for
  bounds.
- **⚠️ `Menu`'s leading-icon default changed colour.** `--uxm-menu-item-icon-color` now
  falls back to `--color-text-strong` instead of `--color-text-subtle`. Subtle measured
  **1.48:1** on the panel in the light theme (2.85:1 dark) — below even the 3:1 non-text
  floor, and in practice fainter than a *disabled* row (`--color-text` × 0.4), so live
  glyphs read as switched off. Strong is 8.86:1 / 11.76:1 and still a clear step below the
  label. **Existing menus change appearance**; set the var back to
  `var(--color-text-subtle)` to keep the old look. The trailing hint moved subtle →
  `--color-text-muted` (2.54:1) in the same pass — knowingly under the 4.5:1 AA text floor,
  a narrow exception because a hint is a redundant shortcut echo the label already
  identifies; the subtitle keeps `--color-text-strong` for exactly the opposite reason.
  Don't unify the two. Hint knobs `--uxm-menu-item-hint-{font-size,color}` are now exposed
  in the workbench behind a **Hints** On/Off variant (off by default: with Subtitles also on
  a row concatenates label + subtitle + hint into one accessible name).

### New in 4.20.0

- **Seven new icons** in the shared glyph set: `play`, `pause`, `calculator`, `paper-clip`,
  `json`, `bot`, `money` — Heroicons-style outlines (Lucide-style `bot`/`json` to match the
  set). They auto-surface in `ICONS` / `ICON_OPTIONS` / `getIcon` and the studio icon grid.
- **`eyedropper` redrawn as an outline — it now responds to `strokeWidth`.** It had shipped as
  a `filled` body glyph, which paints `fill` rather than `stroke`, so the stroke-width knob was
  ignored. Visual weight now tracks the rest of the set.
- **The registry set is currently all-outline** — no glyph sets `filled: true`, so every icon
  responds to `strokeWidth`. The `filled` mode stays as a documented extension point for a
  future glyph that can't be expressed as a stroke (e.g. a solid brand mark).

### New in 4.21.0

- **`FormField` — `--uxm-form-field-side-label-valign`.** New CSS-var knob controlling the
  label's vertical alignment (`align-self`) in `labelPosition="side"`. Default `center` (today's
  look, unchanged); set `start` to top-align the label next to a tall control (radio group /
  checkbox list). Only the label cell moves — the control cell still follows the grid's
  `align-items`. Additive, CSS-only. From `./form-field`.

### New in 4.22.0

- **`TextInput` / `Textarea` — `inputRef` / `textareaRef`.** New prop exposing a handle to
  the underlying `<input>` / `<textarea>`, merged with the atom's internal ref (self-clear still
  works). Reach for it to focus / select / measure / insert-at-caret from a consumer. A plain
  React `ref` on the atom does **not** reach the element (it's consumed by `{...rest}` and
  overridden by the managed ref) — pass `inputRef` / `textareaRef` instead. New `mergeRefs`
  helper (internal `@/helpers`). `InputWithIcon` is unaffected — its `ref` already reaches its
  own `<input>`. From `./input`.

### New in 4.23.0

- **`PropertyField` — themeable label case + value font.** Three new CSS-var knobs:
  `--uxm-property-field-label-transform` (default `uppercase`), `--uxm-property-field-label-tracking`
  (default `0.06em`), `--uxm-property-field-value-font` (default the mono stack). Lets the atom
  drop its uppercase-eyebrow + monospace look for a sentence-case, proportional prose grid without
  hand-rolling `BiField`-style markup. Defaults reproduce today exactly (unset = unchanged). Studio
  exposes two presets — "Label Case" (uppercase → 0.06em tracking / sentence → none+normal) and
  "Value Font" (monospace / proportional). From `./property-field`.

### New in 4.24.0

- **`SidebarNavItem` / `AppSidebar` — persistent `badge` slot.** New `badge?: ReactNode` on
  `SidebarNavItem` (and forwarded via `AppSidebarNavItem.badge`) for an always-visible after-label
  marker — a "configured ✓", count, or pill. Unlike the hover-reveal `trailing` slot it has no
  opacity gate (shows at rest when expanded); it renders before `trailing`, so a row can carry
  both. In `AppSidebar`'s collapsed rail the inline badge is dropped and stands in as a small
  corner **status dot** on the icon tile (via `SidebarNavItem`'s new `statusDot` prop — a `Badge`
  in dot mode), so the "has status" signal survives without cramming the 32×32 tile. Colour via `--uxm-sidebar-nav-item-badge-color` (default
  `--color-text-muted`). Additive; omit it and nothing changes. From `./sidebar-nav-item` /
  `./app-sidebar`. (Also fixed the SidebarNavItem README's stale `--uxm-snavitem-*` icon-var names
  → the real `--uxm-sidebar-nav-item-*`.)

### New in 4.25.0

- **New atom `SidebarNavTrigger` — a rail row that OPENS something rather than navigating to
  it.** A workspace switcher, an account menu, an environment picker. A `<button type="button">`
  extending `ButtonHTMLAttributes`, so a `Menu`'s or `Listbox`'s `triggerProps` spread straight
  onto it (ref + ARIA included). Four optional slots, each a node: `icon` (a bare `Icon` in a
  switcher, an `Avatar` in the account row), `caption` (the small line beside the value —
  `captionPlacement: 'above' | 'below'`, default `above`; above it LABELS the level this control
  changes ("Workspace"), below it QUALIFIES the value ("Tenant owner" under an address). Swapped in
  the MARKUP, not with `column-reverse`, so reading order keeps matching visual order (WCAG 1.3.2)
  and the accessible name follows the row. Uppercase is the default, not the definition —
  `--uxm-sidebar-nav-trigger-caption-text-transform` also takes `none`/`capitalize`/`lowercase`),
  `children` (the value), `trailing` (the chevron — shown as soon as it is passed; no hover-reveal, unlike `SidebarNavItem`'s
  trailing slot). `variant`: `plain` (nothing at rest — the account row) or `outlined` (hairline
  + card surface — the switcher, which stands in a box because it names the level everything below
  it belongs to).
  It draws **no tile** behind the icon: the slot is reserved, sized (a `min`, so an `Avatar` is not
  squeezed) and aligned, and paints nothing. And it reserves nothing it was not given — no icon and
  the text starts at the padding edge, no caption and the value centres, no trailing and there is
  no gap where a chevron would have been.
  Hover and open paint the SAME surface in both variants; `outlined` keeps its neutral border
  throughout. **Open has no prop** — it is read from `[aria-expanded="true"]`, which `Menu` already
  sets. `disabled` dims the row (`--uxm-sidebar-nav-trigger-disabled-opacity`, default 0.45) plus
  `cursor: not-allowed` — dimmed, not recoloured, so a disabled `outlined` trigger stays the same
  box; both the native attribute and `aria-disabled="true"` paint, hover opts out of both, and
  there is no `pointer-events: none` (it would suppress the not-allowed cursor).
  **No `iconColor` prop, on purpose** — the mark is a NODE, so colour it yourself
  (`icon={<Icon glyph="product" style={{ color: workspace.color }} />}`); the wrapper's
  `--uxm-sidebar-nav-trigger-icon-color` default holds until you do. A prop would be a second way
  to do the same thing and would not work for an `Avatar`, which paints itself. This is
  deliberately unlike `MenuItem.iconColor`: there a row is DATA and cannot be handed a
  pre-coloured node.
  Its own atom rather than knobs on `SidebarNavItem`: that one renders an `<a>`, hides `trailing`
  until hover, paints an icon tile and has a single-line label. Vars
  `--uxm-sidebar-nav-trigger-*`. From `./sidebar-nav-trigger`.

### New in 4.26.0

- **`SidebarNavTrigger` gets a collapsed rail mode.** `collapsed?: boolean` (default `false`)
  renders the row for `AppSidebar`'s 64px icon column: a **46px tile**
  (`--uxm-sidebar-nav-trigger-collapsed-size`), `trailing` **dropped** (a chevron does not fit,
  and keeping the node would reserve a gap), and `caption` + `children` kept in the DOM but
  visually clipped — so the button announces **identically** collapsed and expanded. That last
  part is the point: `display: none` on the text would leave a nameless button wherever the mark
  is a decorative `Icon` or an alt-less `Avatar`. Pass `title` too — with the chevron gone, only
  position and the mark still advertise that the row opens something.
  46 deliberately is **not** the 32px the collapsed nav items get: a trigger is not a nav row, and
  at rail width it has lost both chevron and text, so footprint is the only signal of that
  difference left. It is a composition choice too — the tile is a surface **around** the mark, not
  a frame hugging it, so pair it with a 32px mark (`Avatar size="small"`) for ~7px on every side,
  mirroring `SidebarNavItem`'s 32px tile around a smaller icon. **Size the mark for the tile, not
  the tile for the mark.** The tile itself is a **minimum, not a clamp**: a larger mark grows the
  row instead of being clipped. `outlined` keeps its border at this size, since the box is
  then the only thing distinguishing a switcher from a plain account row. It is a **prop, not an
  ancestor selector** on the collapsed sidebar: a trigger sits in a consumer-owned slot, so the
  shell never has its node to rewrite. (Contrast `SidebarNavItem`, which still has no collapsed
  mode of its own — `AppSidebar` composes it directly and drives it with props.)
- **`AppSidebar` gets a `header` slot, and its `footer` survives collapse.** `header?: ReactNode`
  renders at the **head** of the rail — under the brand row, above the nav — into
  `uxm-app-sidebar__lead`. (Not `__header`: that class is already the brand row, and renaming a
  published class for tidiness is a silent break.) This is where a tenant / workspace switcher
  belongs: a control naming the level everything below it sits in has to be above that everything,
  and the footer was previously the only slot, which inverted the hierarchy.
  **Behaviour change, no prop change:** `footer` now renders when `collapsed` is true. It used to
  be dropped, which took the account row and any switcher parked there out of the collapsed rail
  entirely — you could not see which tenant you were in, let alone switch. A footer used for a
  version caption will now show that caption in the 64px rail; swap it on `collapsed`.
  **Both slots hold an opaque node, so the sidebar cannot adapt what is inside** — it can turn an
  item's `badge` into a status dot because it owns the item shape, but it has no handle on a slot.
  The consumer passes `collapsed` into the child and sizes the marks (`Avatar size="small"`, since
  a 40px avatar leaves only 3px of ring in the trigger's 46px collapsed tile). A slot that ignores
  the rail looks right expanded and breaks at 64px.
  Both slots are **flex columns with an 8px gap**, so a slot handed more than one control (a tenant
  switcher over a workspace one) spaces them itself — you pass controls, not a layout. 8px matches
  each slot's padding and the trigger's vertical padding; `--uxm-app-sidebar-{lead,footer}-gap`,
  deliberately not a workbench knob. Side effect in the footer: a bare `<span>` caption becomes a
  flex item and stretches to the slot width (identical for plain text).
  Alignment: **both** slots take the nav's **8px** padding
  (`--uxm-app-sidebar-{lead,footer}-padding`), putting a control's text at 8 + its own 12 = 20px,
  exactly where a `SidebarNavItem` label starts. The footer's old 24px caption inset is gone: it
  put a control at 36px — a visible step against every nav row — and cost it 32px of width, which
  ellipsised a signed-in address for no reason. A caption there shifts 16px left and now aligns
  with the nav labels too. `__lead` imposes no `font-size`/`color`; the footer sets both and drops
  the `font-size` when collapsed.
- **`Avatar` gets a `size` preset.** `size?: 'small' | 'medium'` (default `'medium'`) — 32px / 40px,
  as `.uxm-avatar.uxm-avatar--{size}` double-class rules, same shape as `Tag`. A preset rather than
  "just set the var", because the diameter and the initials are **two independent variables**
  (`--uxm-avatar-size`, `--uxm-avatar-font-size`) that do not scale together: shrink the circle
  alone and the 16px initials stay put. Measured, a two-character run is 22.1px wide at 16px —
  0.55 of a 40px circle, 0.69 of a 32px one, 0.92 of a 24px one (text against the rim). `small`
  pairs 32px with 13px, holding the ratio at 0.57. New vars
  `--uxm-avatar-small-{size,font-size}`; `medium` still reads the original
  `--uxm-avatar-{size,font-size}`, so a consumer or saved brand already setting those is
  untouched. Both presets sit at the same (0,2,0) specificity **including `medium`**, whose
  declarations look like a redundant restatement of the base block — leave medium to the base rule
  and a consumer's `.uxm-avatar { width }` would beat medium while still losing to `--small`.

### New in 4.26.1

- **`AppSidebar`'s collapsed rail now announces status.** The label and the inline `badge` are
  kept in the accessibility tree when collapsed (visually clipped — the SidebarNavTrigger
  recipe) instead of dropped, so a row reads identically in both states ("Inbox 3"); the corner
  status dot stays `aria-hidden`, a sighted-only stand-in backed by the clipped badge text.
  Previously the collapsed row's name was only the `title` attribute and the status was
  invisible to assistive tech. `trailing` is still dropped when collapsed (it's interactive —
  a clipped focusable control would be an invisible tab stop). No API change.

### New in 4.26.2

- **`ToggleSwitch` hover finally paints outside the studio.** The `:hover` rules shipped, but
  every fallback repeated the resting colour, so the compiled CSS changed nothing on hover — the
  workbench only *looked* right because it projects its knob defaults as inline
  `--uxm-toggle-switch-hover-*` vars. The fallbacks now match those registry defaults:
  `--color-text-strong` for the off track (muted measured 2.54:1 on card in light — under the 3:1 UI floor), `--color-accent-bold` for the on track (thumbs stay
  `--color-card`). Hover is also gated on `:not(.uxm-toggle-switch--disabled)` so a disabled
  switch stays inert. Visual change for consumers who never set the vars — that was the bug; a
  saved override still wins. Same trap to watch for elsewhere: a per-state var whose fallback is
  the resting value ships a dead rule.
- **`Checkbox` hover — same fix, same reason.** `hover-unchecked-border` fell back to
  `--color-border` and `hover-checked-bg` / `-border` to `--color-accent`, i.e. the resting
  colours, so hover was invisible in consumer apps. Now `--color-text-strong` for the unchecked
  border and `--color-accent-bold` for the checked fill + border, matching the registry; the
  unchecked box still doesn't fill (the border is the signal) and the glyph still holds
  `--color-text-inverse`, both of which the registry declares that way on purpose. Hover is
  gated on `:not(.uxm-checkbox--disabled)`. The atom's README also claimed there was no visible
  focus ring — there has been one (`--uxm-checkbox-focus-ring`, 2px) for a while.
- **Disabled now actually dims on `Checkbox` / `ToggleSwitch` / `RadioGroup`.** Third instance of
  the same registry-vs-CSS drift: the registry declares `0.4` for all three, while the shipped
  fallbacks were `0.6` (checkbox), `1` (toggle switch — i.e. no dim at all) and `0.6` (radio).
  All three are now `0.4` via `--uxm-{checkbox|toggle-switch|radio-group}-disabled-opacity`.
  `checkbox.scss` used to declare the `--disabled` rule for all three, which the cascade
  defeated: `styles.css` imports it FIRST, so the toggle's own rule won on opacity and
  `.uxm-radio { cursor: pointer }` (radio-group.css, equal specificity, later) won over its
  `not-allowed` — a disabled radio showed a pointer cursor. Each control now owns its
  `--disabled` rule in its own file; only the label row and the visually-hidden `__input` stay
  shared. The `RadioGroup` README claimed the modifier had no bundled dim at all; it has
  shipped one since the shared rule was written. ⚠️ Still drifting
  elsewhere — now CLOSED in this same MR: a scripted registry-vs-CSS diff found 19 drifting
  `disabled-opacity` declarations across 17 atoms (`Button` variants, `Slider`, `BackLink`,
  `InlineAction`, `ButtonWithIcon` at `0.4`; `Link`, `list-item`, `Breadcrumb`, `ButtonGroup`,
  `Disclosure`, `ExplorerListItem`, `ExplorerSection`, `FilterTabs`, `SidebarNavItem`,
  `TabsUnderline`, `ViewSwitcher` at `0.5`), all brought to their registry values.
  `PillSelect` is correct as-is: its registry default is `1` by design. 
- **`RadioGroup` hover — the last of the three small controls.** `hover-unselected-border` fell
  back to `--color-border` and `hover-selected-border` / `hover-dot-color` to `--color-accent`,
  i.e. the resting colours, so hover never painted outside the studio. Now `--color-text-strong`
  for the unselected border and `--color-accent-bold` for the selected border + dot, per the
  registry; the unselected circle still doesn't fill (the border is the signal). Hover is gated
  on `:not(.uxm-radio--disabled)`. `Checkbox`, `ToggleSwitch` and `RadioGroup` now agree:
  strong border / bold accent on hover, 0.4 disabled dim, no hover while disabled.
- **`ToggleSwitch` / `RadioGroup` error messages are styled at all now.** Both `.scss` files
  styled `.uxm--message`, a class nothing in the library renders — the atoms render
  `uxm-{id}__error-message` (FieldError takes it via `className`), like every other input. So
  their message shipped with no colour, no `12px` and no `margin-top`: it inherited the
  surrounding text and sat flush against the control, while the studio's Message / Message Size
  knobs looked live. `Checkbox` had the right selector all along. ⚠️ Separate, still open: a
  SAVED `errorColor` / `errorMessageSize` override still won't reach the message on any atom —
  `generate-css.ts` emits the vars on `.uxm-{id}`, but every atom renders its message as a
  SIBLING of that element, and custom properties only cascade down. The studio preview hides
  this because it puts the vars on an ancestor wrapper.
- **`Tabs` hover paints outside the studio now.** `--uxm-tabs-hover-bg` fell back to
  `transparent` (the tab's own resting background) and `--uxm-tabs-hover-text` to
  `--color-text-muted` (its resting `inactive-text`), so hovering an inactive tab changed
  nothing in a consumer app — the same dead-fallback shape as the small controls, and invisible
  in the workbench because previews project the knob defaults as inline vars. Now
  `--color-surface-alt` and `--color-text`, matching the registry. Visual change for consumers
  who never set the vars; a saved override still wins. The hover/pressed half of the pattern is
  closed too (see the sweep bullets below); the `disabled-opacity` half likewise.
- **Hover/pressed now paint on `FilterTabs`, `ViewSwitcher`, `ButtonGroup`, `Disclosure`,
  `List` and `Button`'s pressed states.** The same registry-vs-CSS diff, run over the state
  knobs of those six, found 16 dead fallbacks (CSS repeating the resting look where the
  registry declares a distinct state value) — hover fills to `--color-surface-alt` with
  full-strength text/icon on the three tab-like atoms and `Disclosure`/`List`; `List`'s
  active row gets the accent-subtle fill + accent-bold text; `ButtonSecondary` pressed
  deepens to a solid accent fill + inverse text, `ButtonTertiary`/`ButtonGhost` pressed get
  their registry surfaces and tones. All fallbacks now equal the registry defaults the studio
  has always previewed. Visual change for consumers that never set the vars; saved overrides
  still win. (`ButtonPrimary`'s hover was already correct — its `color-mix` fallback matches
  the registry.)
- **The dead-fallback class is now closed repo-wide, and a checked-in script guards it.**
  `node scripts/check-state-var-drift.mjs` diffs every registry state knob
  (hover/active/pressed/disabled) against the shipped SCSS fallback, resolving legacy-alias
  chains and `px`-suffixed numerics; it runs green as of this MR. The final sweep closed 11
  more declarations (`disabledText`/`disabledColor` on button-tertiary, sidebar-nav-item,
  explorer-list-item, explorer-section, list-item, disclosure; `list-item.disabledBg`;
  `input-with-icon.hoverBg`; and three that change a **visible aesthetic, flagged for design
  review**: `tabs-underline.barColor` accent-bold → accent, icon-button pressed fill
  surface-alt → surface, `slider.hoverThumbColor` now the registry's accent-bold instead of
  aliasing the resting thumb).
- **Disabled dim now actually paints on 17 more atoms.** A scripted registry-vs-CSS diff of
  every `disabledOpacity` default found 19 drifting `--uxm-*-disabled-opacity` fallbacks
  (`1` in CSS vs `0.4`/`0.5` in the registry) — the whole `Button` family, `Slider`,
  `BackLink`, `InlineAction`, `ButtonWithIcon`, `Link`, `list-item`, `Breadcrumb`,
  `ButtonGroup`, `Disclosure`, `ExplorerListItem`, `ExplorerSection`, `FilterTabs`,
  `SidebarNavItem`, `TabsUnderline`, `ViewSwitcher`. All now match their registry value, so a
  disabled control dims in a bare consumer exactly as the studio always previewed. Visual
  change for consumers that never set the vars; a saved override still wins. `PillSelect`
  deliberately stays flat (`1` — dimming would double-dim its already-muted chips).
- **`Tabs` disabled now dims, and the studio's static Hover/Focus tiles for Tabs paint.** Two
  follow-ups of the same sweep: `--uxm-tabs-disabled-opacity` fell back to `1` against the
  registry's `0.5` (a disabled tab looked enabled in a bare consumer — only the muted text
  hinted), now `0.5`; and `tabs.scss` gained the `--state-hover` / `--state-focus` forced-state
  selectors the preview has always applied (the convention ~15 atoms use), so the workbench's
  static state panel for Tabs shows the real hover/focus look instead of nothing.

### New in 4.27.0

- **Brand Settings — heading typeface + weight.** Typography now has three controls:
  the existing body typeface plus an optional **heading typeface** ("Same as body" by
  default) and **heading weight** (Default / 500 / 600 / 700). They persist as
  `brand.headingFontFamily` / `brand.headingFontWeight` and publish as the global
  `--brand-heading-font` / `--brand-heading-weight`. Six title surfaces consume them
  through the usual two-layer chain — `PageHeader` title, `DetailSection` title,
  `SegmentRow` title, `ErrorPage` code + title, `StatCard` value — each keeping its own
  literal as the last fallback, so **unset is pixel-identical to before** (weight stays
  600, or 700 for `ErrorPage` code and `StatCard` value). The 11px uppercase eyebrows
  (`SectionHeader`, `ExplorerSection`) are deliberately **not** included — a display face
  at that size reads wrong. Each surface also gained a per-instance escape hatch
  (`--uxm-page-header-title-font` / `-title-weight`, etc.) that wins over the brand token.

### New in 4.27.1

- **`Select` now names its own trigger.** `aria-label` reached only the popup panel, so the
  `<div role="combobox">` that actually sits in the tab order announced as an unnamed combobox
  (and being a `div`, it can't be named by a wrapping `<label>` either). Both single and multi
  mode now put it on the trigger. If you relied on the label appearing only on the panel,
  nothing breaks — the panel keeps its name too.
- **`ColorInput`'s Font Size knob works.** It had no `PER_COMPONENT_MAPPING` entry, so a saved
  override emitted a literal `font-size` on the root that the atom's own children always beat —
  the knob was a silent no-op. It now emits `--uxm-color-input-font-size`. A host keeps the
  stale literal until its next Publish (harmless; it never did anything).
- **A numeric `lineHeight` override no longer emits `1.5px`.** `lineHeight` was missing from
  `formatValue`'s unitless list, so any line-height knob would have collapsed every line box.
  Dormant until now — no registry knob used it yet.

### New in 4.28.0

- **Typography roles — per-level headings, base text size, body line height.** Brand Settings
  now edits typography as *roles* rather than one umbrella. The six heading surfaces group into
  **display** (`StatCard` value, `ErrorPage` code), **h1** (`PageHeader` / `ErrorPage` title) and
  **h2** (`DetailSection` / `SegmentRow` title), each with an optional typeface, weight and size
  scale behind a "Fine-tune levels" disclosure. The chain is
  `var(--uxm-<comp>-<prop>, var(--type-<role>-<prop>, var(--brand-heading-<prop>, <literal>)))`,
  so an unset role falls through to the umbrella that shipped in 4.27.0 and the simple case is
  still two dropdowns.
  Sizes multiply instead of substituting:
  `calc(var(--uxm-…-size, 22px) * var(--type-page-title-scale, 1) * var(--type-scale, 1))`. **Keep the
  multiplication OUTSIDE the `var()`** — a scale placed inside the fallback is shadowed the
  moment anything sets the component var (studio previews project knob defaults), and this form
  also lets a per-component size override still respect global density.
  `--type-scale` is the global base-size knob and now reaches **every** font-size in `src/ui`
  (160 wrapped by the sweep + the six heading surfaces). `npm run check:drift` fails if a new
  font-size lands unwrapped — run `node scripts/sweep-type-scale.mjs --write`, or add a
  documented exception to its `SKIP_FORWARDED_PROPS`.
  `--type-body-line-height` drives the three multi-line prose surfaces (`DetailSection` body,
  `ErrorPage` message, `Banner` content) plus a `body` rule emitted **only when the knob is set**
  — the library ships no element-level rules, so an unconditional one would reflow host content.
  Every surface keeps its own literal last, so unset output is pixel-identical (verified).
  ⚠️ Scales are sanitised to plain numbers in range (`safeTypeScale`, 0.5–2): a bad value like
  `abc` or `1.2px` makes the `calc()` invalid at computed-value time, and `font-size` then
  **inherits**, which on `:root` collapses the whole app to the parent size.

### New in 4.28.1

- **Retro-review follow-ups (small, no API change).** Three more `box-sizing: border-box`
  stragglers of the 4.17.1 class: the shared picker "Clear / Clear all" footer option
  (`.uxm-listbox__footer-clear-option` — every picker inherits it), `ConfigComponentRow`, and
  `Modal` (whose border alone pushed ~2px past its size preset in a reset-less host).
  `Icon` treats `aria-label=""` as no name again (stays decorative instead of an unnamed
  `role="img"`). The collapsed sidebar item anchors its clipped label/badge spans with its own
  `position: relative`, completing the SidebarNavTrigger recipe it borrows.

### New in 4.28.2


- **`TimeInput`'s meridiem now scales too.** It was the one font-size the sweep left alone,
  because it is derived (`field size - 2px`) rather than a plain value. The subtraction is now
  parenthesised so the whole expression scales — at 150% the meridiem is 18px against the field's
  21px, keeping the 2px offset proportional instead of letting it shrink away as text grows.
  100% is unchanged at 12px. Every `font-size` in `src/ui` now responds to `--type-scale`.
  The input's right padding reserves room for that suffix, so its meridiem term scales too —
  otherwise "PM" (~30px at 150%) would overlap the typed value inside a fixed 24px reserve. This
  is the one place in the library where spacing reserves room for **text**; the other reserve
  calcs (`DateInput`, `TextInput`/`Textarea`, `EditableCell`) hold room for fixed-size icons and
  clear buttons, which correctly do not scale.

- **Every `font-size` now responds to `--type-scale`.** A scripted sweep wrapped the remaining
  160 declarations as `calc(<existing> * var(--type-scale, 1))` — the multiplication OUTSIDE the
  `var()`, so a projected knob default or a saved per-component override still scales. Unset is
  byte-identical: proved by `scripts/verify-type-scale.mjs`, which compiles every stylesheet
  before and after and asserts each declaration is unchanged or a pure wrap (it also compares its
  own parse count against an independent one and refuses to report on a coverage gap). It reads
  the "before" side from a git ref rather than a stash — `npm run verify:type-scale`, or
  `node scripts/verify-type-scale.mjs v4.28.0` — so it stays reproducible after merge.
  `npm run check:drift` now fails on any unwrapped font-size.
  The sweep reconciles what it classified against an independent count of every `font-size:` in
  the source and aborts on a mismatch, so a declaration it fails to parse can't slip through as
  silently unwrapped. `rem` is a hard error, not a skip — it is root-relative and would ignore the
  knob; use px (which gets wrapped) or `em` (which already scales via the parent).
  Deliberate exclusions: `color-input.scss` forwards a font-size into **another** atom's var
  (`--uxm-select-dropdown-font-size`), so wrapping it too would scale twice — the line-start anchor
  plus a `SKIP_FORWARDED_PROPS` entry keyed by the **property name** keep it out; `em`/`inherit`
  already scale. `time-input.scss` keeps the only hand-written `calc()`.

### New in 4.28.3

- **AA-floored small text under the type scale.** `Menu`'s subtitle (11px) and hint (12px) —
  the two sizes with documented AA reasoning — now floor themselves against a sub-100%
  `--type-scale`: `font-size: max(<floor>, calc(<knob> * var(--type-scale, 1)))`. A compact
  base size shrinks everything else in the menu but not these two; scaling up passes through,
  and the sweep's checker classifies the `max()` shape as already-wrapped (no script change).
  Also: the sweep-exception doc now names the real constant (`SKIP_FORWARDED_PROPS` — the
  previously referenced `SKIP_EXACT` never existed), and both type-scale scripts follow the
  repo's `no-console` disable-with-reason convention (lint is warning-free again).

### New in 4.28.4

- **The Preview & Publish mock now reflects the typography settings.** It hand-rolls its markup,
  so it inherited only the body typeface and was otherwise frozen: per-level roles reached
  nothing, and exactly one of eight measured elements responded to Base text size (a real `Tag`
  atom). Its sizes now carry the same chains the atoms use — role font/weight on the surfaces
  that map to a role (dashboard title → page-title, card headings → section-title, metric values
  → display), `calc(… * var(--type-scale, 1))` everywhere else, and `--type-body-line-height` on
  the one prose block. Derived sizes (`fontSize - 1`) are parenthesised before scaling so the
  offset stays proportional. **If you add markup to this modal, thread the chains** — it is the
  last screen before Publish, so anything hardcoded here quietly misrepresents the brand.

### New in 4.29.0

- **Brand Settings' Typography panel rebuilt on shipped atoms.** It had grown to 14 dropdowns in
  one column (1168px tall) with no hierarchy — and a dropdown is the wrong control for a closed
  set of three or four, costing two interactions to pick from options you cannot see. Now:
  `Tabs` splits Body from Headings (3–5 controls visible instead of 14), `FormField
  labelPosition="side"` puts each label beside its control, and `ButtonGroup` replaces the
  small closed sets so every option is visible in one click. Worst case is 770px, 34% shorter.
  The hand-rolled `Field` wrapper is gone in favour of `FormField`, and the layout uses `Stack` /
  `Cluster` / `ResponsiveGrid` / `Card` rather than raw flex divs.
  ⚠️ **`Select` forwards `style` to its inner combobox, not to the `.uxm-listbox` wrapper.** A
  flex row therefore cannot size Selects — the wrapper stays full-width and they stack. Use
  `ResponsiveGrid` (grid items size the wrappers) for any row of Selects; this is why the
  per-level matrix is a grid.
  ⚠️ **Put a `Tabs` adornment in `TabsOption.icon`, not inside `label`.** Tabs renders the label
  inside `<span class="uxm-tabs__label">` within the `<button>`, and both take phrasing content
  only — a layout wrapper (`Cluster` renders a `<div>`) there is invalid HTML and puts a block
  box inside an inline one. `icon` is rendered as its own sibling span for exactly this.
  ⚠️ **A `ButtonGroup` inside a `FormField` stretches unless you stop it.** The atom is
  `inline-flex` (content-width by design), but `.uxm-form-field__control` is a flex COLUMN whose
  default `align-items: stretch` blows the track out to the full column — leaving a long empty
  run after the last segment. FormField does that deliberately for inputs, which should fill
  their column; a segmented track should not. Fix it with `style={{ alignSelf: 'start' }}` on the
  ButtonGroup — **not** a wrapper element, which would swallow FormField's injected
  `aria-describedby` and silence the hint.

### New in 4.29.1

- **`FormField`'s `hint` is now announced.** It rendered as a bare `<span>` with no association,
  so assistive tech never read it — every hint in every consuming app was decorative. The hint
  now gets an id and the control gets `aria-describedby`. Fixing that alone was not enough: the
  input family (`TextInput`, `Textarea`, `Select`, and the multi variants) spread `{...rest}`
  first and then set `aria-describedby={error ? errorId : undefined}`, which silently **wiped**
  any value the consumer passed. Those four sites now merge instead of replace, consumer ids
  first and the error id last, so a hint and an error are both announced.
  ⚠️ **If you pass `htmlFor`, give the direct child its own `id` too.** FormField injects
  `id={controlId}` into its direct child only when that child declares none — so `htmlFor={x}`
  plus `id={x}` on a control nested deeper puts `x` on two elements. `getElementById` then
  returns the wrapper, `<label for>` resolves to it, and clicking the label stops focusing the
  field (measured). Give the wrapper a distinct id; `htmlFor` still wins for the label.
  ⚠️ **Keep the control as `FormField`'s DIRECT child.** It injects the id and `aria-describedby`
  via `cloneElement`, so a layout wrapper takes them instead and the hint goes unannounced. This
  supersedes the earlier "wrap a `ButtonGroup` in a `Cluster` to stop it stretching" note — use
  `style={{ alignSelf: 'start' }}` on the control itself instead.

### New in 4.30.0

- **Brand Settings' Identity section now uses the shipped atoms.** Its URL fields were raw
  `<input>`s styled by a local `inputStyle()` that hardcoded `borderRadius: 6` / `fontSize: 13`
  and read none of the 26 `--uxm-input-text-*` vars — so the panel that edits the brand did not
  respond to it (measured: frozen at 13px while a real `TextInput` went 14px → 21px under the
  Base text size knob sitting inches away). Now `TextInput` + `ButtonSecondary` + `FormField` +
  `Cluster`, and the three near-identical ~35-line blocks collapse into one `ASSETS`-driven row.
  ⚠️ **`aspect-ratio` cannot derive a flex item's width from a stretched height.** Flex resolves
  main size from content *before* cross-size stretch, so a square box set to `align-self:
  stretch` + `aspect-ratio: 1` collapses (measured 26px wide against a 44px height). Wrapping it
  does **not** help either — the wrapper is then the flex item and its width collapses instead,
  and the child overflows it, silently eating the row's gap (12px → 3px). Give such a box an
  explicit width and let only the height stretch.
  ⚠️ **`Preview` / `PreviewImg` stay hand-rolled on purpose — do not "fix" them to `Thumbnail`.**
  Thumbnail is square-only (`--uxm-thumbnail-size` drives both axes) while the logo frame is
  deliberately 110×32, and it paints `--color-border` rather than the `--color-preview-bg-light`
  / `-dark` backdrop that shows an asset against the *target* theme regardless of the current
  one. They are purpose-built, not replicas.

### New in 4.31.0

- **`SectionHeader` takes a `level` prop (2–6, default 4).** It hardcoded `<h4>`, and its own docs
  asked consumers to "verify it lands at the right depth" without giving them any way to change
  it — so a header under an `<h2>` skipped a level and there was nothing to do about it short of
  abandoning the atom. Styling is identical at every level; the prop only moves the header in the
  document outline. Default is unchanged, so nothing shifts unless you pass it.
- **Brand Settings' Color section now uses the shipped atoms too.** The hex field was a raw
  `<input>` and the reset a raw `<button>` rendering a literal `↺`; they are now `TextInput`
  (`clearable={false}`) and `IconButton` + `Icon glyph="refresh"`. Both are sized down through
  their own component-scoped vars rather than restyled by hand — the row repeats 31 times, so the
  default 14px/10px field would have added ~400px to the list. Measured unchanged at 33px per
  row / 1023px total. `Group` is now `Card` + `SectionHeader` + `Stack`, which completes the
  panel, along with the palette reset becoming the `InlineAction` its own docs cite ("Reset
  section") as the example use. That reset clears only the theme being edited, so it now sits
  beside the "Editing <theme> values" sentence that names its scope rather than beside the
  Light/Dark switcher, and its label says which theme — "Reset all" read as clearing both. Every container in the panel is now `Card` / `Stack` /
  `Cluster`; the only raw primitives left are the hidden `<input type="file">` behind each Upload
  — a mechanism, not a control — and the centering inside `Preview`'s own frame. What stays local
  is `AssetRow` / `TokenRow` (compositions, not replicas) and `Preview` / `PreviewImg` (kept
  deliberately — see above).
  The groups pass `level={3}` so they sit under the shell's `<h2>` without skipping a level.
  ⚠️ `SectionHeader` is tuned for **dense properties panels**, so both its text roles run light
  for a top-level heading: the title falls back to `--color-text-subtle` (#CBD5E1) and the
  subtitle to 10px `--color-text-muted`, sized for terse metadata like "Active value: 600". Used
  as a section heading over prose, set `--uxm-section-header-title-color` and
  `--uxm-section-header-subtitle-size` / `-color` — otherwise the heading nearly disappears and
  readable prose drops to 10px grey.

### New in 4.31.1

- **The `aria-describedby` merge now covers the whole input family.** 4.29.1's fix landed in
  four atoms; `Checkbox`, `NumberInput`, `PillSelect` and `InputWithIcon` still wiped a
  consumer-passed `aria-describedby` with their own error id (a `FormField hint` around them
  was silently unannounced), and `TimeInput` had the REVERSE order — its managed error id was
  set before `...rest`, so an injected hint id clobbered the error link. All five now merge via
  the shared `mergeDescribedBy` helper (moved from `input.tsx` into `@/helpers`, exported for
  atom authors): consumer ids first, the atom's error id last. No API change.

### New in 4.32.0

- **The group-style atoms are hint-associable now.** `RadioGroup`, `ToggleSwitch`,
  `SearchDropdown` and `NumberStepper` gained `id` + `aria-describedby` passthrough — forwarded
  to the atom's focusable/semantic element (the `radiogroup` root, the `<input role="switch">`,
  the combobox trigger, the field wrapper) and merged with the atom's own error-message id via
  the shared `mergeDescribedBy` (consumer ids first). This closes the FormField `hint` gap: the
  injected association no longer gets silently dropped, so a hint around any of the four is
  announced. Additive — both props optional, nothing changes unless passed.

### New in 4.33.0

- **Brand Settings' Identity section gains a "Brand color" knob.** The 90% rebrand is logo +
  icon + one colour + typeface, but that colour lived behind the 31-row expert token list. The
  promoted control follows the asset-row grammar (swatch, hex field, action button) and commits
  EXPLICITLY: a pick or typed hex stages a draft — the swatch previews it — and Apply re-tints the
  whole accent ramp in **both themes**. No confirm modal (the button is the confirmation), where
  the expert list keeps its modal. Undo is "Reset palette", which clears every
  accent-group override in both themes. State is single-source: the expert list shows the same
  overrides with its per-row resets. The base is defined against LIGHT; dark derives by hue
  re-tint (`retintAccentTokens`, shared by both surfaces).
  **Curation lives in the catalog, not the editor:** `ThemeToken` gains `identity?: boolean`,
  set on `Accent`. Promote sparingly — only tokens that FAN OUT (the accent base drives a ramp)
  earn a place; promoting a plain token just relocates a row.

### New in 4.34.0

- **New atoms `CodeEditor` + `CodeBlock` — the developer-tooling code surface.**
  `CodeEditor` is a real `<textarea>`: monospace, `spellCheck`/`autoCorrect`/`autoCapitalize`
  off, `Tab`/`Shift+Tab` indent and outdent (selection-aware, keeps the selection), `Enter`
  auto-indent with an extra level after `{ [ (`, optional `lineNumbers` gutter, `wrap`
  (**mutually exclusive with `lineNumbers`** — a wrapped line spans several rows, so the
  gutter is dropped and a warning logged rather than showing numbers that don't line up),
  `indentSize`, `error`, and a `textareaRef` handle. **Not a keyboard trap** — `Escape` then
  `Tab` moves focus (CodeMirror's convention), any other key re-arms indenting; `onKeyDown`
  runs BEFORE the atom's handling so a consumer can claim ⌘Enter with `preventDefault()`.
  Edits go through `execCommand('insertText')` to keep native undo working.
  `CodeBlock` is the read-only half — a `<pre><code>` for query output / generated payloads /
  SDL dumps, with the same gutter and `wrap`. **NO syntax highlighting** and none possible
  inside a `<textarea>`; that would be a different atom, not a prop.
  Both read ONE var set (`--uxm-code-editor-*`) and `CodeBlock` has no registry entry of its
  own — deliberate, so an output panel can never drift from the query above it. Use
  `<CodeEditor>` instead of `<Textarea className="…mono…">`, which is the hand-roll it replaces.

### New in 4.35.0

- **The dark palette is no longer near-black.** Every dark value in
  `references/design-tokens.md` moved; that table is regenerated from the token
  catalog, so read values from it rather than from memory. The neutral ramp
  lifted to card `#1B1A18` / surface `#232220` / surface-alt `#2A2927` (L* 9 /
  13 / 17, GitHub-dimmed's register) with border `#444240`; `text-muted` and
  `text-subtle` lifted to match, `accent-light` to `#3AA36A` so it clears AA on
  every dark surface, and accent-subtle plus all four semantic bg/border pairs
  lifted enough to KEEP their separation from the now-lighter page. Light mode
  is untouched. `--color-highlight-warm` / `-cool` deliberately did NOT move —
  see the comment in `tokens/index.css` for why (their `on-highlight-*` text
  pairs constrain them from the other side).
  ⚠️ **Upgrading a themed deployment:** Brand Settings saves one override per
  token, so a tenant that pinned some dark tokens keeps them while the rest
  move — a saved near-black card against the new page is a much harder step
  than either palette intends. Nothing detects this automatically; re-check
  saved dark overrides against the new ramp, or clear them to adopt it.

### New in 4.36.0

- **`FileUpload` rows can hand the file back.** A `done` row now renders a trailing
  download control, via either `FileUploadFileMeta.href` (renders `<a href download>`) or
  the new `onOpenFile?(id)` prop (renders a `<button>`). **Pick by whether a browser can
  fetch the URL unauthenticated:** `href` is better where it works — only a real anchor
  gives ⌘/middle-click-to-new-tab, right-click "Save link as" and the native download UI
  — but an anchor navigation carries no `Authorization` header, so token-protected
  storage needs `onOpenFile` plus a `fetch` + blob (revoke the object URL, and pass the
  filename or the file saves as a UUID). Setting both is allowed; `onOpenFile` wins.
  Setting neither renders nothing, so existing consumers are untouched.
  ⚠️ `download` is **ignored cross-origin** — the browser navigates instead of saving.
  The anchor carries `target="_blank"` so that lands in a new tab rather than taking the
  app's; still pass `downloadGlyph="arrow-up-right"` AND `downloadLabel="Open"` so
  neither the icon nor the accessible name promises a save (the glyph alone fixes it for
  sighted users only), or use the blob route. While `disabled` the anchor drops its
  `href` — a greyed-out link that keeps one is still tab-reachable and Enter still
  follows it. New vars: `--uxm-file-upload-download-icon-color` / `-hover-color`.

### New in 4.37.0

- **New `UxmLocaleProvider` — one BCP-47 tag for every `Intl` call in the library.** Mount it
  once at the app root and `Calendar`, `DateInput`, `EditableCell` (via Calendar),
  `CurrencyInput`, and `FileUpload` format in that locale. `Calendar` and `CurrencyInput`
  previously hardcoded `locale = 'en-US'` as a default parameter; they now resolve
  prop → provider → `DEFAULT_UXM_LOCALE` (still `'en-US'`), so an app that mounts no provider
  renders exactly as before. Also exports `useUxmLocale(explicit?)` for the same resolution
  inside a consumer's own component. **It is not an i18n engine** — no catalogue, no runtime;
  translated copy still arrives through each atom's label props.
- **Every user-visible string in `/ui` is now reachable from props.** The library's standing rule
  was already "no user-facing string without an override prop", but ten strings had leaked past
  it. Closed:
  - `FileUpload` — new `labels?: FileUploadLabels` (`uploading`, `uploadFailed`, and the composed
    `uploadProgress(percent, size)` / `removeFile(name)` / `cancelFile(name)`), plus
    `formatSize?: (bytes) => string`.
  - `EditableCell` — new `saveErrorMessage`, `invalidNumberMessage`, `invalidDateMessage`,
    `invalidValueMessage`, joining the existing `requiredMessage`.
  - `DateInput` — new `invalidMessage`, overriding the mask-naming blur message. The exported
    `invalidDateMessage(format)` helper stays as the default.
  - `RangeSlider` — new `startLabel` / `endLabel`, used verbatim for the two thumbs. The old
    `` `${aria-label} (start)` `` composition remains the default.
- **File sizes are `Intl`-formatted.** `FileUpload` rows go through
  `Intl.NumberFormat(locale, { style: 'unit', unit: 'kilobyte', … })` instead of
  `` `${n.toFixed(1)} KB` ``, so both the decimal separator and the unit follow the locale
  (`482,3 кБ` under `uk-UA`, `482,3 ko` under `fr-FR`). ⚠️ **Both the unit and the number shift**
  in the English default: `Intl`'s `kilobyte` is SI (1000 B) while the old formatter divided by
  1024, so the same 482,304-byte file now reads `482.3 kB` where it read `471.0 KB`. Sub-1000
  sizes move from `512 B` to the pluralised `512 bytes` (CLDR's *short* byte form is neither
  short nor pluralised in English, so that tier alone uses `unitDisplay: "long"`). `Intl` has no
  binary unit to switch to — a product that wants `KiB`/`MiB` owns the formatter via
  `formatSize`. A runtime without `style: "unit"` support falls back to the English SI form
  rather than throwing.
- **New atom `LanguageSwitcher` — the one language control the library owns.** Globe + the
  current language's endonym + caret, opening the shared Listbox panel. It is deliberately
  **presentational and data-free**: `locales: string[]`, `value`, `onChange`, and nothing else —
  no query, no context read, no persistence. Where the list comes from and how the choice is
  stored stay the consumer's, which is what lets one component serve every viax surface instead
  of each one forking its own. Two behaviours worth knowing because they are easy to regress:
  it **renders `null`** (not hidden, not disabled) when `locales.length <= 1`, and its labels are
  **endonyms from `Intl.DisplayNames`** resolved on the base subtag — `Deutsch`, not
  `Deutsch (Deutschland)` and not `German` — with the region re-added only where two tags share a
  base language. Pair it with `UxmLocaleProvider`: the switcher picks the tag, the provider pushes
  it into every atom's `Intl` formatting.
- **Composed labels are functions, never prefixes.** Anywhere a name interpolates a value —
  `removeFile(name)`, `uploadProgress(percent, size)`, `BulkActionBar`'s `countLabel(count)` —
  the prop is a callback, because word order and pluralisation around the value are
  language-specific. Follow that shape for any new label prop instead of exposing a prefix string.

### New in 4.37.1

- **Style-contract sweep (no API change).** `Select`'s open chevron and `StatCard`'s
  `down` arrow now rotate via BEM modifiers (`uxm-select-dropdown__trigger-chevron--open`,
  `uxm-stat-card__trend--down .uxm-stat-card__trend-icon`) instead of inline `style`, so a
  consumer stylesheet can restyle them. Two new override hooks:
  `--uxm-toast-close-hover-background-color` (default `color-mix(in srgb, currentColor 10%,
  transparent)` — the old 6 % black wash vanished on dark) and
  `--uxm-date-input-popover-shadow` (default `--shadow-xl`, so the calendar popover now
  follows the theme's shadow scale instead of a fixed light-only literal).

### New in 4.38.0

- **Nine legacy palette names are `@deprecated`** — `--color-cream`, `--color-warm-gray`,
  `--color-ink`, `--color-green`, `--color-mint`, `--color-forest`, `--color-peach`,
  `--color-lavender`, `--color-lime`. They only ever existed inside `tokens.css`'s Tailwind
  `@theme inline` block (invisible to a plain-CSS host) and nothing in the library reads them;
  they are removed in the next major. `references/design-tokens.md` → "Deprecated palette
  names" has the replacement for each. The token catalog (`themeTokens`) is now gated against
  `tokens.css` in CI (`npm run check:tokens`), so a catalog entry and its `:root` / dark
  declaration can no longer drift apart.

### New in 4.39.0

- **`IconButton` gained `variant="filled"`; `ButtonIcon` is deprecated.** `filled` paints exactly
  what `ButtonIcon` painted (40px, `--color-surface-alt` fill, radius 8, accent-subtle hover,
  accent-bold pressed with inverse icon) under its own `--uxm-icon-button-filled-*` vars, and the
  studio themes it as a Variant of Icon Button. `ButtonIcon`, `uxm-button-icon` and
  `--uxm-button-icon-*` keep working until the next major — migrate with
  `<ButtonIcon>` → `<IconButton variant="filled">` (var map in the ButtonIcon README). This is the
  first application of the library's deprecation rule: replacement first, old surface marked
  everywhere, removal only in a major — see `references/component-catalog.md` → "Deprecated".
- **New subpath `uxm/hooks`.** `useDismiss`, `useFocusTrap`, `useFocusOnMount`,
  `useRovingTabIndex`, `useScrollLock`, `usePortal`, `useToastStore` — the behaviour hooks the
  atoms are built on, for hosts composing their own floating layers or keyboard widgets. Pure
  React, typed; see `references/component-catalog.md` → "Hooks".
- `Modal.Header` / `Modal.Body` / `Modal.Footer` take `ref` as a plain prop (React 19) — no API
  change for callers; `ModalSectionProps` is the exported props type of Body/Footer.

### New in 4.41.0

- **`ListItem` gained a `media` leading slot.** The node renders **as-is** — no `IconTile`, no
  accent fill — for a product thumbnail, avatar or bare `<img>`; the row sizes it through
  `--uxm-list-item-media-size` (36px square, studio knob "Media Size"), which it also forwards
  into `--uxm-thumbnail-size` / `--uxm-avatar-size` so those atoms scale with the row instead of
  keeping their own 48/40px default. `icon` is unchanged and still tiles its glyph; `media` wins
  when both are passed. This is the slot to reach for on a click-to-select media row
  (`interactive` + `active` + `media`) instead of hand-wiring a native `<button>` and re-deriving
  hover / focus / `aria-pressed`. ⚠️ The slot is inside the row's `<button>`/`<a>`, so pass
  `alt=""` on media the row's title already names — a described image is concatenated into the
  row's accessible name.


### New in 4.43.1

- **`AppSidebar`'s mobile drawer actually works now.** The component always rendered the
  drawer markup (`--mobile-open`, `__mobile-backdrop`) and `AppTopBar` always showed its
  hamburger below 768px, but `app-sidebar.scss` shipped no rules for any of it — so on a narrow
  viewport the 256px rail stayed in flow, pushed the page sideways, and the hamburger appeared
  dead. The CSS now ships: below 768px the rail is `position: fixed` and closed at
  `translateX(-100%)` + `visibility: hidden` (so it is not a stray tab stop), `--mobile-open` slides it in over a `--backdrop-color` scrim at
  `--z-drawer` (40, under Dialog's 60), and at 768px+ the backdrop is hidden. **Consumers need
  no code change** — wiring `mobileOpen` / `onMobileClose` (as the props always documented) is
  enough. Honours `prefers-reduced-motion`.


### New in 4.43.2

- **`DataTable` stacked rows fill their card.** In stacked mode (`@container (max-width: 480px)`)
  the `tbody` kept its default `table-row-group` while everything around it went to `display:
  block`, so the browser wrapped it in an anonymous min-content `table` box and each "full-width"
  card rendered at a fraction of its container (318px table, 81px row). No consumer change needed.
- **`PageHeader` wraps its actions instead of crushing the title.** The row was `nowrap` with
  `flex-shrink: 0` actions and a `min-width: 0` body, so a narrow container squeezed the title and
  meta to a sliver — 244px tall at 343px wide. It now wraps, with a `--uxm-page-header-body-min`
  (10rem) floor on the body; the same header is 122px. Width-driven rather than a breakpoint, so a
  header docked in a narrow flexpane at desktop width degrades the same way. Wide layouts unchanged.

### New in 4.44.0

- **`List` gained `variant="plain"`.** The container was an unconditional card — background,
  border, radius, `overflow: hidden` — which is right on a page ground and wrong for a list
  already inside a surface (flexpane body, card body, disclosure section), where it reads as a
  card inside a card. `plain` removes all four, so a consumer stops undoing the atom's structural
  paint from outside. Purely subtractive: no new token, no colour, no change to any row rule or
  `--uxm-list-item-*` knob. `overflow` goes `visible` with it: there is no radius left to clip to,
  and the clip's only other effect is to crop — and un-hit-test — anything a row hangs outside the
  container box.

### New in 4.45.0

- **The button family declares `ref`.** `IconButton` and `ButtonPrimary` / `Secondary` /
  `Tertiary` / `Ghost` / `Danger` now type their props as `ComponentPropsWithRef<'button'>` and
  place the ref on the element. React 19 already passed `ref` through the rest spread, so this
  changes no runtime behaviour for existing call sites — what it fixes is the TYPE surface:
  `<IconButton ref={…}>` was a TS2322, which is what stopped the buttons being used directly as
  `HoverTooltip` / `Popover` anchors (both position against a ref on their child) and forced a
  wrapper element around each one. No `forwardRef` — 4.39 moved `Modal` the other way, off
  `forwardRef` and onto React 19 ref props.

### New in 4.46.0

- **`RadioGroup` gained `variant="card"` (+ `indicator`).** Options could only ever be a
  `[circle] label` row, so a *visual* single-select — a layout picker, plan tiers, theme swatches —
  had to be hand-wired from clickable `Card`s, which throws away `role="radiogroup"`,
  `aria-checked` and arrow-key selection. `card` renders each option as a selectable tile: the
  option's `children` fill the body, the selected state is an accent frame, and the circle is
  hidden (`indicator="corner"` keeps it, pinned to the tile's top-right). It is a presentation
  change only — the control underneath is the same native radio group, so the a11y comes free.
  The frame reads the row's own `--uxm-radio-group-*` colours, so the two presentations cannot
  drift; the new `--uxm-radio-card-*` knobs are geometry and surface only.

### New in 4.47.0

- **New: `MenuButton`** — the labelled dropdown button, i.e. `Menu` with a shipped `Button*` as
  its trigger, the chevron, the ARIA and the trigger ref already wired. `Menu` stays
  trigger-agnostic (`renderTrigger` is still required and unchanged) — this is the shorthand for
  the one shape every app was re-deriving, chevron and `triggerProps` plumbing included.
  `variant` picks the button (`secondary` default), `icon` adds a leading glyph, `chevron={false}`
  drops the affordance, `placement` / `aria-label` / `disabled` forward to `Menu`. A composition,
  not a new visual primitive: the trigger is a real `Button*`, the panel a real `Menu`, and both
  are themed by those atoms' own vars — including the icon/label/chevron spacing, which stays the
  button's own `--uxm-button-{variant}-gap`; `MenuButton` adds only the chevron rotation. Anything it does not expose (controlled `open`, `matchAnchorWidth`, a bespoke
  trigger, panel styling) is the signal to use `Menu` + `renderTrigger` directly.

### New in 4.48.0

- **`ListItem` gained a selectable (multi-select) mode.** `selected` / `onSelectedChange` render
  the row as a `<label>` around a real checkbox, so activating anywhere on the row toggles it —
  the "tick several, then commit" shape (product pickers, recipients, file lists) that could not
  use the atom at all, since `active` + `aria-pressed` is a toggle BUTTON, the wrong semantic for
  one member of a checkable set. Mutually exclusive with `interactive` / `href` (selectable wins,
  dev warning). Composes with `media` / `value` / `trailing`: leading order is checkbox → media →
  content → trailing. The checkbox is `Checkbox`'s own classes rather than a nested `<Checkbox>`
  — that component is itself a `<label>`, and a label inside the row label is invalid HTML — so
  it re-tints with the checkbox's knobs and adds no theming variable of its own.

### New in 4.48.4

- **Light-theme text ramp repaired, and `--color-accent-subtle` put back in the emerald
  family.** `--color-text-muted` was `#9CA3AF` — 2.37:1 on `--color-surface` and 2.54:1 on
  `--color-card`, under even the 3:1 floor, so every secondary string in the library failed
  AA on light. It is now `#6E6A64` (5.02:1 / 5.37:1). `--color-text-subtle` was worse at
  1.39:1 / 1.48:1 and is now `#8A857D` (3.25 on `--color-surface-alt`, 3.42 surface, 3.66
  card) — enough for separators, idle strokes and disabled marks, deliberately still short
  of the 4.5:1 text floor. Note several atoms do still paint real text with it (section
  titles, group headers, placeholders); that is a pre-existing 1.4.3 failure this change
  improves but does not close. Both are now WARM neutrals (hue ~36), matching the surfaces they sit on
  (`--color-surface` is hue 30, `--color-border` 60) instead of the cool blue-greys
  (218 / 213) they were, which read as borrowed from another palette. Separately,
  `--color-accent-subtle`
  was `#E6FFD1`, a hue-93 yellow-green among an emerald scale (147 / 151 / 156), which made the
  `PageHeader` / `TypeOverviewCard` / `ErrorPage` icon tiles read acidic under their forest
  glyph (the bare `IconTile` default is `--color-surface-alt`, not this); it is `#E2F3E8`
  (hue 141), and the glyph keeps AA on it at 5.16:1. **Dark theme is untouched.** Dark muted and the accent pair already passed; dark subtle sits right at the 3:1 non-text floor (3.12 surface / 3.41 card, but 2.85 on surface-alt), so it is no worse than before but is not clean either.
  Consequences worth knowing: this retires several documented AA *exceptions* (the Menu hint,
  the SidebarNavTrigger caption) whose rationales are rewritten in the same change, and the
  lifecycle connector's idle and dashed strokes clear the 3:1 UI floor for the first time.
  Nothing changes shape or spacing; every affected surface is a colour.

### New in 4.49.0

- **Two canvas marks are deliberately below the 3:1 non-text floor in light, and one of them
  is now the quietest thing in its own atom.** `LifecycleConnector`'s active stroke and
  `TimelineEntry`'s dot both paint plain `--color-accent`: 1.93:1 on `--color-surface` and
  2.06:1 on `--color-card`. Since the light-theme token repair raised `--color-text-subtle`
  to 3.42 / 3.66, each is *quieter than its own idle state* — an active edge is told apart by
  hue and by width (2px vs 1.5px), and a live dot by hue alone. This is a design call to keep
  the brand green on the emphasised state, not an oversight. Where the mark is the only signal
  of state, set `--uxm-lifecycle-connector-active-color` / `--uxm-timeline-entry-dot-color` to
  `var(--color-accent-bold)` (5.56:1 / 5.94:1). Note the studio's TimelineEntry knob defaults
  to `accent-bold`, so the editor shows a darker dot than a bare consumer render.

### New in 4.49.1

- **The `sparkle` icon is two sparks.** It shipped as a single four-point star — only one of
  Heroicons' three `sparkles` subpaths was ever copied in, leaving an empty lower-right. It is
  now a large spark plus a smaller one (61%) in that corner. **Anything rendering
  `glyph="sparkle"` changes appearance**; the id is unchanged and `strokeWidth` still drives
  both sparks together. One caveat: `strokeWidth` does not scale with the shape, so at heavy
  strokes on small sizes the smaller spark closes up — at 12px with `strokeWidth={2}` it reads
  as a dot rather than a star. It is clear at 18–20px with the 1.5–1.75 range.

- **CDN `latest/` path** — every release now also syncs the CDN bundles to
  `https://uxm.viax.io/latest/…` (`no-cache`). Demos only; pin `https://uxm.viax.io/<version>/…`
  anywhere else, and never put SRI on a `latest/` URL. See `references/quick-recipes.md` → recipe 18.

### New in 4.49.2

- **A published stacking scale (`--z-*`), and a supported way to put a popover above a
  dialog.** `Popover` defaults to `z-index: 50`, below `Dialog` (60), so a `Select` or
  `Menu` opened inside a dialog painted behind the backdrop — both portal to `<body>`, so
  nothing but `z-index` separates them. The tiers are now declared on `:where(:root)`:
  `--z-panel` 40, `--z-drawer` 40, `--z-dialog` 60, `--z-toast` 80, `--z-popover` 90.
  **Nothing changes by default** — every value is the fallback the components already
  used, `Popover` still reads `var(--uxm-popover-z-index, 50)`, and zero specificity keeps
  your own `--z-dialog` / `--z-toast` / `--z-drawer` declarations winning as before (an
  `@layer` declaration is the exception — set these outside a layer). Opt in with
  `:where(:root) { --uxm-popover-z-index: var(--z-popover); }`, which replaces a
  hand-rolled `--uxm-popover-z-index: 120`. `--z-popover` sits above `--z-toast` on
  purpose, so a toast cannot cover a list the user is reading; swapping 120 for it is
  equivalent unless your app stacks something between 91 and 120. `--z-panel` is
  reserved: nothing in the library reads it.

- **CDN `latest/` — production stance clarified.** `latest/` is used in demos; production use
  needs further research and a careful rollout (the CDN edge currently caches it ~5 min despite
  `no-cache`). Until then pin `https://uxm.viax.io/<version>/…` in anything you hand to a
  consumer. See `references/quick-recipes.md` → recipe 18.

### New in 4.50.0

- **19 admin-UI glyphs, and a supported way to add your own.** The set grows 72 → 91.
  Thirteen are Heroicons 24/outline like everything already in it: `arrows-up-down`,
  `archive-box`, `no-symbol`, `book-open`, `x-circle`, `key`,
  `arrow-right-start-on-rectangle`, `paper-airplane`, `server`, `shield-exclamation`,
  `shield-check`, `wrench`, `document-text`. Six are **house-drawn**, because Heroicons has
  no equivalent and the nearest candidates mean something else: `activity`, `dot-circle`,
  `coins`, `git-fork`, `plug`, `webhook`. Those follow the same house rules (24×24 box, round
  caps/joins, stroke inherited not baked in, geometry 3 units clear of the edge) but read
  slightly lighter than true Heroicons — **do not regenerate them from an upstream package,
  there is none.** Their circle centres and radii sit on 0.375, the half-step of the 0.75 grid
  Heroicons snaps to; the tangent points where a connector meets a circle in `coins` and
  `webhook` are computed, not snapped, because snapping detaches the line from the circle.
  Ids follow the Heroicons convention the set already
  uses rather than another library's naming — so lucide's `circle-dot` is `dot-circle`,
  matching the existing `x-circle` / `check-circle` pattern. Names from other sets live in a
  new optional **`IconDef.keywords`**, so "ban", "send", "log out", "scroll-text" or
  "shield-alert" all find the right glyph without the label pretending to be a keyword list.
  Matching runs through one exported predicate, **`matchesIconQuery(def, query)`**, shared by
  the preview grid and the studio picker; `SearchDropdownOption` gained a matching
  `keywords?: string[]` that its default filter reads, so synonyms reach that picker too. New API: `registerIcons(defs)` adds or replaces at
  runtime and returns the replacement count, `ICON_OPTIONS` is kept in sync by it instead of
  being a one-shot `.map()` that went stale the moment anything extended the set, and
  `ICON_IDS` / `IconName` give a literal union. **Nothing is removed or renamed**; `glyph` is
  typed `IconName | (string & {})`, so the union drives autocomplete while any string — a
  computed name, or an id registered at runtime — still compiles.

- **Documented the AA gap on small labels, and the one-liner that closes it.** `Listbox`
  group headers (10px) and `SectionHeader` titles (11px) default to `--color-text-subtle`,
  which is 3.66:1 on card in light and 3.41:1 in dark — under the 4.5:1 text floor, and at
  that size the large-text exemption does not apply. **No default changed**: both already
  have knobs, so an app clears AA today with
  `--uxm-listbox-group-header-color: var(--color-text-muted)` and
  `--uxm-section-header-title-color: var(--color-text-strong)`. Use `strong` for the section
  title specifically — its subtitle already defaults to muted, so putting the title there
  too makes the two identical. Darkening the defaults is still open, and is a major-release
  decision because it shifts every listbox and settings panel.

### New in 4.51.0

- **A sort-state icon family that holds one box: `sort-none`, `sort-asc`, `sort-desc`.**
  All three are the same frame — three bars left, one shaft right — with only the
  arrowheads differing, so the path-geometry (centre-line) box is identical in every
  state (x 3..21, y 4.5..19.5), and the stroke adds the same margin to each. A table
  header toggling between them keeps one footprint and one visual weight. That is what the previous pattern could not do: swapping `arrow-up` (ink 15
  wide) for `arrows-up-down` (18 wide) changed the mark's weight mid-column. Note the
  *layout* box was never the problem — `<Icon>` always renders `width`/`height` = `size`
  on a fixed 24×24 viewBox, so no glyph swap can reflow text; it is the ink that jumped.
  The bars stay constant across the three deliberately: which bar order means "ascending"
  is a convention icon sets disagree on, so the arrowhead carries the direction and the
  bars only say "a list under a sort". `tests/icon.test.tsx` parses the paths and pins
  the three boxes as equal, so the guarantee cannot quietly rot. Replaces the
  three-way `active ? (asc ? 'arrow-up' : 'arrow-down') : 'arrows-up-down'` conditional
  consumers were writing.

### New in 4.52.0

- **The studio takes an account menu, matching modo's.** New optional
  **`UxmApp` prop `account`** (`StudioAccount`: `name`, `email`, `role?`, `realm?`,
  `initials?`, `onSignOut?`). Pass it and the canvas top bar grows an avatar → menu
  (non-actionable identity header, **Account settings**, **Log out**) plus an account
  settings pane; omit it and the header is byte-for-byte what it was. The studio has no
  session and never fetches one — the host owns auth, so it owns this data. `Log out`
  renders only when `onSignOut` is given, and initials derive from `name` unless passed.
  The pane is composed from shipped atoms exactly as modo composes its own —
  `SideFlexpane` inside `Dialog` (which brings the backdrop, scroll lock, focus trap,
  Escape and outside-click), sections as `Disclosure` — with **Profile** (name, copyable
  email + `mailto:`, role, realm; optional rows omitted rather than rendered empty) and
  **Appearance**.
- **Studio theme gains an `auto` mode.** `useUxm()` now also returns **`themeMode`**
  (`'light' | 'dark' | 'auto'`) and **`setThemeMode`**; `auto` resolves by time of day
  (06:00–18:00 light, else dark), the same split modo uses. **`theme` is unchanged** and
  still `'light' | 'dark'` — the resolved value, so nothing branching on it breaks. The
  mode is what's stored, and a tab left open re-resolves on its own: a timer fires at the
  next 06:00/18:00 boundary, re-armed on `visibilitychange` because a background tab's
  timer can be throttled past it. The canvas keeps its light/dark `IconButton` as the
  quick toggle. **Appearance is omitted when `embed` is set** — an embedded host mounts
  no `ThemeSync`, so the control would change nothing.

### New in 4.53.0

- **`UxmApp` takes a `locale` prop** — translates the studio's own chrome (sidebar,
  canvas, properties panel, component names, knob labels). Ten languages ship — de · es · fr · it · ja · nl · pl · pt-BR · tr · uk.
  The host resolves
  the user's language and passes the BCP-47 tag down; the library never resolves it itself. An
  unshipped tag degrades to its base language and then to English. This does **not** translate
  the atoms' label props in a consuming app — those stay that app's job, via
  `UxmLocaleProvider` for formatting and each component's `*Label` props for copy.
  `import { STUDIO_LOCALES } from '@viax.io/uxm/studio/i18n'` lists what ships.

### New in 4.54.0

- **`DataTable` sorts, in either of the two shapes consumers actually need.** Opt in per column
  with **`sortKey`** (separate from `key`, because the column you show and the field you sort by
  often differ), then pick a mode on the table: **`onSortChange`** renders a `<button>` for
  in-page state, or **`sortHref`** renders an `<a href>` for sort that lives in the URL — which
  is what keeps a list linkable, the back button working and a server-paged table renderable on
  the server. A `<button>` can do none of that, which is why both ship. `sortHref` wins if both
  are passed. **`sort`** is controlled: the table never sorts `rows` and holds no sort state.
  **`firstSortDirection`** (default `'asc'`) sets which way the first click goes — set `'desc'`
  on dates and amounts, or the column opens on the oldest/smallest row. The `<th>` carries
  `aria-sort` (`none` on the other sortable columns — valid and harmless, since `none` is ARIA's
  default); the glyph is the 4.51.0 `sort-*` family, so the header keeps its weight as it
  toggles. Fully opt-in — a column without `sortKey` renders exactly as before, no control and
  no `aria-sort`.
  **Two things to know.** `renderSortLink` lets a client-side router own link mode's anchor; the
  default is a plain `<a href>`, which is a full document load per click in a Next / React Router
  app. And **sorting disappears in stacked mode** — below a 480px container the `<thead>` is
  hidden, taking the controls and `aria-sort` with it, so a phone-width list needs another way to
  sort. Set `sortLabel` whenever `header` is not plain text, or the control has no accessible
  name. New knobs: `--uxm-data-table-sort-color` / `-hover-color` / `-active-color` /
  `-focus-color` / `-icon-color`.

### New in 4.55.0

- **`DataTable` sizes its own columns, labels them, and can mark a row active.** All opt-in.
  **`column.width`** takes a share (`'34%'`) or pixels (`120`), and declaring one on ANY column
  switches that table to `table-layout: fixed` — which is what makes a width hold, since auto
  layout drops it the moment content is wider. A table where nobody declares a width keeps auto
  layout exactly as before; this is deliberately not a default change. **`column.className`**
  lands on the `<th>` AND every `<td>` in the column. Together these replace reaching into
  `.uxm-data-table__th:nth-child(n)` from a consumer stylesheet, which is what viax-modo's
  pricing breakdown was doing. **`column.label`** is the column's plain-text name for places a
  `ReactNode` header cannot reach — the stacked-mode `data-label`, and the sort control's
  accessible name whenever it says something the visible header does not (`header: 'Amt'`,
  `label: 'Amount due'`) — defaulting to `header` when it is a string; a JSX header used to produce
  cells with no stacked-mode label at all. **`activeRowId`** sets `aria-current="true"` plus an
  accent rail and tint on the matching row (rail as well as tint, because colour alone is not a
  sole cue), and **`rowProps`** merges arbitrary attributes onto the `<tr>` — the `id` a deep
  link needs. New knobs: `--uxm-data-table-row-active-bg` / `-rail` / `-hover-bg`.

### New in 4.56.0

- **`DataTable` scrolls horizontally, pins columns, and shows where the edges are.** New
  **`column.sticky`** (`'start'` | `'end'`) pins a data column and **`stickyActions`** pins the
  generated `rowActions` column (which has no `column` object to carry `sticky`); **`scrollable`**
  puts the table in its own horizontal scroller, and `sticky` implies it, because pinning only
  means something against a scroll. The scroller is a **focusable `role="region"`** named by
  **`scrollLabel`** — a scroll container reachable only by pointer fails 2.1.1. Scroll shadows
  and a pair of arrow buttons appear only while there is somewhere to scroll, driven by the
  same measured state so they cannot disagree; the arrows move ~80% of a viewport, respect
  `prefers-reduced-motion`, flip direction in RTL, take their names from **`scrollArrowLabel`**,
  and stay mounted as `aria-disabled` at the ends rather than unmounting under the user's focus.
  **Three things that bite.** Scrollable tables switch to `border-collapse: separate` (with
  collapsed borders the border belongs to the TABLE, so a pinned cell scrolls out from under
  its own rules in Chrome and Safari) — scoped, so every other table keeps what it had. **One
  sticky column per side**: offsetting a second needs the first measured, and a wrong offset
  overlaps columns rather than degrading. And **none of it applies in stacked mode**, where
  there is no horizontal axis. New CSS-only knobs (not studio controls, since they are
  composite shadow values rather than colours): `--uxm-data-table-scroll-shadow` / `-shadow-end`
  / `-arrow-bg` / `-arrow-shadow` / `-focus-color`.

### New in 4.56.2

- **`DataTable`'s card mode actually applies now.** Below a 480px container the cell reset was
  declared BEFORE the table-mode rules it overrides, at the same specificity, so source order
  killed it — silently, and for longer than the one line that was reported. Measured in a
  browser: stacked cells kept the full 12px table padding instead of `4px 0`, kept a border
  under every cell, and right/centre columns never reset to left. The card-mode block now sits
  last in the stylesheet, where it wins; the density presets are `(0,2,0)` and beat it wherever
  it sits, so compact and relaxed get their own matching reset. Tests pin both.
  **Stacked rendering visibly changes** — tighter cells, no per-cell rules, left alignment, and
  the actions cell is now a full-width block (trailing-aligned) rather than a 1% sliver. Table
  mode is byte-for-byte unchanged (verified across 84 computed properties at 800px), but a
  consumer who compensated with their own stacked CSS should re-check.
  **Not changed:** `--uxm-data-table-row-hover-bg` still defaults to `--color-surface-alt`,
  which is the same token the header band uses — so a hovered row reads as the header colour.
  `var(--color-surface)` is the better value and the knob already offers it, but moving the
  default is a visible change for every existing table, so not something a patch does silently.
  Which release it belongs in is a maintainer call. Documented in the component README.

### New in 4.57.0

- **`AppSidebar` `collapsedFlyout`** — opt-in: in the collapsed rail, hovering or focusing an icon shows its label in a pill flyout (the shipped `Tooltip`, portalled, `aria-hidden`) instead of the native `title`. Knobs: `--uxm-app-sidebar-flyout-{offset,border-radius,z-index}`.

### New in 4.58.0

- **`--font-weight-strong`** — one global knob for the library's "strong" weight
  (default `600`, unchanged). The atoms that hard-coded `font-weight: 600` now read
  `var(--font-weight-strong, 600)`, and the 600-default weight knobs (buttons, avatar, badge
  count, breadcrumb current, explorer section, form-field overline, menu current row, section
  header) fall back to it. Set `:root { --font-weight-strong: 500; }` to cap the UI at medium.
  Heading roles keep `--brand-heading-weight`. See `references/design-tokens.md` → Typography.

### New in 4.58.1

- **`AppSidebar` `collapsedFlyout`: `Escape` dismisses the flyout** (WCAG 1.4.13),
  even when only the pointer is hovering. Also documented: the flyout is portalled to `<body>`,
  so its `--uxm-app-sidebar-flyout-*` / `--uxm-tooltip-*` knobs must be set at `:root`/`body` —
  declared on the sidebar element they never reach it.

### New in 4.58.2

- **`AppSidebar` `collapsedFlyout`: no flyout on touch, no stale pill.** Hover is
  now read from pointer events and touch is ignored; focus opens the flyout only when it is
  `:focus-visible` (keyboard), so a tap no longer leaves the pill stuck on screen. Expanding the
  rail drops an open flyout, so it can't reappear at the old position on the next collapse.

### New in 4.59.0

- **Studio: `--font-weight-strong` gets a Brand Settings control.** Typography → Body
  → **Strong weight** (Default / 500 / 600 / 700) saves `brand.strongFontWeight`, and
  `generateOverridesCss` emits it as `--font-weight-strong` on `:root` — so the library's
  non-heading "strong" weight (buttons, active tabs, table headers, panel titles) can now be
  set from the studio instead of only in host CSS. Unset emits nothing; the atoms keep `600`.

### New in 4.60.0

- **`--font-weight-medium`** — the companion of `--font-weight-strong` for the
  library's medium (`500`) weight. Every atom that hard-coded `font-weight: 500` now reads
  `var(--font-weight-medium, 500)`, and the 500-default weight knobs (links, tabs, filter tabs,
  tags, chips, form-field label, breadcrumb links, sidebar nav item, ghost button, …) fall back to
  it. Undeclared by the library, so nothing changes until a host sets it. To lighten the whole UI
  while keeping its two-step hierarchy: `:root { --font-weight-strong: 500; --font-weight-medium: 400; }`.
  See `references/design-tokens.md` → Typography.

### New in 4.61.0

- **Studio: `--font-weight-medium` gets a Brand Settings control.** Typography →
  Body → **Medium weight** (Default / 400 / 500 / 600), right under Strong weight, saves
  `brand.mediumFontWeight`, and `generateOverridesCss` emits it as `--font-weight-medium` on
  `:root`. Its set is one step lower than strong's (no 700, which would invert the hierarchy
  against the default 600). Lighten the whole UI from the studio with Strong 500 + Medium 400.
  Unset emits nothing; the atoms keep `500`.

### New in 4.62.0

- **`LifecycleNodeCard` gained a `meta` slot** — optional `ReactNode` rendered as
  its own muted, wrapping flex row under the title, inside the card body, so a
  canvas node can carry participants / counts / a status line without folding
  them into `title` (where they inherit the title's typography and its one-line
  overflow clip). Knobs: `--uxm-lifecycle-node-card-meta-size` (`12px`) and
  `--uxm-lifecycle-node-card-meta-gap` (`4px`, the space above the row). Adding
  `meta` grows the card by the row's own height **plus** that gap, so a canvas
  keying connector geometry off `min-height` must allow for both. The region is
  never `overflow: hidden`, so ring and focus shadows inside it are not clipped.
  Omitting `meta` renders the DOM the card always had.

### New in 4.62.1

- **`LifecycleNodeCard` `meta`: wraps, and an empty conditional no longer paints**.
  Two fixes to the 4.62.0 slot. (1) The row is `flex-wrap: wrap`: non-shrinking
  content (an avatar stack — avatars are `flex-shrink: 0`) used to leave the card
  through the visible overflow and run under the trailing badge; it now wraps and
  grows the card, which is what the slot always claimed. A single item wider than
  the row still overflows — wrapping is between items, not inside them. (2) `meta`
  and `badge` are gated on what React actually renders, so `meta={cond && <X/>}`
  (which evaluates to `false`) no longer emits an empty region carrying its own
  margin; `0` still renders, since `badge={0}` is an action count. A nested
  `MetaRow` now also inherits the card's `meta-size` knob.

### New in 4.63.0

- **`LifecycleZoomControl` grew the editing shape** — all opt-in behind
  handlers, so a read-only canvas keeps the DOM and the look it had: `onValueChange`
  turns the percentage into a typed field (Enter commits, Escape reverts, blur
  commits, focus selects), `presets` + `onFit` add a `▾` menu whose current preset
  carries `aria-current`, and `trailing` adds a hairline plus a slot for the minimap
  toggle. Strings are props; `formatPreset(percent)` is a callback, not a suffix.
  New knobs: `--uxm-lifecycle-zoom-divider-height` (`18px`) and
  `--uxm-lifecycle-zoom-focus-ring` (`--color-accent`). **The control clamps
  nothing**: `onValueChange` reports what was typed, you clamp and feed `value`
  back, and the field snaps to your clamped number even when `value` itself did not
  change. The entry is parsed rather than digit-filtered (`62.5` and `62,5` are
  62.5, fullwidth `１２５` is 125, a minus survives for your clamp), Escape is
  stopped only while an edit is in flight so it never closes an enclosing dialog
  by surprise, an IME composition keeps its own Enter and Escape, and `presets`
  renders nothing without `onValueChange` — rows that close the menu and do
  nothing are worse than no menu.

### New in 4.64.0

- **New atom: `RangeBar`** — a display-only interval on a shared
  track: one segment at an arbitrary offset, optionally open-ended at either end.
  It is what to reach for when a range does not start at 0, where `ProgressBar`
  cannot help and `RangeSlider` is the wrong thing entirely (an input, with a
  thumb and `role="slider"`). `value: [number, number]` over a `[min, max]`
  domain, `openStart`/`openEnd` to fade an unbounded edge, `type` from the `Tag`
  vocabulary. It clamps both ends, normalises an inverted interval and survives a
  degenerate domain rather than emitting `NaN%`. It renders no text — pass
  `title`/`aria-label` — and takes `role="img"` only when named, since a name on
  a role-less div is dropped by screen readers. Knobs:
  `--uxm-range-bar-{height,radius,track-color,fill-color,min-width}` — three of
  those knob names are real CSS properties, so the atom carries a
  PER_COMPONENT_MAPPING entry rather than relying on the kebab fallback.

### New in 4.65.0

- **Studio: built-in language switcher when the host passes no `locale`**.
  `<UxmApp />` without `locale` starts in English and shows a `LanguageSwitcher` in the canvas
  top bar listing every shipped studio locale; the pick is kept in memory for the session only.
  Pass `locale` to own the language yourself — the switcher then does not render. Switching no
  longer remounts the workbench (selection and unsaved edits survive). In the sidebar,
  **Language Switcher** moved from the App category to Inputs.

### New in 4.66.0

- **`LifecycleNodeCard` gained an `icon` prop** — optional `ReactNode` that
  replaces the kind's glyph inside the icon tile, for a node the four kinds don't name
  (an execution model on a model canvas). Kind, label and colours are unchanged; recolour
  the tile with `--kind-icon-bg` / `--kind-icon-color`. Pass
  `<Icon glyph="…" size={14} strokeWidth={1.5} />` to match the built-in glyphs. Unset (or
  rendering nothing) keeps the kind's glyph, so existing cards are untouched.

### New in 4.67.0

- **`AppSidebar`: `--uxm-app-sidebar-nav-padding-top`** (default `8px`, so nothing moves) — the
  space above the first nav section. Set it to start the sections level with the page content's
  first line, e.g. `24px` under a `32px` content padding (less the heading's own `8px`). Sides and
  bottom stay `8px` so the header/footer slots still align with the nav rows. Studio knob: Nav Top
  Padding. Replaces a consumer reaching into `.uxm-app-sidebar__nav`.
- **`AppSidebar`: `--uxm-app-sidebar-header-height`** — the brand (logo) row's height (the
  `__header` element, not the `header` prop's slot). It now **follows `--uxm-app-top-bar-height`**
  when unset (default `64px`), so a shell that thins its top bar at `:root` keeps the logo level
  with the bar — ⚠️ if you set `--uxm-app-top-bar-height` at `:root`, the logo row now matches it.
  Studio knob: Logo Row Height.

### New in 4.68.0

- **Editable columns: per-row options, and options that show but refuse**.
  Two additive gaps closed for field-mapping grids. `DataTable`'s
  `column.editorOptions` now takes `EditableCellOption[]` **or** `(row) => EditableCellOption[]`,
  for a column whose choices differ row to row (type-compatible sources only, or
  nothing another row has claimed). It runs on every render for every
  EDITABLE row — a closed cell needs the list to resolve its label, and a row
  `isEditable` excludes never calls it — and is deliberately NOT cached, since a
  correct key would have to cover everything the function closes over. Keep the
  row's own current value in its list and ENABLED (reason in the label): a value
  missing from its list survives as a stand-in row but shows as its raw id, and a
  disabled one cannot be unticked in a multiselect.
  `EditableCellOption` gained `disabled?: boolean`: the option renders greyed
  out, is skipped by arrow-key navigation and commits nothing on click, in both
  the select and multiselect panels. Use it where the option's absence would
  confuse, and leave the option out otherwise; the reason goes in `label`, since
  the atom ships no words of its own. `isItemDisabled` already covered both
  `Listbox` panels; the one `Listbox` change is the empty-state fix below. One caveat worth passing on: a disabled row
  inherits the shared `--uxm-listbox-option-disabled-opacity` (0.4), which
  measures 2.46:1 on a LIGHT panel (dark clears 3:1 at 3.60:1) — allowed (1.4.3 exempts inactive controls)
  but hard to read, so raise that knob when the label carries a reason the user
  is meant to read (0.55 → 3.78:1, 0.65 → 5.19:1). The default is shared
  library-wide and deliberately untouched.
  Two fixes came out of reviewing this: `Listbox`'s empty state now means
  "nothing to show" rather than "nothing pickable" (an all-disabled list, or a
  search narrowed to only disabled matches, used to render `No matches` and hide
  every option — which defeats the point of a disabled option), and a
  select/multiselect cell keeps a committed value its option list does not
  contain, as a plain stand-in row, instead of silently dropping it on the next
  commit.

### New in 4.68.1

- **`LifecycleZoomControl`: the `%` sits beside the number.** The editable value is right-aligned
  against its `%`, and the cell keeps the read-only shape's 10px end padding, so the `%` no longer
  sits on the divider; the field is sized for three digits (34px). Visual only — no API or knob
  change.

### New in 4.69.0

- **The AA fix for small labels is now reachable everywhere**. Seven
  atoms default a 10–11px label to `--color-text-subtle`, a **3:1** token, which
  misses 1.4.3 in both themes. The defaults stay put — darkening them moves every
  listbox and settings panel, a major-release decision — but two of the seven had
  no knob at all, so an app could not fix them without overriding the global token
  and dragging every separator and disabled mark with it. They have one now:
  `--uxm-search-dropdown-option-meta-color` and
  `--uxm-timeline-entry-trailing-color`, both defaulting to exactly what they
  painted before, so nothing moves until a consumer opts in. The copy-paste fix is
  in `references/design-tokens.md` → "Small labels that fail AA".
  `--uxm-calendar-today-button-disabled-color` went in with them: WCAG exempts an
  inactive control, but Constitution I wants the knob anyway, and with it there
  is no bare subtle-token text declaration left — which let the gate below drop
  its exemption list entirely.

  `tests/subtle-text-reachable.test.ts` now enforces the promise: any `color` or
  `-webkit-text-fill-color` reading the subtle token without a knob fails the
  suite, with no selector classifier to get wrong. It also snapshots the 27
  declarations that default to the token (25 text `color`s, 2 non-text), sorted and whitespace-normalised, so
  moving a rule is not a diff and a flipped default is. Worth knowing when
  reading the AA table: its headline figures are on `--color-card`; dark on
  `--color-surface-alt` is 2.85:1, below even the 3:1 floor the token exists
  for.

### New in 4.70.0

- **New atom: `ExpandableText`** — display-only long text for side
  panes and detail views: wraps in full up to `lines` lines (default 4), then
  clamps behind a "Show more" / "Show less" link. The link renders only when the
  collapsed text actually overflows (measured, `ResizeObserver`-re-measured) or
  while expanded, so short text shows nothing extra. `expanded` /
  `defaultExpanded` / `onExpandedChange`, and `moreLabel` / `lessLabel` — the
  atom ships no message catalogue, so the two labels are the app's copy (English
  defaults). `white-space: pre-wrap` keeps paragraph breaks. The toggle reads as
  an accent link flush with the text, not a bordered button. Knobs:
  `--uxm-expandable-text-{color,font-size,line-height,gap,toggle-color,toggle-hover-color,toggle-font-size,toggle-font-weight,toggle-gap,toggle-padding-y,toggle-radius,focus-ring}`.

- **`EditableCell type="textarea"`** — the multi-line sibling of
  `text`, for a description or note in a form / side-pane row (not a `DataTable`
  cell: a table row must not grow). The display wraps in full and clamps to
  `lines` (default 4) behind the same Show more / Show less toggle as
  `ExpandableText` — `lines`, `moreLabel`, `lessLabel` are the new props, the
  labels English by default like every other label on the cell. The editor is the
  library's `Textarea`, sized to its content (3–10 lines, then it scrolls):
  `Enter` inserts a newline, `Cmd/Ctrl+Enter` commits, `Escape` cancels (and does
  not also dismiss a surrounding pane), blur commits; `validate`, `required`,
  async `onCommit` and the error banner are unchanged. The caret lands at the end,
  not select-all. The toggle is a sibling of the edit button — a button cannot
  nest in a button. Also: `Textarea` now keeps a caller-supplied `aria-invalid`
  when it has no `error` message (it used to overwrite it with `undefined`).
  New knobs: `--uxm-editable-cell-textarea-{line-height,min-lines,max-lines,gap}`.

### New in 4.70.1

- **`EditableCell` leaves IME keys alone** — while an IME is composing,
  Enter (confirm the candidate) and Escape (dismiss the candidate window) no longer
  commit or cancel the cell. Most visible on `type="textarea"`, where Escape used to
  discard the whole draft; no API change.

### New in 4.70.2

- **Docs: keep a row's own value enabled** — the 4.68.0 notes, the `DataTable`
  README and its catalog row told per-row `editorOptions` to *disable* a row's own current
  value when the rule excludes it. That makes it sticky: a disabled row is inert, so a
  multiselect can only drop it via "Clear all". Corrected everywhere to "keep it enabled,
  reason in the label". Also documented on `Listbox`: a panel whose options are all disabled
  shows them rather than `emptyState` (the 4.68.0 fix). No code change.

- **`LifecycleZoomControl`: the value field grows with the font** — its width
  is now `calc(3ch + 10px)` instead of a fixed 34px, so "150" no longer clips once
  `--uxm-lifecycle-zoom-font-size` or `--type-scale` is raised (it did from 16px). About
  35px at the 13px default; no API or knob change.

### New in 4.70.3

- **Studio: the AppSidebar logo row follows the top bar in the preview too** —
  the preview always projected `--uxm-app-sidebar-header-height` (64px), so the documented
  fallback to `--uxm-app-top-bar-height` never ran in the workbench. It is now projected
  only once the knob is moved off its default. Studio-only; the atom is unchanged.

### New in 4.70.4

- **`EditableCell type="textarea"`: keyboard and screen-reader fixes** — the
  cell's `aria-label` now also names the edit-mode textarea (it had no accessible name), and
  ending an edit with Cmd/Ctrl+Enter or Escape returns focus to the cell's edit button
  instead of dropping it to `<body>`. Ending by blur leaves focus where the user moved it.
  No API change.

### New in 4.70.5

- **Docs corrections from the 4.68–4.70 review** — no code change.
  `EditableCell`'s disabled-option contrast table now has its dark figures (0.55 → 5.62:1,
  0.65 → 7.35:1) and a second table for a disabled row that is also **selected** (1.74:1 in
  light at the default, 2.64:1 even at 0.65). The 4.69.0 note and `design-tokens.md` said
  the subtle-text snapshot pins 25 declarations; it pins 27 (25 text, 2 non-text). The 4.70.0
  `ExpandableText` knob list was missing `toggle-padding-y`, `toggle-radius` and `focus-ring`.

- **`EditableCell` `text` / `number`: the same keyboard and screen-reader fixes as
  `textarea`** — the cell's `aria-label` now also names the edit-mode input,
  and committing with Enter or cancelling with Escape returns focus to the cell's button
  instead of dropping it to `<body>`. Ending by blur leaves focus where the user moved it.
  `select` / `multiselect` already behaved (the `Listbox` trigger stays mounted). No API
  change.

### New in 4.70.6

- **`Listbox` / `MultiListbox`: disabled options are reachable by keyboard** —
  arrows, Home and End now land on a disabled row (WAI-ARIA APG keeps disabled options
  focusable), so keyboard and screen-reader users hear it and the reason in its label; Enter
  and click still refuse it. Reaches every picker built on `Listbox`, `EditableCell`
  `select` / `multiselect` included. Two ARIA fixes came with it: the `listbox` role moved
  from the floating panel to the list inside it (the panel also holds the search row, which
  a listbox may not own — axe `aria-required-children`), and a non-searchable panel now sets
  `aria-activedescendant` on the focused list, where AT used to announce nothing as you
  arrowed. No API change.

### New in 4.70.7

- **Checkbox's resting Studio knobs now paint the real atom.** Default › Unchecked / Checked
  Background, Border and Check Glyph emit `--uxm-checkbox-unchecked-bg` / `-unchecked-border` /
  `-checked-bg` / `-checked-border` / `-check-glyph-color`, which only the `Listbox` marker used to
  read; `checkbox.scss` reads them now, falling back through the older `-border-color` /
  `-check-color`, so existing overrides keep working and defaults are unchanged. A themed
  unchecked background or glyph holds under the pointer; hover otherwise keeps the registry's
  own hover defaults, so a themed `-checked-bg` / `-checked-border` still deepens to
  `--color-accent-bold` and a themed `-unchecked-border` still goes `--color-text-strong` —
  theme hover with `-hover-checked-bg` / `-hover-checked-border` / `-hover-unchecked-border`.
  The `Listbox` marker honours the older names too.

### New in 4.71.0

- **`PageHeader`: the title keeps its own line height, and the tile's glyph has a knob**.
  The title read no `line-height`, so a theme's body line height
  (`brand.bodyLineHeight` → `body { line-height }`) reached it: at 1.6 a 39px title stood in a
  62px line box, and since the row is top-aligned the icon tile sat ~9px above the letters. It
  now reads `--uxm-page-header-title-line-height` (default `normal`; Studio knob **Title Line
  Height**, a select of `normal` plus ratios), so the tile stays level with the title whatever
  the body uses — that 39px title's box becomes 47.5px, 1.8px off a 44px tile. **An unthemed
  header is unchanged**: `normal` is what the title already resolved to wherever the host set no
  line height (27px at the stock 22px Inter title, before and after). What changes is a line
  height inherited from ANY ancestor — Tailwind's preflight on `html`, an app shell's own rule,
  or one set on the `PageHeader` root — which gave a 33px box at 1.5 and no longer reaches the
  title; multi-line titles tighten too. Set the knob to get a taller box back (the picker offers
  ratios to 1.5; the variable takes any value). The glyph inside
  the tile was stuck at `IconTile`'s 14px however large **Icon
  Size** made the tile; `--uxm-page-header-icon-glyph-size` (Studio knob **Icon Glyph Size**)
  sizes it, falling back to the global `--uxm-icon-tile-icon-size` and then 14px, so a theme
  that sized it through the `icon-tile` knob keeps that. The Studio preview now renders the real
  atom (its hand-rolled glyph was 55% of the tile, not the 14px an app gets). Additive: two new
  `--uxm-*` knobs, and a header that inherits no line height renders identically.

### New in 4.71.1

- **`InputWithIcon`: Icon Size sizes the glyph, not just its padding**.
  `--uxm-input-with-icon-icon-size` (Studio knob **Icon Size**, 16px) used to feed only the
  left-padding calc, so the README's own `icon={<Icon glyph="search" />}` drew `Icon`'s 24px
  default in a 16px slot, and every app passed `size={16}` by hand. Any `<svg>` in the slot is
  now sized to the variable, which **wins over an explicit `size`**: the glyph and the room kept
  for it can't drift apart. Pass the `Icon` without a `size`. A call site that passed `size={16}`
  renders identically; one that passed 14 or 15 now draws 16px (set the variable to keep the
  smaller glyph — the padding follows it). The global `.uxm-input-with-icon__icon svg` clamp this
  skill used to recommend can go. `DateInput`, `TimeInput` and `PasswordInput` already sized
  their glyph from their own `iconSize`; no change there.

### New in 4.72.0

- **`ButtonGroup`: Border Radius rounds the real atom.** Studio's **Border Radius**
  knob emits `--uxm-button-group-border-radius`, but `button-group.scss` hard-coded `8px` and
  never read it, so a saved radius changed nothing, in Studio or in an app. The root now reads
  the variable (default `8px`, so an unthemed group is unchanged), and the first and last items
  round their outer corners to match, so a keyboard focus ring on an end item follows the curve
  instead of losing its corners to the clip. A theme that saved a radius now gets it.

### New in 4.73.0

- **CDN: the studio ships as `uxm-studio.esm.js`** — `UxmApp` and the rest of
  `@viax.io/uxm/studio` for a page that already has React 19, plus `uxm-studio.css` and one
  lazily loaded `chunks/<locale>-<hash>.js` per studio locale. It imports the components from the
  sibling `./uxm.esm.js` instead of carrying its own copy, so host and studio share one locale
  context and one toast store: map `@viax.io/uxm/ui` to the `uxm.esm.js` of the **same** version
  folder, and load the studio from a versioned path, never `latest/` (a release removes the
  previous chunks there). `uxm.esm.js` also exports `VERSION` now — CDN-only, for hosts with no
  `package.json` to read. Recipe 18 has the import map.

### New in 4.74.0

- **A Placeholder colour knob on every text-entry field**. `TextInput`, `Textarea`, `Select`,
  `InputWithIcon`, `PasswordInput`, `DateInput`, `TimeInput`, `NumberInput`, `CurrencyInput`,
  `PhoneInput` and `CodeEditor` read `--uxm-<id>-placeholder-color` (Studio knob **Placeholder**,
  Default state), and `SearchDropdown` reads `--uxm-search-dropdown-trigger-placeholder-color`.
  All default to `--color-text-muted`, so set one on a dark or brand-coloured field (a search box
  in a dark top bar) instead of overriding `::placeholder` in app CSS. ⚠️ `InputWithIcon`,
  `PasswordInput`, `DateInput` and `TimeInput` had no placeholder rule and painted the browser's
  grey (#757575 in Chrome); they now paint `--color-text-muted`, a little darker in light
  (#6E6A64, 5.37:1 on card) and lighter in dark (#A3A3A3, 6.89:1), like the rest of the input
  family. **The new default does NOT rescue a themed dark field** — `#6E6A64` is 1.36:1 on a blue
  `#2B54A0` search and 2.46:1 on a dark grey `#303030`, slightly worse than the browser grey was.
  Setting the knob is what fixes those, which is the point of the change.

  Two more things to know when upgrading. The library rule is `.<class>::placeholder` at (0,1,1),
  so a host workaround written as a bare `::placeholder` or `input::placeholder` no longer wins —
  set the variable instead (a class-qualified host rule still ties and wins on source order). And
  on a host that ships Tailwind's preflight, those four fields previously inherited its
  `color-mix(in oklab, currentcolor 50%, transparent)`, which tracked each field's own text colour
  and stayed legible on any background; they now pin to the token like every other field.

### New in 4.75.0

- **`ButtonWithIcon`'s shape and type knobs reach the atom.** Border Radius, Padding X / Y,
  Font Size, Font Weight and Icon Size emitted `--uxm-button-with-icon-*` variables that
  `button-with-icon.scss` never read — it hard-coded `4px`, `8px 12px`, `13px` and the medium
  weight, and nothing sized the glyph. Six of its twenty knobs were dead; the thirteen colour
  state knobs (twelve colours plus Disabled Opacity) and Icon Gap always worked. Its preview
  painted all six inline (and passed `size` to the `Icon`), so every slider moved in Studio and no
  app ever changed. Two registry defaults that had never painted were corrected to match the
  stylesheet (Border Radius 8 → 4, Icon Size 16 → 15, the size all 28 consumer call sites pass).

  **An unthemed button renders identically** — each fallback is the value that shipped — but two
  groups do see a change on upgrade. A **saved theme** that set any of the six already emitted the
  variable (`generateOverridesCss` has always written them); it was inert and now paints, so check
  a published config for `button-with-icon` overrides before rolling out. And a **call site passing
  an `Icon` size other than 15** now draws 15px, because the slot sizes any `<svg>` in it the way
  `InputWithIcon` does — set the variable instead. Every svg in the slot is squared to that size,
  so a composite mark needs its own dimensions.

### New in 4.76.0

- **Two glyphs, and a keyword is now a name you can render by.** `scroll-text` (a scroll,
  distinct from `document-text`'s page) and `dot-circle-solid` (`dot-circle`'s ring with a
  filled centre, for a live or active state) join the registry. The bigger change is
  `getIcon`: it falls back to a glyph's `keywords` when no id matches, so `<Icon
  glyph="ban" />` draws `no-symbol`, `"send"` draws `paper-airplane`, `"circle-dot"` draws
  `dot-circle`. Most of the registry's keywords resolved to nothing before — `Icon` renders
  `null` on a miss, so they were invisible with no error — including most of the "exists under
  another name" aliases the catalog advertises. **Not all of them**: `log-out` and `archive`
  are advertised but are nobody's keyword, so they still resolve to nothing. An exact id still
  wins, and each keyword belongs to exactly one glyph (pinned by a test), so the fallback is
  single-valued.

  Worth knowing if you pass a **data-driven** name: the keyword set includes ordinary words
  (`error`, `status`, `active`, `live`, `order`, `host`, `notes`), so `glyph={item.status}`
  can now draw a glyph where it drew nothing. Adding a glyph whose **id** equals an existing
  keyword also repoints that alias — `scroll-text` was `document-text`'s keyword before it
  became an id.

### New in 4.77.0

- **`DataTable` rows with `onRowClick` are reachable from the keyboard.** The `<tr>` carried a
  click handler and nothing else — no `tabIndex`, no `onKeyDown`, no focus style — so a row that
  opens a detail pane could only be used with a pointer (**WCAG 2.1.1, Level A**). It now takes
  `tabIndex={0}`, activates on `Enter` / `Space`, and shows a ring from the new
  `--uxm-data-table-row-focus-color` (Studio knob **Row Focus Ring**). A table with no
  `onRowClick` is unchanged and stays out of the tab order. The key has to land on the row
  itself, so `Enter` on a cell's button or editable cell stays that control's; `rowProps`
  composes, with your `onKeyDown` first and `preventDefault()` cancelling the activation, and
  your `tabIndex` overriding the default. **Each row is its own tab stop**, so a long table is a
  long tab sequence; a roving scheme (one stop, arrow keys) is the APG grid answer and is not
  built in — `rowProps` returning `tabIndex: -1` is the hook for one.

- **`DataTable`'s horizontal scroll arrows now appear only when the table can actually scroll.**
  They were keyed off configuration rather than measurement, so *any* `sticky` column mounted two
  permanently inert buttons — and two dead tab stops — over a table that fits. If you assert on
  those buttons, a test against a narrow fixture that no longer overflows will stop finding them.
  At either end of a real scroll both arrows still stay mounted and go `aria-disabled`, unchanged.

### New in 4.77.1

- **A `Tooltip` rendered by a `Popover` now points its arrow at the anchor, not at the middle of
  the bubble.** It was a CSS constant (`left: 50%`), while `HoverTooltip` aligns the panel
  `*-start` — so the arrow missed the trigger's centre by `(panelWidth - anchorWidth) / 2`, and
  `truncatedOnly` means the bubble is wider than its anchor essentially every time it opens. On
  a 182px table cell with a 579px tooltip the arrow sat **199px off, clear of the cell
  entirely**. `Popover` now publishes the anchor's centre relative to the panel, and the arrow
  follows it through the horizontal viewport clamp as well. So this shows up anywhere a
  `HoverTooltip` opens: `DataTable`'s `maxWidth` cells, the `EditableCell` variants that
  truncate (text, date and select — *not* textarea, which has no hover tooltip), and anything
  you wrap in one yourself. The rule is scoped to the panel's **direct child**, so a `Tooltip`
  you position yourself, or one nested deeper inside some other panel, still sits at 50%
  exactly as before; `AppSidebar` passes `showArrow={false}` and is untouched either way. No new
  props and no new public knobs.

### New in 4.78.0

- **`DataTable` can stack into cards at a wider container than 480px.** `stackAt={640 |
  768 | 960}` moves the threshold; `480` stays the default and emits no class, so a table
  that doesn't set it is unchanged. Use it when the table's slot is narrow for its content
  — a side panel, a dashboard column — remembering the measurement is the table's **own
  container**, not the viewport, so the same table can stack in a 600px panel and stay a
  table full-bleed on the same screen. It is a prop, not a CSS knob, because a container
  query cannot read a custom property (the condition parses and then never matches), which
  is also why the accepted values are a closed set.
  Studio exposes it as the Data Table's "Stack Into Cards" layout variant — the only way
  to reach the stacked layout there, since the canvas never narrows to 480px on its own.

### New in 4.79.0

- **A `link` glyph.** Heroicons' chain link, for a "Copy link" action or anything that is a URL —
  until now the nearest was `copy`, which reads as "duplicate". `chain`, `hyperlink`, `url` and
  `permalink` resolve to it as keywords.

### New in 4.80.0

- **A `target` glyph.** House-drawn rings and a centre dot with an arrow landed in it, for
  "reached" or "committed" (e.g. a value committed at a lifecycle step). `bullseye`, `goal`, `aim`,
  `hit` and `commit` resolve to it.

### New in 4.80.2

- **`DataTable` stacked cards label the actions cell with `actionsColumnLabel`** — it was a
  hard-coded English "Actions", so a translated table showed English on every card. Pass
  `actionsColumnLabel` in your language and both the header's accessible name and the card label follow.

### New in 4.80.4

- **Escape closes one floating layer, not every open one.** A `Popover`, `Select`, `Menu` or
  any other `useDismiss` layer opened inside a `Dialog` now takes Escape on its own and leaves
  the dialog open; a second Escape closes the dialog. Before this, both fired — each layer put
  its own listener on `document`, where `stopPropagation()` cannot order them. Affects every
  atom built on `Popover` or `Listbox` — `Select` (so `Input` with options),
  `SearchDropdown`, `Menu`, `MenuButton`, `PillSelect`, `LanguageSwitcher`, and the pickers of
  `ColorInput`, `CurrencyInput`, `PhoneInput`, `TimeInput` and `EditableCell` — and needs no
  change in consuming code. Two atoms keep their own `document` listener and so are NOT in the
  stack: `DateInput`'s calendar, and `AppSidebar`'s flyout, which deliberately lets an
  enclosing dialog have the key too (WCAG 1.4.13). The topmost layer is the
  innermost by `refs` containment, then the most recently enabled; `closeOnEscape: false` keeps
  a layer out of it so the key falls through. Outside clicks are untouched.

### New in 4.80.5

- **`--color-accent-subtle` is softer: `#E2F3E8` → `#ECF8F0`** (light theme only; dark
  stays `#1A4A2C`). Icon tiles (PageHeader, TypeOverviewCard, ErrorPage), selected
  options, chips and accent tags read lighter on white cards. `--color-accent-bold` on it
  is 5.45:1.

### New in 4.81.0

- **`DataTable` cards can have a shape, not just labelled cells.** `column.stackedRole`
  (`'title' | 'field' | 'actions' | 'hidden'`) turns a stacked row into a card with a title,
  labelled fields and an actions footer — for a table of six columns, which otherwise stacks
  into a column of labels. Opt-in twice: the layout applies only once some column names a
  role, and naming one switches the whole table (unnamed columns become fields), so a card is
  never half one shape and half the other. A `field` renders a real `<dl><dt>/<dd>` rather
  than the decorative `content: attr(data-label)` pseudo — stacked mode hides the `<thead>`,
  so without it a screen reader meets a column of bare values. One `dl` per cell, because a
  container query means one DOM serves both layouts and a `dl` cannot wrap `<td>`s. The
  actions footer is visual: the row IS the card, so its cell is inside the row's activation
  target. The `rowActions` kebab stops propagation itself; a column you mark `actions` does
  NOT, so a button in it fires `onRowClick` too unless you stop it — true of any cell, and
  unchanged by the footer framing. An `actions` column and a kebab share one divider, and an
  empty footer is dropped. A field whose `header` is not a string needs `column.label` or it
  renders unlabelled. Eight `--uxm-data-table-stacked-*` knobs; Studio exposes it as the
  "Card Shape" variant.

### New in 4.82.0

- **`DataTable` can send the horizontal scroller back to the start when the rows change.**
  `scrollResetKey` — any string; when it changes, the scroller returns to its start edge.
  Opt-in: without it the position is kept, which is what the table has always done. A scrolled
  table that swaps its rows for a filter or a sort otherwise leaves the reader mid-table on
  records they have not seen, because the scroller is the same element across the change and
  nothing resets it. Derive the key from what caused the swap
  (`` `${query}|${sort.key}|${sort.direction}` ``). It is a key rather than a watch on `rows`
  because only the caller knows whether new rows replace the old ones or continue them —
  "load more" keeps the same key and keeps the position. The reset is FORCED instant — setting
  `scrollLeft` honours the computed `scroll-behavior`, so the table pins `auto` for the write
  and restores it, which is what leaves `prefers-reduced-motion` nothing to reduce. It goes to
  the start edge in RTL too, in engines on the current CSSOM View spec (Chrome 85+, Safari 14+,
  Firefox). Unsetting the key does not reset. No new CSS and no new knobs.

### New in 4.83.0

- `SearchDropdownOption.description` — an optional second line under the option's label,
  smaller and muted (a readable name over its code: "Autoship quote" / `AutoshipQuote`).
  Shown in the row and under the selected value in the trigger; matched by the search.
  Knobs `--uxm-search-dropdown-option-description-size` (11px) and `-color`
  (`--color-text-muted`).

### New in 4.84.0

- **`DataTable` scroll arrows can move off the pinned columns, and hide until they are needed.**
  `scrollArrows` (`'always' | 'hover' | 'none'`). By default the arrows sit 4px inside the
  table's edges, which puts them ON TOP of a pinned column rather than at the edges of the area
  that scrolls — measured: a 32px arrow entirely inside a 180px pinned column, and the end arrow
  inside the 56px actions column, clipping a kebab. All three values inset the arrows past the
  pins; `'hover'` also shows them only while the table is hovered or focused, HIDES them at an
  end instead of dimming, and renders nothing under `(hover: none)` where swiping is the
  interaction. **The placement rides on the prop** — insetting moves the arrows in every table
  that pins, so a table passing nothing is untouched, and it becomes the default in the next
  major. Pin widths are measured (a `ResizeObserver` on the sticky header cells), because
  `column.width` may be a percentage, absent, or `1%`. The hidden state uses `visibility`, not
  opacity alone, so the control leaves the tab order. Knobs
  `--uxm-data-table-scroll-arrow-{inset,transition}`; Studio exposes it as "Scroll Arrows".

### New in 4.85.0

- **A full-width header and an edge collapse toggle.** `PageShell` gains
  `topBarPlacement?: 'beside' | 'above'` (default `'beside'`, unchanged): `'above'` spans the
  top bar across the window with the sidebar under it, so the brand and an app switcher sit at
  the left of the top bar; `AppTopBar` gains a `brand?: ReactNode` slot for that logo
  (knobs `--uxm-app-top-bar-brand-{gap,height}`). `AppSidebar.brand` is now optional (no brand row when it's left out),
  and `AppSidebar` gains `toggle?: 'header' | 'edge'` (default `'header'`, unchanged): `'edge'`
  puts the collapse toggle on a round handle centred on the rail's right border, shown while the
  pointer is over the rail or near its border, and on keyboard focus, hidden on touch-only devices and the mobile
  drawer. Knobs `--uxm-app-sidebar-edge-{reveal,toggle-size,toggle-offset-y,toggle-z-index,
  toggle-background-color,toggle-color,toggle-shadow,toggle-focus-ring-color}`.

### New in 4.85.1

- **Fix: `AppSidebar toggle="edge"` on a tablet.** 4.85.0 hid the edge handle on every touch-only
  device, but below 768px is the only place the mobile drawer takes over — so on a tablet the rail
  had no collapse control at all and stayed in whichever state it was in. The handle is now
  **always shown** at rail widths on a device without hover (`(hover: none)`, e.g. a tablet: there
  is nothing to reveal it), and still hidden below 768px. A touch device that reports hover (an iPad
  with a trackpad) keeps the reveal on hover and focus. The 4.85.0 note above ("hidden on touch-only devices") no longer holds.

### New in 4.86.0

- **Studio covers 4.85.0's shell options, plus one knob.** `AppSidebar` gains
  `--uxm-app-sidebar-edge-toggle-hover-color` (default `--color-text`, the colour the edge handle's
  chevron already took on hover and focus, so nothing changes until it is set). In Studio, App Sidebar
  gets Collapse Toggle (Header / Edge), Edge Handle (Shown / Hover / Focus: the handle is painted
  without a pointer) and Brand Row pickers, with an Edge Toggle section (size, vertical position, fill, chevron);
  App Top Bar gets a Brand Slot picker with Logo Height and Gap After Logo; Page Shell gets Top Bar
  (Beside / Above). The previews use the Brand Settings logo.

### New in 4.86.1

- **Fix: Studio saved letter spacing in px.** A saved theme wrote Sidebar Nav Trigger's caption letter
  spacing as `0.06px` (effectively none) while Studio's preview showed `0.06em`. Saved themes now
  write `em`, like every `letter-spacing` in the library. The stylesheet is generated at save time, so a
  theme saved before this keeps `px` until it is saved again on this version.

### New in 4.87.0

- **Sentence-case sidebar headings.** `AppSidebar` section headings were always uppercase; the
  case, tracking, size and weight are now knobs: `--uxm-app-sidebar-heading-{text-transform,
  letter-spacing,font-size,font-weight}` (defaults `uppercase`, `0.06em`, `11px`, the strong
  weight; unchanged). Set the transform to `none` to show headings as written. In Studio they are
  App Sidebar's Section Heading group (Text Transform, Letter Spacing, Font Size, Font Weight).

### New in 4.88.0

- **SearchDropdown shows the selected option's icon.** An option's `icon` now also leads the
  trigger when that option is selected (`.uxm-search-dropdown__trigger-icon`; knob
  `--uxm-search-dropdown-trigger-icon-gap`, 8px; Studio's **Trigger Icon Gap**). Options without an
  icon render as before; an app whose options already carry an `icon` will see it in the trigger
  after upgrading (it fits the trigger's line, so the height doesn't change).

### New in 4.89.0

- **Embedded Studio sits on the host page.** With `<UxmApp embed>`, the selected component's header
  (title, description, language, Preview & Publish) is a page header above the sidebar and canvas,
  on the host's `--color-surface` instead of a white workbench; the editor's cards and the properties
  panel stay on `--color-card`. Its actions now come before the sidebar in the tab order. The
  standalone Studio is unchanged.

### New in 4.90.0

- **Buttons — border width knob.** `ButtonSecondary`, `ButtonTertiary`, `ButtonDanger` and
  `ButtonWithIcon` read `--uxm-button-{secondary,tertiary,danger,with-icon}-border-width`
  (defaults 1.5px / 1px / 1px / 1px, unchanged), and the studio shows a Border Width knob for each.

### New in 4.91.0

- **Menu — `MenuControlRow`.** A `MenuEntry` of `{ key, label, control }` puts a quick setting in
  a menu: label left, a control such as `ViewSwitcher` right. Picking in it does not close the
  menu, arrow-key nav steps over it, and keys inside the control stay the control's. New knobs
  `--uxm-menu-control-{gap,label-color}`.

### New in 4.92.0

- **EmptyState — `variant` and `size`.** `variant="first-run"` frames the block (1px dashed
  `--color-border` on `--color-surface`, 4px radius) to invite a first action; `"no-results"` is
  unframed and quieter (32px 16px padding, 32px icon). `size="compact"` (20px 12px 8px, 24px
  icon, 8px gap, 14 / 13px type) replaces local card overrides of padding and icon size. All
  three keep the icon's own stroke width (`vector-effect: non-scaling-stroke`); the default look
  is unchanged. New knobs `--uxm-empty-state-{gap,icon-gap,action-gap,align,
  description-max-width,title-font-size,description-font-size,icon-vector-effect}` and
  `--uxm-empty-state-first-run-{background,border-color,border-width,border-style,radius}`.
  `align: start` left-aligns a tile's empty state.

### New in 4.92.1

- **Menu** — a control row whose control opens its own panel (a `Select`, a `DateInput`) now keeps
  that panel's keys: Enter in the nested list used to pick the highlighted menu row and close the
  menu, and the arrows moved the menu's highlight.

### New in 4.92.2

- **SearchDropdown** — the selected option's `description` now takes the selected row's colour
  instead of `--color-text-muted`, which fell to 4.0:1 on the dark accent tint (under AA for 11px
  text). A theme that sets `--uxm-search-dropdown-option-description-color` keeps its colour.

### New in 4.92.3

- **AppSidebar** — `toggle="edge"`: the reveal strip no longer takes clicks until the pointer is
  over the rail, so the content's left edge beside the rail is usable again (it swallowed clicks,
  selection and drags there even with the handle hidden). The handle drops `aria-expanded`: its
  label already names the action, and the pair read "Collapse sidebar, expanded".

### New in 4.92.4

- **Menu** — `role="menu"`, its `id` (the trigger's `aria-controls`) and `aria-label` moved from
  the floating `.uxm-menu__panel` to the `.uxm-menu__list` inside it; the panel is now
  `presentation`, as in `Listbox`. The menu owned a focusable, roleless list, which axe flags
  (`aria-required-children`). Selectors on `.uxm-menu__panel[role="menu"]` need updating.
- **Menu** — `MenuControlRow` docs now state its known ARIA trade-off: a control that is not made of
  menuitems fails axe `aria-required-children` inside `role="menu"` and may be hidden from a screen
  reader in menu mode (Tab still reaches it). Keep control rows to non-essential settings.

### New in 4.92.5

- **DataTable** — the actions column (table mode, stacked cards, and the `stackedRoles` actions
  footer) aligns to the trailing edge with `text-align: end`, so it lands on the left in RTL
  instead of the right. No change in LTR.

### New in 4.93.0

- **DataTable** — `--uxm-data-table-stacked-label-font-weight` themes the weight of a
  `stackedRoles` field's label (the `<dt>`), alongside `-stacked-label-{font-size,color}`. Default
  unchanged: `--font-weight-strong`.

### New in 4.94.0

- **DataTable** — with `stackedRole`s on, a `field` column with no plain-text name (a JSX `header`
  and no `label`) now logs a development-only `console.warn` naming the column: its cards show the
  value with no label. Production builds stay silent.

### New in 4.95.0

- **AppSidebar — item `count`.** `count?: number` (and `countMax`, default 99) on an
  `AppSidebarNavItem` shows a `Badge` count after the label while expanded and keeps it a
  number on the icon-tile corner while collapsed, where a `badge` turns into a dot. The row is
  announced with the number in both states; `0` shows nothing; `badge` wins when both are set.
  Underneath, `SidebarNavItem` gains `statusCount` / `statusCountMax` and the knobs
  `--uxm-sidebar-nav-item-icon-count-{bg,text}`.

### New in 4.96.0

- **`DetailSection` — new `--uxm-detail-section-accent-gap` (default `4px`)**: the space
  between the accent rail and the content, previously a hard-coded `4px`. Hiding the rail
  is now `--uxm-detail-section-accent-width: 0px` + `--uxm-detail-section-accent-gap: 0px`;
  drop any `.uxm-detail-section__inner { padding-left }` override.
- **Host baseline (`quick-recipes.md` §0)**: added `body { color; background-color }` from
  tokens (plain host text was black in the dark theme); removed the `.uxm-list` /
  `.uxm-list-item` width rules (the library has done this itself since 4.80.4) and the
  `.uxm-detail-section__inner` override.

### New in 4.97.0

- **`Listbox` / `MultiListbox` `inline`** — `inline?: boolean` (default `false`) sizes the
  wrapper to its trigger instead of the form-field `width: 100%`. Use it for a menu-style picker
  in a row of other controls, e.g. a "Viewing as" persona picker beside a Sign out button in an
  `AppTopBar` `Cluster`, where the full-width wrapper took ~320px and squeezed the button.

### New in 4.98.0

- **`uxm/base.css`, the opt-in page baseline** — recipe 0's host baseline as a shipped file:
  - the `border-box` reset;
  - `height: 100%` on `html` / `body` / `#root`;
  - the brand font on the document, with the `--font-inter` fallback;
  - `body` with `margin: 0` and the surface and text colours;
  - `font: inherit` on raw form controls.

  Every rule is in `:where()` (specificity 0), so host rules win in any order. Import it after
  `tokens.css` and `ui.css` instead of copying recipe 0. On the CDN it is `uxm-base.css`, linked
  after `uxm.css`.

### New in 4.99.0

- **Per-side border knobs on `Card`, `DetailSection` and `AppTopBar`.**
  - `Card` and `DetailSection` gain `--uxm-<comp>-border-top-width` / `-border-top-color` and
    `-border-bottom-width` / `-border-bottom-color`. Widths default to `1px`; colours fall back
    to the all-sides `-border-color`, so an unset edge keeps following it.
  - `AppTopBar` gains `--uxm-app-top-bar-border-bottom-width` (`1px`).
  - All of them are Studio knobs, in a "Top & Bottom Edges" section for the first two. Use them
    for a rule above a section, an accent along a card's top, or a heavier brand rule under the
    top bar — no host CSS needed. The left and right sides stay 1px.

### New in 4.100.0

- **Background knobs that take gradients and images.** `PageShell`, `Card`, `DetailSection`,
  `StatCard` and `AppTopBar` each gain `--uxm-<comp>-background`.
  - It takes any CSS `background` value (a gradient, an image with position, size and repeat)
    and wins over the colour knob when set; unset, nothing changes.
  - It's a Studio text knob, "Background Image or Gradient".
  - The colour knobs stay colours, so Studio's colour picker and the WCAG panel keep working.
  - For a transparent pattern, put the colour in the value's last layer, e.g.
    `url(/grid.svg) 0 0 / 30px 30px, var(--color-surface)`.
  - A Studio save keeps only `https://` or root-relative `url()`s; any other url drops the whole
    value, so the colour knob paints.
  - The roots now use the `background` shorthand. A host rule that sets `background-image` on one
    of them has to load after `ui.css` (or use the new knob).

### New in 4.101.0

- **`DataTable` `stackAt={320}` and `stackAt={false}`.**
  - The stacking threshold can go below its 480px default.
  - `320` keeps a two- or three-column table as a table in a third-width column, and stacks only
    from 320px.
  - `false` never stacks; below its natural width the table scrolls sideways.
  - Both keep the fixed-layout ellipsis while they are tables.
  - In Studio: "Stack Into Cards" → "Never" / "320px and narrower".
  - Limit: a `stackAt={false}` table nested inside another DataTable's cell stacks when the
    outer table is at 480px or less.
  - The root now carries `container-name: uxm-data-table`, and the 480 stacking depends on it. A
    host that sets `container-name` / `container` on `.uxm-data-table` must keep that name
    (`container-name: mine uxm-data-table`) or wrap the table instead.

### New in 4.102.0

- **A mono font role.**
  - `brand.monoFontFamily`, set in Studio under Brand Settings → Typography → Body → Monospace
    (JetBrains Mono, IBM Plex Mono, Roboto Mono, …), publishes `--brand-mono-font` and imports
    the face.
  - It always falls back to a mono stack.
  - `PropertyField` values and `CodeEditor` / `CodeBlock` read it over their own stacks, so
    nothing changes until a brand sets one.
  - New `--font-mono` token for host CSS: the brand's mono face, else the system mono stack.
    It resolves on `:root`, so it follows the brand var published there; a subtree that sets
    `--brand-mono-font` itself should read that var directly.

### New in 4.103.0

- **Case and tracking knobs.** `--uxm-<comp>-text-transform` and `-letter-spacing` (Studio:
  "Text Transform" / "Letter Spacing"; tracking saves in `em`) on:
  - the five Button variants, `ButtonWithIcon`, `FilterTabs` and `TabsUnderline`, defaulting to
    `none` / `normal` (what a `<button>` already gets);
  - the `Tag` label, `StatCard` label and `PageHeader` / `DetailSection` titles, which have no
    fallback, so unset they inherit, as before;
  - `SectionHeader`, whose hard-coded uppercase and 0.06em are now its knob defaults.

  A theme whose voice is in capitals sets the case knob instead of writing strings in capitals,
  so the content stays as written for screen readers and translations.

### New in 4.104.0

- **Link**, **BackLink** — `linkAs?: ElementType`, as on `AppSidebar`: pass the router's link
  (`next/link`, or an `href` → `to` adapter for React Router) and an in-app click navigates on the
  client instead of reloading the document. It gets `href`, `className`, `children` and the rest of
  the anchor props. `Link` ignores it when `external` is set. Default unchanged: a plain `<a>`.
  `Breadcrumb` takes the same `linkAs` and passes it to every crumb's `Link`.

### New in 4.105.0

- **`'use client'` on the modules that need it.**
  - Every `src/ui` module that calls hooks or `createContext`, or builds its own event handlers,
    now starts with `'use client'`: 57 modules, including `DataTable`, `Thumbnail`, `Listbox`,
    `Dialog`, `Tabs` and `ButtonGroup`.
  - A Next.js App Router **server page** can render the atoms that take only data without a
    client wrapper. Verified on Next 16: a server page with `Tabs`, `Thumbnail`, `ButtonGroup`,
    `Avatar` and `Loader` prerenders, where 4.94.1 failed with `createContext is not a function`.
  - Pure layout atoms (`Stack`, `Cluster`, `Card`, `PageShell`, `Icon`, …) stay server components.
  - `SEARCHABLE_AUTO_THRESHOLD`, `DEFAULT_UXM_LOCALE` and `DEFAULT_SIDEBAR_ICON_COLORS` moved to
    server-safe modules, so a server component still reads their values.
  - Function props (`onChange`, `renderTrigger`, `rowKey`) still need a client component in the
    host.

### New in 4.106.0

- **`FilterTabs` as navigation.**
  - Options with an `href` turn the bar into a `<nav>` of links, with `aria-current="page"` on
    the option matching `value`.
  - `linkAs` takes the router's link (as on `Link` / `AppSidebar`), so section tabs in a header
    navigate on the client.
  - It looks the same; links aren't tabs, so there's no `tablist`.
  - Without any `href`, nothing changes.

### New in 4.107.0

- **Brand-level heading case and tracking.** `brand.headingTextTransform` (`uppercase` /
  `capitalize`) and `brand.headingLetterSpacing` (em, -0.05em..0.2em) are set in Studio under
  Brand Settings → Typography → Headings → Case / Tracking.
  - They publish `--brand-heading-text-transform` and `--brand-heading-letter-spacing`.
  - The PageHeader, DetailSection, SegmentRow and ErrorPage titles read them, after their own
    case and tracking knobs.
  - Unset, the titles inherit, as before.
  - A brand in capitals sets this once instead of per-component knobs.

### New in 4.108.0

- **Label wrapping knob.**
  - `--uxm-<comp>-white-space` (`normal` / `nowrap`; Studio "Label Wrapping") on the five Button
    variants, `ButtonWithIcon`, `Tabs`, `TabsUnderline` and `FilterTabs`.
  - Unset, a label inherits its wrapping, as before (no fallback, so a button in a no-wrap cell
    keeps not wrapping).
  - `nowrap` keeps a squeezed label ("Sign out" beside a wide picker) on one line; the control
    grows instead.

### New in 4.109.0

- **`ResponsiveGrid` `columns` and `GridItem`.**
  - `columns={3}` or `columns="2fr 1fr"` gives fixed or weighted tracks.
  - `GridItem` `span` / `rowSpan` spans them (a wide hero card, a bento).
  - The grid collapses to one column, spans reset, when its own container is `stackAt` (480
    default, 640, 768, 960, or `false`) or narrower.
  - Without `columns`, the auto-fit grid and its single element are unchanged.

### New in 4.110.0

- **`AppTopBar` `collapseAt`.**
  - `640 | 768 | 960 | 1024`: at or below that viewport width the bar moves its `search` slot
    onto a full-width second row. The first row keeps the bar's height, brand left and actions
    right.
  - For section tabs or a wide search in the top bar, which otherwise wrap or overlap on narrow
    screens.
  - CSS only: replaces a `matchMedia` switch in the app.

### New in 4.111.0

- **New atom: `Stepper`.** A record's lifecycle left to right, as an ordered list.
  - `steps` is `{ label, state: 'done' | 'current' | 'ahead' | 'off', meta? }[]`.
  - Done steps are checked, the current step ringed (`aria-current="step"`), steps ahead hollow,
    skipped steps dashed.
  - It scrolls sideways on narrow screens.
  - For a record page's progress (quote → order → delivery); `TimelineEntry` stays the vertical
    history.

### New in 4.112.0

- **New atom: `MediaObject`.** Media beside content.
  - `media`, `mediaPosition` (`start` / `end`), `mediaWidth` (a grid track, `'40%'` for a hero),
    `align` and `gap`.
  - Stacks to one column when its own container is `stackAt` (640 default) or narrower.
  - For a split hero (copy left, illustration right) or any avatar / illustration row, which
    `EmptyState` couldn't lay out side by side.

### New in 4.113.0

- **Light panels on a dark page.** `tokens.css` now has a light scope,
  `:where([data-theme="light"])`, at specificity 0.
  - An element carrying `data-theme="light"` inside a dark page paints its atoms light again.
    `data-theme="dark"` already did the reverse.
  - A hand-written theme reaches such a panel only when its light tokens are written on
    `:root, [data-theme="light"]`; tokens on `:root` alone are replaced inside the panel.
  - A host that already puts `data-theme="light"` on a wrapper below `<html>` now gets the
    library's light values on that wrapper, over tokens it set only on `:root`.
  - Studio's generated CSS writes a brand's light tokens on `[data-theme="light"]` as well, and
    the light logo and icon when a dark variant exists.
  - Card's `shadow` default colour now comes from the new `--shadow-card-color` token, so it
    follows the nearest panel rather than any dark ancestor.

### New in 4.114.0

- **New atom: `Surface`.** A panel that sets its own theme.
  - `theme: 'dark' | 'light'` writes `data-theme` and `color-scheme`, so every atom inside reads
    that theme's tokens, and paints the background (`--color-surface`) and text (`--color-text`)
    from them; plain host text inside reads too.
  - `as` (a block element), `padding`; knobs `--uxm-surface-bg`, `--uxm-surface-background`,
    `--uxm-surface-text-color`, `--uxm-surface-radius`, `--uxm-surface-padding`.
  - For a dark header or dock on a light page, or a light area inside a dark app.

### New in 4.115.0

- **Studio flags fixed colours.** A colour knob set to a fixed opaque value (`#FFFFFF`) shows
  "Fixed color: it won’t follow a dark or light panel" under the picker, with a one-click
  "Use <token>" for the nearest theme token. Tokens, `color-mix` of tokens, the registry's own
  defaults and translucent shadow colours stay quiet. Card's Shadow Color knob now defaults to
  `var(--shadow-card-color)`, so its preview shows the dark shadow on a dark canvas.

### New in 4.115.1

- **`MenuButton` renders from a server component** — the module now carries `'use client'`
  (it builds `Menu`'s `renderTrigger` itself, and a server component can't hand a function
  to a client one). Before this, `<MenuButton>` on a Next.js server page threw "Functions
  cannot be passed directly to Client Components".

### New in 4.115.2

- **AppTopBar's Border Width knob is on the App Top Bar entry** — it had been registered on
  App Sidebar, so Studio saved a `--uxm-app-sidebar-border-bottom-width` nothing reads and
  the top bar preview lost its bottom border. `--uxm-app-top-bar-border-bottom-width` itself
  is unchanged.

### New in 4.115.4

- **Studio background knobs reject a value that would break the saved stylesheet** — an
  unclosed `(`, `[` or quote, a `/*` comment or a backslash (a typo like
  `linear-gradient(135deg, red` used to swallow every rule after it), and `image-set()` /
  `image()` / `src()`, which take a URL outside `url()` and skipped its `https://`-or-`/`
  whitelist. The value is dropped and the colour knob paints, as for a rejected `url()`.

### New in 4.115.5

- **A `GridItem` span no longer leaks into a grid nested inside it** — the spans are inherited
  custom properties, so a plain cell of a `ResponsiveGrid` inside `<GridItem span={2}>` spanned 2
  as well. Every `ResponsiveGrid` root now resets `--uxm-grid-item-column` / `-row`.

### New in 4.115.6

- **Studio's fixed-colour hint offers the token nearest in the panel's own theme** — on a
  Surface with `theme="dark"` it measured against the page, so "Use Text" on a near-black
  background wrote a token that paints near-white in the panel. It also re-measures when the
  page theme flips.

### New in 4.115.7

- **`FilterTabs` navigation mode marks no link current until it knows the route** — without
  `value` or `defaultValue` it used to put `aria-current="page"` on the first link whatever page
  the user was on. Tab mode still selects the first tab. A picked `href`-less button in a nav now
  carries `aria-current="true"`.

### New in 4.115.8

- **`Surface` keeps a `data-theme` passed without `theme`** — it used to drop it, since the
  component wrote its own (empty) `data-theme` after the rest props. `data-theme="dark"` or
  `"light"` now acts as `theme`, class and `color-scheme` included; any other value passes through.
- **Studio's colour knobs read colours, not strings** — the fixed-colour hint no longer fires on an
  untouched knob whose default is `#fff` when the picker writes `#FFFFFF`, and stays quiet on a
  translucent `oklch(… / 40%)` or `color(srgb … / .5)` shadow as it already did for `rgba()`. The
  colour picker opens its custom field on the resolved value of a variable outside the palette
  (Card's `var(--shadow-card-color)`) instead of the raw `var(...)` text and a black native input.
- **`DataTable` stacks at 480px again when the host names its container** — since `stackAt={320 | false}`
  the default stacking queried a container named `uxm-data-table`, so a host rule that set
  `container-name` or the `container` shorthand on the table (Tailwind `@container/foo`) silently
  turned it off. The root is unnamed again; off and 320 now leave the 480 rules through a
  zero-specificity `:where()` gate. The workaround of keeping both names is no longer needed.

### New in 4.115.9

- **`Stepper` no longer adds an English comma to translated state words** — the hidden text
  after a done or skipped label was always `, {word}`. The comma now belongs to the default copy
  only ("Quoted, Done"); `stateLabels` follow after a space. The README no longer counts the
  current step's 25% ring as a state cue: it is about 1.4:1, so the cues are the fill without a
  check, the heavier label and `aria-current`.

### New in 4.115.10

- **`Stepper` and `MediaObject` accept `ref` in TypeScript** — their props extended
  `HTMLAttributes`, which doesn't declare `ref`, so `<Stepper ref={r}>` failed typecheck though it
  worked at runtime. Both now extend `ComponentPropsWithRef`, as the buttons do.

### New in 4.115.11

- **`AppTopBar` `collapseAt` no longer grows the first row at the breakpoint** — collapsed, the
  first row held the bar's full `--uxm-app-top-bar-height` as content, so with vertical padding
  and the bottom border the bar jumped by `2 × padding-y + border`. The README now says plainly
  that collapsed, Tab reaches the search row before the actions above it.

### New in 4.115.12

- **`FilterTabs` link tabs stay un-underlined under a host link rule** — the `text-decoration: none`
  reset was (0,1,0), so a host's `a:hover { text-decoration: underline }` underlined the tabs in
  navigation mode. It is now scoped under the track, (0,2,0).

### New in 4.115.13

- **`Stepper`'s check scales with the marker** — it was a fixed 12px, so at the smallest
  `--uxm-stepper-marker-size` (12px) it filled the whole disc. It is now 60% of the marker,
  12px at the default 20px, so the default look is unchanged.

### New in 4.115.14

- Clicking a `Checkbox`, `ToggleSwitch` or `RadioGroup` option inside a `SideFlexpane` (or any
  positioned box) no longer slides the pane up and leaves a blank gap under the footer: the
  label now contains its hidden input, and the flexpane frame clips instead of hiding
  overflow. No API change.

### New in 4.116.0

- **Thumbnail survives a failed image and fills any frame.**
  - An image that failed (or loaded) before React hydrated is now caught, so a server-rendered
    page shows the placeholder instead of the browser's broken-image mark.
  - A failure belongs to its `src`: a new address gets a fresh try, with no `key={src}`.
  - The placeholder glyph is 45% of the frame's shorter side (unchanged for a fixed square),
    so it stays in proportion in a fluid frame; `--uxm-thumbnail-placeholder-size` fixes it.
  - New: `--uxm-thumbnail-width` / `--uxm-thumbnail-height` (default the size), an
    `aspectRatio` prop (the height follows the width), and
    `onStatusChange('loading' | 'loaded' | 'error')` to show something else when it fails.
  - The root is now a size container: a `--uxm-thumbnail-width` of `100%` needs a parent with a
    definite width (inside a shrink-to-fit parent it collapses to zero).

### New in 4.117.0

- **EditableCell `--uxm-editable-cell-hover-border`** — a hover border colour (transparent by default). Set it, with `--uxm-editable-cell-hover-bg: transparent`, to outline a cell on hover instead of tinting it; a focused, editing or open cell keeps its own border.
- **EditableCell `medium` matches the input box** — its padding now defaults to TextInput's (12px × 10px, following `--uxm-input-text-padding-*`), so a medium cell displays, hovers and edits at the size of the input it becomes. Medium cells are 8px taller than before.
- **New atom: `TableCard`.** One frame whose body is a `DataTable`.
  - `title`, `description`, `actions` (the header, omitted when none is given), `variant`
    (`'lines'` default | `'striped'`), `hideHeaderRow`, `empty`, `shadow`; every `DataTable` prop
    passes through.
  - Use it instead of a `DataTable` inside a `Card`, which draws two frames and needs negative
    margins; theme with `--uxm-table-card-*`.
  - `DataTable` gains `framed` (default `true`); `framed={false}` drops its own border and radius.

### New in 4.118.0

- **TableCard `icon` and `count`** — a muted icon before the title and a muted count after it, on the title's line ("Pro Account Quote 3"); knobs `--uxm-table-card-title-gap`, `--uxm-table-card-icon-color`.

### New in 4.119.0

- **TableCard `--uxm-table-card-divider-inset`** — `lines` dividers (and row hover) stop short of the card's edges by this much (0 by default); the cells take the rest of the padding, so the text stays put.

### New in 4.120.0

- **InlineAction** reads at the muted-text size by default: label 13px (was 10px), icon 12px
  (was 10px). Apps that set `--uxm-inline-action-font-size` / `--uxm-inline-action-icon-size`
  keep their value; drop a 13px override, it's now the default.

### New in 4.121.0

- **`NumberStepper` can be empty.** `value` takes `null` (the input shows the new `placeholder`
  and either step button starts from 0, clamped to `min`/`max`), and the new `onEmpty` fires when
  the user empties the field by typing. Additive: without `onEmpty` an emptied field still reports
  `0` through `onChange`. The placeholder paints from the new
  `--uxm-number-stepper-placeholder-color` (Placeholder knob, default `--color-text-muted`).

### New in 4.122.0

- **TableCard / DataTable:** the card's `title` now names its table (`aria-labelledby`), so a screen reader no longer hears an unnamed table. New `DataTable` prop `tableLabelledBy` does the same for a bare table.
- **Thumbnail:** with a non-empty `alt`, the placeholder of a missing or failed image is `role="img"` named by `alt` instead of `aria-hidden`.
- **Studio:** the EditableCell Hover › Border Color and TableCard Divider Inset knobs now reach the canvas preview.

### New in 4.122.1

- **SideFlexpane:** browsers without `overflow: clip` (Safari < 16) now fall back to `overflow: hidden`, so the rounded frame still clips its content there.

### New in 4.123.0

- **Thumbnail:** new `--uxm-thumbnail-placeholder-scale` (unitless, default `0.45`) sets the share of the frame the placeholder glyph takes, and is the studio's Icon Size knob. `--uxm-thumbnail-placeholder-size` still fixes a length and wins.

### New in 4.123.1

- **Text slots take block content:** `PageHeader` `meta`, `TimelineEntry` `meta`, `DetailSection` `subtitle`, `SideFlexpane` `eyebrow` / `subtitle`, `Banner` `title`, `ErrorPage` `code` / `message`, `StatCard` `label`, `TypeOverviewCard` `label` / `value` and `LifecycleNodeCard` `kindLabel` / `title` render a `div` instead of a `<p>`, so a `MetaRow` there no longer logs "<div> cannot be a descendant of <p>" (a hydration error under Next.js). Same classes, same look; a selector naming the element (`p.uxm-page-header__meta`) should drop the `p`, and a test finding one by `getByRole('paragraph')` should use its text or class.

### New in 4.123.2

- **TimelineEntry:** the rail is now as wide as the dot (`--uxm-timeline-entry-dot-size`), so the connector lines stay centred on a dot of any size. Before, the rail was a fixed 12px: a smaller dot sat left of the line, and the line below a larger dot started inside it.

### New in 4.123.3

- **Studio saves reach RadioGroup, ColorInput and LifecycleZoomControl:** the RadioGroup card knobs (padding, radius, gap, border width, background), the ColorInput surface knobs (background, border colour, radius, paddings, text colour) and the LifecycleZoomControl divider height used to save under a name the stylesheet never read, so the Studio canvas changed and the app didn't. They now save as `--uxm-radio-card-*`, `--uxm-color-input-*` and `--uxm-lifecycle-zoom-divider-height`. Saved configs store knob values, not CSS, so a theme that already set them starts applying them once the app updates — check those components after upgrading.

### New in 4.123.6

- **Tooltip:** the arrow now takes `--uxm-tooltip-background-color`, like the body. It was fixed at `--color-text`, so a tooltip given its own background kept a dark arrow.

### New in 4.124.0

- **TabsUnderline:** new `overflow="menu"`. The strip fills its container and folds the tabs that don't fit into a "+n more" menu beside the tablist, instead of running past the edge or behind a horizontal scroll. The active tab always stays in the row (taking the last slot when it would fold), a tab picked from the menu comes into the row with focus, and arrow keys move between the tabs in the row. `moreLabel(count)` (default `+n more`) and `moreAriaLabel` (default `More tabs`) set the copy; `aria-label` names the tablist. Default `overflow="none"` is unchanged. In a flex row beside other content give it `flex: 1; min-width: 0`.

### New in 4.125.0

- **Loader** — new `--uxm-loader-speed` (default `800ms`) sets the animation pace of all three variants: the spinner's turn, with the dots' (×1.6) and bar's (×2) cycles scaling from it.

### New in 4.126.0

- **AppTabBar** (new) — a phone app's bottom navigation: a `nav` of three to five destinations, icon over label, the current one (`value`) marked by a pill behind its icon or, with `indicator="line"`, a line along the top. Links through `linkAs` with `aria-current="page"`, or buttons with `onSelect`; a `count` badge on the icon is read with the label. `more={{ items: MenuEntry[] }}` adds a More item opening the shipped `Menu` upward. Pads its foot by the phone's safe-area inset.
- **PageShell** — new `bottomBar` slot (the shell's last row, under the scrolling content, so nothing hides under it) and `bottomBarAt` (`640 | 768 | 960 | 1024`: show it only at or below that width, by CSS, so the first paint is right).
- **AppTopBar** — new `hideSearchAt` (same values): hides the `search` slot at or below that width. The phone recipe: `AppTopBar hideSearchAt={640}` + `PageShell bottomBar={<AppTabBar … />} bottomBarAt={640}`, the same nav in both.
- **Icons** — new `home` and `ellipsis-horizontal` glyphs.

### New in 4.127.0

- **`uxm/themes` + `uxm/themes/react`** — the realm's UXM config document
  (`uxmStudio` themes + `portals` assignments) as library code, instead of each app's own copy:
  `resolveTheme(doc, portalId)`, `listThemes`, `withThemeAdded` / `withThemeRenamed` /
  `withThemeDeleted` / `withPortal` (pure `doc → doc`, unknown keys kept), the theme / themes /
  app-list / backup file formats, `themeCss` (never throws, `</style`-safe) + `scopeUxmCss`,
  `createGraphqlUxmConfigSource({ execute })` + `createUxmConfigRepository`, and
  `createThemedPersistence` / `createDataUrlUpload` for `UxmApp`. `uxm/themes/react` adds
  `<UxmThemeStyle theme>` (hook-free: renders in a Next server component),
  `<UxmFavicon light dark>` and `createUxmThemeStore`. Don't hand-roll a resolver or an applier
  for the config any more — see quick-recipes §12 and §16.

### New in 4.128.0

- **`FilterTabs` `more`** — a navigation bar's last pill, inside the `nav`, opening a `Menu`
  of the places that don't fit: `more={{ label?, items: MenuEntry[], placement? }}`. It shows
  as current (the active tab look and `aria-current="true"`, the entry checked in the menu)
  while `value` is one of its keys, unless an option matches `value`; the same rules as
  `AppTabBar`'s More. A pick runs the entry's `onSelect`, then `onChange(key)`. Navigation
  mode only (not rendered in tab mode, with a dev warning). No new knobs: it's a tab. Replaces
  a `MenuButton` beside the bar, which can't show as current.
- **`AppTabBar` checks one More entry at most** — an entry whose key matches `value` is now the
  only current one, even when the app left `current: true` on another; before, both rows showed
  the check. With no key matching, the app's `current` entries stand as before.

### New in 4.129.0

- **Theme + portal managers** — `UxmThemesManager` / `UxmPortalsManager` (and `…Modal`) in
  `uxm/studio`: the theme list (use / add / rename / delete / download / import one / export and
  import all), the portal table (add / rename / assign / remove / export and import the list),
  optional full backup + Init Config. The host passes a `controller` (`read` + `apply`); every
  change is a serialisable `UxmConfigOp` applied by `applyUxmConfigOp` from `uxm/themes` (client
  or Server Action), refused ops throw `UxmConfigOpError` with a `code`. Translated with the
  studio (`locale`), styled with atoms + tokens only. See quick-recipes §12.

### New in 4.129.1

- **`TabsUnderline` forced states paint** — `uxm-tabs-underline__tab--state-hover` and
  `--state-focus` now share the `:hover` / `:focus-visible` rules, so Studio's Hover and Focus
  showcases (and any still sample) show the hover text, focus text and focus ring.

### New in 4.130.0

- **`Card` and `TableCard` border width on every side** — `--uxm-card-border-width` (Studio
  `borderWidth`, default `1px`) sets all four sides; `--uxm-card-border-top-width` /
  `-bottom-width` still win over it. `--uxm-table-card-border-width` does the same for
  `TableCard`. `0` gives a borderless tile without painting the border transparent.

### New in 4.131.0

- **Box knobs for fields, buttons and tables** — `TextInput`, `Textarea` and `Select` take
  `--uxm-{id}-border-width` plus a bottom edge of their own (`-border-bottom-width`,
  `-border-bottom-color`), so a fill-with-a-line field (Carbon, Material) is `border-width: 0`
  with a 1px bottom. They and every button take `-focus-ring-width` / `-focus-ring-offset`
  (2px / 2px; a negative offset draws the ring inside). `DataTable` takes
  `--uxm-data-table-row-height` for fixed rows. All unset by default, so nothing changes until a
  theme sets them.

### New in 4.132.0

- `Tag` takes `color` (`TagColor`: `purple` / `magenta` / `teal` / `cyan` / `orange`) for labels with no status meaning, e.g. a design system's tag palette beyond the six types. It paints over `type`, from 15 new `--color-<c>-bg/-text/-border` tokens (light and dark), with `--uxm-tag-<c>-bg/-border/-text` knobs; Studio shows them under a Color variant.

### New in 4.132.1

- `DataTable`: a table nested in another DataTable's cell takes only its own `stackAt`. The stacked rules used to be descendant selectors from the root, so a `stackAt={false}` table under a default one still stacked below 480px of its own width; they now walk to the root's own cells with child combinators, at the same specificity. No API change.

### New in 4.133.0

- **A whole `box-shadow` per surface, and editable elevation tokens.** Card, TableCard, Menu,
  Listbox, Calendar and BulkActionBar take `--uxm-<component>-shadow`: a whole `box-shadow`
  (layers, spread, X offset, `inset`) that wins over their three shadow parts when set; unset,
  nothing changes. Card also takes `--uxm-card-base-shadow`, a resting shadow on every card that
  `shadow` replaces. Studio shows them as **Box Shadow** / **Base Shadow** (Card gains an
  **Elevation** variant: Raised / Resting), and Brand Settings gains a **Shadows** group editing
  the `--shadow-*` tokens per theme. `shadowTokens` is exported from the tokens layer.

### New in 4.134.0

- **Forced state classes on buttons and table rows** — `uxm-button-{variant}--state-hover`,
  `--state-active` and `--state-focus` on the five plain buttons, and
  `uxm-data-table__row--state-hover` / `--state-focus` on a DataTable row (through `rowProps`),
  share the real pseudos' rules at the same specificity, so a still sample (a theme review, a
  design-system import) paints exactly what a pointer or keyboard would. `TabsUnderlineOption`
  takes a `className` for the same on one tab. Studio's button tiles now use the classes instead
  of inline colours.

### New in 4.135.0

- **Colour knobs can differ by theme without a token.** `tokens.css` now sets `color-scheme`
  from `data-theme` (`dark` on `[data-theme="dark"]`, `light` on `[data-theme="light"]`,
  specificity 0; a page without `data-theme` keeps the browser's own), so a knob holding
  `light-dark(<light>, <dark>)` picks its dark half on a dark page or panel. Native controls and
  scrollbars in a themed element follow the theme too. Studio's colour control offers "Add a dark
  value" and edits the pair as two rows (either half may be None); the Accessibility panel and
  `parseColor` measure the half that paints. Needs Chrome 123, Safari 17.5 or Firefox 120.

### New in 4.136.0

- **Clickable cards.** `Card` takes `interactive` (`uxm-card--interactive`): a hover look
  (`--uxm-card-hover-background-color`, `-hover-border-color`, default `--color-text-muted`,
  `-hover-shadow`), a focus ring (`--uxm-card-focus-ring-color`) and a pointer cursor. A card with
  `onClick` as well becomes a button: `role="button"`, `tabIndex={0}`, Enter (key down) and Space
  (key up) click it, keys pressed on a control inside stay that control's, and an explicit `role`
  / `tabIndex` / `onKeyDown` / `onKeyUp` wins (`preventDefault()` there skips the card's). Opt-in:
  `onClick` alone changes nothing. Replace a hand-rolled clickable card with
  `<Card interactive onClick>`, dropping its own Enter / Space handler, or it opens twice.
  `uxm-card--state-hover` / `--state-focus` force the look on a still sample. A static card is
  unchanged and stays a server component.

### New in 4.136.1

- **`Card`** (`interactive` + `onClick`): Space clicks only when its key down was on the card, as on a native button. `aria-disabled="true"` now turns the card off for keys and pointer and keeps it a Tab stop. Don't nest controls inside a card that is a button; use `interactive` with a link inside instead.
- **`DataTable`**: an outer fixed-layout table (any column with `width`) no longer clips the cells of a table nested inside it.
- **`TabsUnderline`**: `uxm-tabs-underline__tab--state-hover` / `--state-focus` now win over `--active` the way the real `:hover` / `:focus-visible` do.

### New in 4.136.2

- **`Card`** `interactive`: the pointer cursor now shows only on a card that is a button (`onClick`, or any `role`). With `interactive` alone the click target is a link inside, which shows its own.
- **Studio**: a button's or field's focus **Ring Width** can no longer be set below 1px, so a saved theme can't remove the focus indicator.

### New in 4.137.0

- **A theme with no shadows** (tokens): `flatShadowTokens()` from `uxm/tokens` is the set a
  theme writes per light/dark into `brand.tokens` — every `--shadow-*` box-shadow `none`,
  every shadow colour `transparent` — and every elevation shadow an atom paints follows it
  (SideFlexpane, Modal, Toast, the Menu / Listbox / Calendar / BulkActionBar panels, popovers,
  thumbs, active pills, DataTable's scroll seam, …). Focus rings and inset bars stay. Brand Settings → Shadows has the
  one-click **Remove shadows, light and dark**. Don't override `.uxm-*` `box-shadow` locally
  for a flat app. See `references/design-tokens.md` → Elevation.
- **New token `--shadow-ink`** (`#000000`, in `shadowTokens`; `isShadowColorToken()` tells the
  colour entries apart): the ink Menu, Listbox, Calendar, BulkActionBar and DataTable's scroll
  seam mix their default shadow colour from, each at its own strength — the same
  `rgba(0, 0, 0, 0.10 / 0.12 / 0.16 / 0.18)` as before. Tint it to tint those shadows; their `--uxm-*-shadow-color` knobs still win.

### New in 4.138.0

- **Banner border widths** — `--uxm-banner-border-width` sets every side (`1px`) and
  `--uxm-banner-border-start-width` the leading edge, winning over it. `0` and `3px` draw an
  alert's coloured bar down one side (Carbon's inline notification) in the variant's border
  colour. Studio: Banner → Border Width / Start Border Width.

### New in 4.139.0

- **Modal line widths** — `--uxm-modal-border-width` (the outer border),
  `--uxm-modal-header-divider-width` (under the header) and `--uxm-modal-footer-divider-width`
  (above the footer), each `1px`; `0` hides a line, and `--uxm-modal-border-color` still colours
  all three. Studio: Modal → Border Width / Header Divider Width / Footer Divider Width.

### New in 4.140.0

- **Button — Primary border.** `ButtonPrimary` takes `--uxm-button-primary-border-width` (default `0px`) and `--uxm-button-primary-border-color` (default `transparent`), plus `-hover-border-color` / `-active-border-color`, which fall back to the resting colour; Studio has Border Width and a Border Color per state. Unset, it draws no border, as before. A width above 0 makes the button larger by that much.

### New in 4.141.0

- **Types**: `RadioGroupVariant` (`'default' | 'card'`), `RadioGroupIndicator` (`'hidden' | 'corner'`) and `ColorInputLabels` (ColorInput's `labels` prop) are now exported from `uxm/ui`, so a wrapper can type those props without `RadioGroupProps['variant']`-style lookups.

### New in 4.141.1

- **`DateInput`**: inside a `Dialog` or `Popover`, Escape now closes only the open calendar; it used to close the surrounding layer with it.

### New in 4.141.2

- **Studio overrides CSS** (`generateOverridesCss`): a saved `none` on a text, icon or
  focus-ring colour knob is emitted as `none` again, so it paints `currentColor` as it did
  before 4.140.1, instead of `transparent`, which hid the text or the focus ring. Border
  and background colours still turn `none` into `transparent`. Studio offers None only on
  those.

### New in 4.141.3

- **NumberInput keeps its value readable in a narrow field.** Its ✕ reserved 42px at the trailing
  edge whatever the width, so in a narrow column (a 76px quantity column) the value had no room
  and the field showed only the ✕. When the field is too narrow to keep about four digits beside
  the ✕, the button and its reserved room are now dropped. No prop change; `clearable={false}`
  still turns it off everywhere.

### New in 4.142.0

- **Select (single) can turn its clear off.** A placeholder option (`<option value="" disabled>`)
  made a single `Select` clearable with no way out, so a choice that should only be changed (a
  billing period, a status) could be emptied, and in a narrow column the ✕ truncated the label.
  `clearable={false}` now keeps the placeholder for the first pick but drops the trigger ✕ and the
  panel "Clear". Default `true`, so nothing changes unless you pass it.

### New in 4.142.1

- **Select keeps one height.** A single `Select` grew from 39px to 44px the moment a value was
  picked (its 22px ✕ sized the row), and an empty multi `Select` shrank to 36px. The trigger is
  now 39px in every state at the default size, like the other input-family fields, so rows in a
  table no longer differ by whether they have a value.

### New in 4.143.0

- **Tooltip width.** `--uxm-tooltip-max-width` lets a long tooltip wrap at that width instead of running across the page; unset, a tooltip stays one line. `DataTable`'s `maxWidth` clamp tooltip wraps at 360px. `HoverTooltip` takes `tooltipClassName` for the portalled tooltip.

### New in 4.144.0

- **DataTable stacked labels.** `--uxm-data-table-stacked-label-transform` (default `uppercase`) and `--uxm-data-table-stacked-label-letter-spacing` (default `0.04em`) theme a stacked card's field labels; `none` / `normal` gives sentence case. All five label knobs now reach both card shapes, with roles or without: an app that set `-stacked-label-{font-size,font-weight,color}` for role cards now sees them on a card without roles too.

### New in 4.145.0

- **DataTable clamps.** In a stacked card, a column's `maxWidth` clamp lets a plain cell's value wrap instead of cutting it to one line. A new column option `clampLines` holds a plain cell to that many lines, then an ellipsis, in the grid and in cards, with the whole value in a tooltip that opens only when it's cut. `HoverTooltip`'s `truncatedOnly` now also counts a value cut downwards, so it works on any line-clamped anchor.

### New in 4.146.0

- **DataTable / TableCard sticky header.** `stickyHeader` keeps the column-header row in view. Without `scrollable` it sticks to the page, `--uxm-data-table-sticky-top` (default `0px`) below its top. With `scrollable` the scroller is capped at `--uxm-data-table-max-height` (default `70vh`) and the header sticks inside it. A pinned column's header cell sticks on both axes.

### New in 4.146.1

- **MediaObject fills a flex parent.** It is a size container, so as a flex item with no width of
  its own it collapsed to 0: inside a `Listbox` option (`renderItem`) the text broke one word per
  line at the left edge, under the media. The root is now `width: 100%`, so a `width: 100%` or
  `flex: 1` workaround is no longer needed. A `MediaObject` with its own horizontal margin should
  set `width: auto` or move the margin to a wrapper.

### New in 4.146.2

- **Multi-select dropdowns no longer close themselves, or the `Dialog` around them, on a pick.**
  Unticking an option by pressing its tick (`MultiListbox`, `Select mode="multi"`, multiselect
  `EditableCell`) and picking any `PillSelect` option read as an outside click, because the
  pressed node was already gone from the DOM. `useDismiss` now checks the event's
  `composedPath()`. Drop any `pointer-events: none` workaround on `.uxm-listbox__option-checkbox svg`.

### New in 4.147.0

- **AppTopBar: a link in `brand` needs no CSS.** An `<a>` (or a router's `Link`) with no
  class in the slot was the browser's blue and underlined. It now takes the bar's text colour with
  no underline and shows a focus ring; `--uxm-app-top-bar-brand-color` recolours it. A link with a
  class of its own is left alone, so one the app already styles keeps its look.

### New in 4.148.0

- **Figures line up, and can have their own typeface.** Right-aligned `DataTable` cells, the
  `StatCard` value and `MetaRow` now use tabular digits. Mark an amount, quantity or record-number
  column `numeric: true` instead of `align: 'right'`: it also takes the theme's numeric typeface,
  `brand.numericFontFamily` (Studio → Brand Settings → Typography → Numbers), published as
  `--type-numeric-font`. The `StatCard` value reads it too. `--uxm-page-header-meta-font` sets the
  `PageHeader` meta line's face; it does not follow the numeric one.

### New in 4.149.0

- **New atom: `Text`.** Text with a `tone` (`default`, `muted`, `subtle`, `accent`, `success`,
  `warning`, `danger`) and a `size` (`xs`–`lg`, 12 / 13 / 14 / 16px), both inheriting when unset,
  for the secondary lines an app used to write as a bare `<small>`. `lines={2}` clamps it with the
  whole text in a tooltip when something is cut, which is also how to clamp a description in a
  `Listbox` option you draw with `renderItem`.
