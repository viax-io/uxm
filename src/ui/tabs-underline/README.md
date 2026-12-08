# TabsUnderline

A page-navigation style tab strip — text labels separated by spacing, with a coloured bar drawn under the active tab on top of a baseline rule.

`TabsUnderline` renders a `<div role="tablist">` containing one `<button role="tab">` per option. Unlike `Tabs`, the buttons are not stretched to fill — each is its own intrinsic width — and the active state is signalled by a `::after` bar rather than a pill background. Selection is controlled (`value` + `onChange`) or uncontrolled (`defaultValue`, falling back to the first option).

## Usage

```tsx
import { TabsUnderline } from '@viax.io/uxm';
import { Icon } from '@viax.io/uxm';

function Example() {
  return (
    <TabsUnderline
      defaultValue="overview"
      options={[
        { value: 'overview', label: 'Overview' },
        { value: 'activity', label: 'Activity', icon: <Icon glyph="activity" /> },
        { value: 'settings', label: 'Settings', disabled: true },
      ]}
      onChange={(value) => navigate(`/${value}`)}
    />
  );
}
```

## Props

### `TabsUnderlineProps`

Extends `Omit<HTMLAttributes<HTMLDivElement>, 'onChange'>` — any standard div attribute is forwarded to the root `<div role="tablist">`. With `overflow="menu"` the root is a frame around the tablist: attributes still go to the root, except `aria-label`, `aria-labelledby` and `aria-describedby`, which go to the tablist they name.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `options` | `TabsUnderlineOption[]` | – | **Required.** Tab descriptors; render order matches array order. |
| `value` | `string` | – | Controlled active value. When set, internal state is ignored. |
| `defaultValue` | `string` | first option's `value` | Initial active value for uncontrolled usage. |
| `onChange` | `(value: string) => void` | – | Called with the next value on click. Fires for both controlled and uncontrolled modes. |
| `overflow` | `'none' \| 'menu'` | `'none'` | `'menu'` fills the container's width and folds the tabs that don't fit into a "+n more" menu. See [Overflow](#overflow). |
| `moreLabel` | `(count: number) => ReactNode` | `` count => `+${count} more` `` | `overflow="menu"` only: the trigger's text for `count` folded tabs. The library ships no translations for atoms, so an app passes its own wording. |
| `moreAriaLabel` | `string` | `'More tabs'` | `overflow="menu"` only: the folded tabs menu's accessible name. |
| `className` | `string` | – | Merged with the root class via `cn`. |

### `TabsUnderlineOption`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `value` | `string` | yes | Unique identifier; used as the React key and active-state comparator. |
| `label` | `ReactNode` | yes | Tab label content. |
| `icon` | `ReactNode` | no | Optional leading icon. |
| `disabled` | `boolean` | no | Renders the tab inert; clicks are no-ops. |
| `className` | `string` | no | Extra class on this tab's `<button>`, merged with the library's. Use it for a still sample: `uxm-tabs-underline__tab--state-hover` or `--state-focus` paints that state with no pointer or keyboard. |

## CSS variables

| Variable | Fallback token | Default | Affects |
|----------|----------------|---------|---------|
| `--uxm-tabs-underline-track-border-color` | `--color-border` | – | Baseline rule under all tabs. |
| `--uxm-tabs-underline-gap` | – | `4px` | Gap between tab buttons. |
| `--uxm-tabs-underline-padding-x` | – | `12px` | Tab horizontal padding. |
| `--uxm-tabs-underline-padding-y` | – | `8px` | Tab vertical padding. |
| `--uxm-tabs-underline-font-size` | – | `13px` | Tab font size. |
| `--uxm-tabs-underline-font-weight` | `--font-weight-medium` | `500` | Inactive font weight (active is bumped to `600`). |
| `--uxm-tabs-underline-text-transform` | – | `none` | Tab label case: `none` \| `uppercase` \| `capitalize` \| `lowercase`. |
| `--uxm-tabs-underline-white-space` | – | `inherited` | Label wrapping: `normal` \| `nowrap`. Unset, the label inherits its wrapping, as before; `nowrap` keeps a squeezed label on one line (the control grows instead). |
| `--uxm-tabs-underline-letter-spacing` | – | `normal` | Tab label tracking (Studio saves `em`). |
| `--uxm-tabs-underline-icon-gap` | – | `6px` | Gap between icon and label. |
| `--uxm-tabs-underline-icon-size` | – | `14px` | Icon box dimensions. |
| `--uxm-tabs-underline-inactive-text` | `--color-text-muted` | – | Inactive tab text colour. |
| `--uxm-tabs-underline-hover-text` | `--color-text` | – | Hover text colour. |
| `--uxm-tabs-underline-focus-text` | `--color-text` | – | Keyboard-focus text colour. |
| `--uxm-tabs-underline-focus-ring` | `--color-accent` | – | Keyboard-focus outline colour. |
| `--uxm-tabs-underline-active-text` | `--color-text` | – | Active tab text colour. |
| `--uxm-tabs-underline-bar-color` | `--color-accent-bold` | – | Active underline bar colour. |
| `--uxm-tabs-underline-bar-height` | – | `2px` | Active underline bar thickness. |
| `--uxm-tabs-underline-bar-radius` | – | `2px` | Active underline bar radius. |

## Overflow

A long or open-ended set of tabs (a record with many sections, a tab per item) shouldn't run past the edge or sit behind a horizontal scroll that nobody notices. With `overflow="menu"`, the tabs that don't fit fold into a "+n more" menu at the end of the row:

```tsx
<TabsUnderline
  overflow="menu"
  aria-label="Order"
  value={tab}
  onChange={setTab}
  options={sections}
  moreLabel={(n) => t('tabs.more', { count: n })}
/>
```

- **Width.** The strip fills its container (`display: flex; width: 100%`); that is the width it folds to. Beside other content in a flex row, give it `flex: 1; min-width: 0`.
- **What stays in the row.** Tabs in order, as many as fit beside the trigger. The active tab always stays: when it would fold, it takes the last slot and the tab it displaces goes into the menu. If every tab fits, there is no trigger.
- **The menu** is the shipped `Menu`, listing the folded tabs in their order by label (a tab's `icon` is not shown there). Disabled tabs stay disabled. Picking one selects it, brings it into the row and moves focus to it.
- **Measuring.** Every tab is measured in its bold active weight, so a tab never jumps when it becomes active, in a hidden row that never adds to a scrolling ancestor's overflow. A `ResizeObserver` refits on a resize, a new label or a late font (without one, the strip still fits once, on mount). The room is the strip's content box, so padding on it isn't counted. Server-rendered HTML can't measure, so it shows every tab, as without `overflow`, until hydration; the fold then happens before the next paint.
- **Styling.** The trigger is a tab (`.uxm-tabs-underline__tab.uxm-tabs-underline__more`) with a chevron, so every `--uxm-tabs-underline-*` knob reaches it.

## Design tokens (MODO-configurable)

| Token | Group / name | Used for |
|-------|--------------|----------|
| `--color-border` | Borders / Border | Baseline rule. |
| `--color-text-muted` | Text / Text Muted | Inactive tab text. |
| `--color-text` | Text / Text | Hover + active tab text. |
| `--color-accent-bold` | Accent / Accent Bold | Active underline bar. |

## States & variants

| State / variant | Trigger | Visual |
|-----------------|---------|--------|
| Inactive | `value !== option.value` | Muted text. |
| Hover | `:hover`, or the `uxm-tabs-underline__tab--state-hover` class | Text shifts to `--uxm-tabs-underline-hover-text` (0.15s transition). The class forces it on a still tab, as Studio's showcase does. |
| Focus | `:focus-visible`, or the `uxm-tabs-underline__tab--state-focus` class | `--uxm-tabs-underline-focus-text` and a 2px `--uxm-tabs-underline-focus-ring` outline. |
| Active | `value === option.value` | Accent text + bottom bar (`::after`) overlapping the baseline rule. |
| Disabled | `option.disabled` | Native `disabled` styling; click no-ops, removed from tab order. |
| Overflow | `overflow="menu"`, tabs wider than the container | Tabs that don't fit fold into a "+n more" trigger styled as a tab, with a chevron; the active tab stays in the row. |

## Accessibility

- Renders `role="tablist"` on the wrapper and `role="tab"` + `aria-selected` on each button.
- No `aria-controls` wiring to a tab panel — consumers are responsible for that linkage and for marking the corresponding panel with `role="tabpanel"`.
- Keyboard: roving tabindex, so the strip is one Tab stop (the active tab). `ArrowLeft` / `ArrowRight` and `Home` / `End` move between tabs and select them, skipping disabled ones.
- With `overflow="menu"`: the arrows move between the tabs in the row. The "+n more" trigger is the next Tab stop, a button with `aria-haspopup="menu"` beside the tablist (a tablist may only own tabs), and its menu takes the arrows, `Enter` and `Escape`. The hidden measuring row is `aria-hidden` and `inert`.
- Disabled tabs use the native `disabled` attribute, which removes them from the tab order.
- The active-state underline depends on colour; pair with the text-weight bump (already automatic) to communicate selection without colour alone.
