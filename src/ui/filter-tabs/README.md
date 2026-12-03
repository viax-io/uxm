# FilterTabs

A compact, label-only segmented control for switching between filtered views of the same dataset (e.g. "All / Active / Archived"). Renders as a horizontal pill track with an animated active-tab background.

`FilterTabs` is a single component that maps an `options` array to a `role="tablist"` of `<button role="tab">` elements. Selection works both controlled (`value` + `onChange`) and uncontrolled (`defaultValue`, internal `useState`). Per-tab `disabled` flags render as inert (clicks are dropped before reaching `onChange`).

## Usage

```tsx
import { FilterTabs } from '@viax.io/uxm';

function Example() {
  const [status, setStatus] = useState('all');

  return (
    <FilterTabs
      value={status}
      onChange={setStatus}
      options={[
        { value: 'all', label: 'All' },
        { value: 'active', label: 'Active' },
        { value: 'archived', label: 'Archived', disabled: true },
      ]}
    />
  );
}
```

### As navigation

Give the options an `href` and the bar navigates instead of filtering: it renders a `<nav>` of links, the option matching `value` carries `aria-current="page"`, and pass the router's link as `linkAs` so a click doesn't reload the document. Pass the current route as `value`, and name the bar with `aria-label`.

```tsx
import NextLink from 'next/link';

<FilterTabs
  aria-label="Sections"
  value={section}
  linkAs={NextLink}
  options={[
    { value: 'home', label: 'Home', href: '/' },
    { value: 'orders', label: 'Orders', href: '/orders' },
  ]}
/>
```

It looks exactly like the tab mode; only the semantics change. Links aren't tabs (a tab shows a panel, a link goes somewhere), so there's no `tablist` and no arrow-key roving: each link is its own Tab stop, as in any nav. A disabled option renders as `<span role="link" aria-disabled="true">`, with no `href`, out of the Tab order. An option without an `href` in a navigation bar renders as a plain button that only reports the pick, and carries `aria-current="true"` while picked. Without `value` or `defaultValue` no link is current (the bar can't know the route), unlike the tab mode, which selects the first tab. Keep navigation mode controlled, with the current route as `value`: a modified click (Cmd / Ctrl / Shift, middle button) opens the link elsewhere and doesn't change the selection.

### With a More menu

When a bar has more places than fit as pills, put the rest under `more`. It adds a last pill, inside the `nav`, that opens the shipped `Menu`. While the current page is one of its entries, the pill shows as current, like a current tab, and the entry is checked in the menu.

```tsx
<FilterTabs
  aria-label="Main"
  linkAs={NextLink}
  value="finance-reviews"
  options={[
    { value: 'home', label: 'Home', href: '/' },
    { value: 'subscriptions', label: 'Subscriptions', href: '/subscriptions' },
    { value: 'products', label: 'Products', href: '/products' },
  ]}
  more={{
    items: [
      { key: 'quotes', label: 'Extended warranty quotes', onSelect: () => router.push('/quotes') },
      { key: 'finance-reviews', label: 'Finance reviews', onSelect: () => router.push('/finance-reviews') },
    ],
  }}
/>
```

The rules are `AppTabBar`'s:
- An option matching `value` wins. Then nothing under More is current, even an entry marked `current`, so two pills are never current at once.
- Otherwise, an entry whose `key` matches `value` is the one current entry, whatever `current` the app left on the others, and More shows as current.
- With no key matching `value`, the entries the app marked `current` stand, and they make More current.
- A pick runs the entry's `onSelect`, then `onChange(key)`. Uncontrolled, More then shows as current.

The entries are actions, not links: navigate in `onSelect`. A page under More therefore has no middle-click or open-in-new-tab, so keep the places people open side by side as options. `more` works in navigation mode only; in tab mode it isn't rendered and a warning is logged outside production, because a menu button is not a tab. To fold filters by width, use `TabsUnderline` with `overflow="menu"`.

## Props

### `FilterTabsProps`

Extends `Omit<HTMLAttributes<HTMLDivElement>, 'onChange'>` — any standard div attribute (id, style, data-*, aria-*) is forwarded to the root tablist.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `options` | `FilterTabsOption[]` | – | **Required.** Tab descriptors; render order matches array order. |
| `value` | `string` | – | Controlled selected value. When provided, internal state is ignored. |
| `defaultValue` | `string` | first non-disabled option's `value` | Uncontrolled initial selection. Ignored when `value` is provided. |
| `onChange` | `(value: string) => void` | – | Fires when a non-disabled tab is selected (in navigation mode, when a link is clicked). |
| `linkAs` | `ElementType` | `'a'` | The router's link for options with an `href` (`next/link`, or an `href` → `to` adapter for React Router). Same prop as `Link`, `BackLink`, `Breadcrumb` and `AppSidebar`. |
| `more` | `FilterTabsMore` | – | Navigation mode only: a last pill opening a menu of the places that don't fit (see [With a More menu](#with-a-more-menu)). |
| `className` | `string` | – | Merged with the root class via `cn`. |
| _(any native div attribute)_ | – | – | Spread onto the root: `<div role="tablist">`, or the `<nav>` in navigation mode. |

### `FilterTabsOption`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `value` | `string` | yes | Unique identifier; emitted to `onChange` and used as the React key. |
| `label` | `string` | yes | Visible tab text. |
| `disabled` | `boolean` | no | Inert tab; selection is a no-op and the native `disabled` attribute is forwarded. |
| `href` | `string` | no | Where the option navigates. On any option, it switches the bar to navigation mode (see [As navigation](#as-navigation)). |

### `FilterTabsMore`

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `items` | `MenuEntry[]` | – | **Required.** `Menu`'s own entries, so separators, `current`, subtitles and icons work as everywhere else. Actions, not links: navigate in `onSelect`. |
| `label` | `string` | `'More'` | The pill's label, and the menu's accessible name. |
| `placement` | `PopoverPlacement` | `'bottom-end'` | Where the menu opens. |

The More pill is a tab, so every knob below reaches it, the active look included. It adds a `chevron-down` sized in `em`, which follows `--uxm-filter-tabs-font-size` and turns while the menu is open. The menu itself takes `Menu`'s knobs.

## CSS variables

| Variable | Fallback token | Default | Affects |
|----------|----------------|---------|---------|
| `--uxm-filter-tabs-track-bg` | `--color-surface` | – | Outer track background. |
| `--uxm-filter-tabs-track-border` | `--color-border` | – | Outer track border colour. |
| `--uxm-filter-tabs-track-radius` | – | `8px` | Outer track corner radius. |
| `--uxm-filter-tabs-track-padding` | – | `2px` | Inner padding around tabs. |
| `--uxm-filter-tabs-gap` | – | `0px` | Gap between tabs. |
| `--uxm-filter-tabs-tab-radius` | – | `6px` | Per-tab corner radius. |
| `--uxm-filter-tabs-padding-x` | – | `12px` | Horizontal tab padding. |
| `--uxm-filter-tabs-padding-y` | – | `6px` | Vertical tab padding. |
| `--uxm-filter-tabs-font-size` | – | `12px` | Tab label font size. |
| `--uxm-filter-tabs-font-weight` | `--font-weight-medium` | `500` | Inactive tab font weight (active forced to `600`). |
| `--uxm-filter-tabs-text-transform` | – | `none` | Tab label case: `none` \| `uppercase` \| `capitalize` \| `lowercase`. |
| `--uxm-filter-tabs-white-space` | – | `inherited` | Label wrapping: `normal` \| `nowrap`. Unset, the label inherits its wrapping, as before; `nowrap` keeps a squeezed label on one line (the control grows instead). |
| `--uxm-filter-tabs-letter-spacing` | – | `normal` | Tab label tracking (Studio saves `em`). |
| `--uxm-filter-tabs-inactive-text` | `--color-text-muted` | – | Inactive tab label colour. |
| `--uxm-filter-tabs-active-bg` | `--color-card` | – | Active tab background. |
| `--uxm-filter-tabs-active-text` | `--color-text` | – | Active tab label colour. |

## Design tokens (MODO-configurable)

| Token | Group / name | Used for |
|-------|--------------|----------|
| `--color-surface` | Surfaces / Surface | Track background. |
| `--color-border` | Borders / Border | Track border. |
| `--color-text-muted` | Text / Text Muted | Inactive tab label. |
| `--color-card` | Surfaces / Card | Active tab background. |
| `--color-text` | Text / Text | Active tab label. |

The token group / name pairs map 1-to-1 to entries in `themeTokens` (`src/tokens/index.ts`) — that array is the canonical source for MODO's editor UI.

## States & variants

| State / variant | Trigger | Visual |
|-----------------|---------|--------|
| Inactive | Default | Muted text, transparent background. |
| Active | `option.value === value` | Card-coloured pill behind label, `font-weight: 600`, `--shadow-xs` drop shadow. |
| Hover | `:hover` on tab | Background/colour transition (0.15s); no explicit hover colour — relies on transition baseline. |
| Disabled | `option.disabled` | Native `disabled` attribute; `onChange` not fired. |
| More current | `value` is a key in `more.items`, or an entry is `current` (and no option matches `value`) | The More pill takes the active look and `aria-current="true"`; the entry shows a check in the menu. |

## Accessibility

- Uses `role="tablist"` on the root and `role="tab"` + `aria-selected` on each button, matching the WAI-ARIA Tabs pattern.
- Each tab is a native `<button type="button">` — `Space` / `Enter` activates, `Tab` / `Shift+Tab` moves focus.
- Roving `tabindex`: only the active tab is a Tab stop; `ArrowLeft` / `ArrowRight` / `Home` / `End` move between tabs and select (automatic activation).
- In navigation mode the bar is a `<nav>` of links with `aria-current="page"` on the active one; no tab roles, and each link is its own Tab stop.
- With `more`, the More pill is a `<button>` inside the `nav`, with `aria-haspopup="menu"` and `aria-expanded`, and is its own Tab stop like the links. The menu keeps `Menu`'s keyboard handling. When the current page is under it, the pill carries `aria-current="true"` (not `page`: it opens a menu rather than going somewhere), so a screen reader hears "More, current", and the page's row in the menu is marked current. The chevron is decorative.
- No `aria-controls` link to a tabpanel is rendered; if you're driving a panel, set `aria-controls` via the spread props or wrap the consumer in your own tabpanel structure.
- Disabled tabs forward the native `disabled` attribute, so they're removed from the tab order and announced as unavailable.
