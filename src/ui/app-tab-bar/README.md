# AppTabBar

A phone app's bottom navigation: three to five destinations, each an icon over its label, the current one marked, within reach of a thumb. An optional **More** item opens a menu of the rest.

It's built for customer-facing apps with a handful of places to go. Back-office tools with deep navigation keep `AppSidebar`. Put the bar in `PageShell`'s `bottomBar`, which makes it the shell's last row under the scrolling content and, with `bottomBarAt`, shows it only on narrow screens.

## Usage

```tsx
import { AppTabBar, PageShell, AppTopBar, FilterTabs } from '@viax.io/uxm';
import NextLink from 'next/link';

<AppTabBar
  aria-label="Main"
  linkAs={NextLink}
  value="quotes"
  items={[
    { key: 'home', label: 'Home', icon: 'home', href: '/' },
    { key: 'quotes', label: 'Quotes', icon: 'document-text', href: '/quotes', count: 2 },
    { key: 'orders', label: 'Orders', icon: 'business-interaction', href: '/orders' },
    { key: 'invoices', label: 'Invoices', icon: 'coins', href: '/invoices' },
  ]}
  more={{
    items: [
      { key: 'deliveries', label: 'Deliveries', onSelect: () => router.push('/deliveries') },
      { key: 'rebates', label: 'Rebates', onSelect: () => router.push('/rebates') },
    ],
  }}
/>
```

### In the shell, on phones only

Render the nav twice and hand over at one width: tabs in the top bar above it, the tab bar at or below it. CSS decides, so the first paint is right and nothing waits for hydration.

```tsx
<PageShell
  topBar={<AppTopBar brand={<Logo />} search={<FilterTabs aria-label="Main" options={tabs} value={page} />} hideSearchAt={640} />}
  bottomBar={<AppTabBar aria-label="Main" items={items} value={page} />}
  bottomBarAt={640}
>
  {children}
</PageShell>
```

## Props

Extends `HTMLAttributes<HTMLElement>`: any standard attribute is forwarded to the `<nav>` root.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `items` | `AppTabBarItem[]` | – | **Required.** Three to five destinations. Above five (More counted as one) a warning is logged outside production. |
| `value` | `string` | – | The current item's key. A key from `more.items` marks More as current and that entry `current` in its menu (a check and `aria-current`). A main item's key wins over an entry the app marked `current` itself, and an entry's key wins over the `current` the app left on other entries, so one place is current at most. Nothing is current when unset. |
| `linkAs` | `ElementType` | `'a'` | The router's link for items with an `href` (`next/link`, or an `href` → `to` adapter for React Router). Same prop as `FilterTabs` and `AppSidebar`. |
| `more` | `AppTabBarMore` | – | Adds a last item that opens the shipped `Menu` upward with the destinations that don't fit. |
| `indicator` | `'pill' \| 'line'` | `'pill'` | How the current item is marked: a pill behind its icon, or a line along the bar's top edge. |
| `aria-label` | `string` | – | **Required.** Names the `nav` landmark (a page can have several navs). |
| `className` | `string` | – | Merged with the root class. |

### `AppTabBarItem`

| Field | Type | Description |
|-------|------|-------------|
| `key` | `string` | Stable identity, matched against `value`. |
| `label` | `string` | Always shown under the icon: there are no icon-only items. |
| `icon` | `string` | A glyph id, as `Icon` takes (`home`, `document-text`, …). |
| `href` | `string` | Where the item goes. Rendered through `linkAs`; a modified click (cmd, ctrl, shift, alt) doesn't call `onSelect`. |
| `onSelect` | `() => void` | Called on a pick. Without an `href` the item is a `<button>` that runs it. |
| `count` | `number` | A badge on the icon, shown when positive and read with the label ("Quotes 2"). |
| `countMax` | `number` | Cap for `count`: above it the badge reads `<max>+`. Default `99`. |
| `disabled` | `boolean` | Dimmed and inert. A disabled link has no `href` and is out of the Tab order. |

### `AppTabBarMore`

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `items` | `MenuEntry[]` | – | **Required.** `Menu`'s own entries, so separators, `current`, subtitles and icons work as everywhere else. They are actions, not links: navigate in `onSelect` (`router.push`). A page under More therefore has no middle-click or open-in-new-tab; keep the destinations people open side by side in the main items. |
| `label` | `string` | `'More'` | The trigger's label, and the menu's accessible name. |
| `icon` | `string` | `'ellipsis-horizontal'` | The trigger's glyph. |

## CSS variables

| Variable | Fallback token | Default | Affects |
|----------|----------------|---------|---------|
| `--uxm-app-tab-bar-bg` | `--color-card` | – | Bar background. |
| `--uxm-app-tab-bar-border-color` | `--color-border` | – | The hairline along the top. |
| `--uxm-app-tab-bar-height` | – | `56px` | Item height (never below 48px, the smallest tap target), before the safe-area inset. |
| `--uxm-app-tab-bar-item-color` | `--color-text-muted` | – | Icon and label of an item that isn't current. |
| `--uxm-app-tab-bar-item-hover-color` | `--color-text` | – | The same on hover. |
| `--uxm-app-tab-bar-item-active-color` | `--color-accent-bold` | – | Icon and label of the current item. |
| `--uxm-app-tab-bar-indicator-color` | `--color-accent-subtle` | – | The pill behind the current item's icon. |
| `--uxm-app-tab-bar-pill-width` / `-pill-height` / `-pill-radius` | – | `56px` / `28px` / `999px` | The pill's size and corners (the icon is centred in it). |
| `--uxm-app-tab-bar-line-color` | – | `currentColor` | `indicator="line"`: the line, in the current item's colour unless set. |
| `--uxm-app-tab-bar-line-thickness` / `-line-inset` | – | `3px` / `16px` | The line's thickness and its inset from the item's sides. |
| `--uxm-app-tab-bar-icon-size` | – | `22px` | Glyph size. |
| `--uxm-app-tab-bar-item-gap` | – | `4px` | Space between icon and label. |
| `--uxm-app-tab-bar-item-padding-x` / `-item-padding-y` | – | `4px` / `6px` | Item padding. |
| `--uxm-app-tab-bar-label-font-size` | – | `12px` | Label size (times `--type-scale`). |
| `--uxm-app-tab-bar-label-font-weight` | `--font-weight-medium` | `500` | Label weight. |
| `--uxm-app-tab-bar-label-text-transform` | – | `none` | Label case. |
| `--uxm-app-tab-bar-count-bg` / `-count-text` | `--color-accent-bold` / `--color-text-inverse` | – | The count badge on the icon. |
| `--uxm-app-tab-bar-focus-ring` | `--color-accent` | – | Focus ring, drawn inside the item. |
| `--uxm-app-tab-bar-disabled-opacity` | – | `0.5` | A disabled item's opacity. |

## Design tokens (MODO-configurable)

| Token | Group / name | Used for |
|-------|--------------|----------|
| `--color-card` | Surfaces / Card | Bar background. |
| `--color-border` | Borders / Border | Top hairline. |
| `--color-text-muted` | Text / Text Muted | Items that aren't current. |
| `--color-text` | Text / Text | Hover. |
| `--color-accent-bold` | Accent / Accent Bold | The current item; the count badge. |
| `--color-accent-subtle` | Accent / Accent Subtle | The pill indicator. |
| `--color-accent` | Accent / Accent | Focus ring. |

## States & variants

| State / variant | Trigger | Visual |
|-----------------|---------|--------|
| Default | – | Equal columns, icon over label in the muted colour, a hairline on top. |
| Current | `value` is the item's key | Active colour, plus the pill behind the icon (or the line on top). |
| More current | `value` is a key in `more.items`, or an entry is `current` (and no main item matches `value`) | The More item is marked as current (`aria-current="true"`), and the entry shows a check in the menu. |
| Line indicator | `indicator="line"` | No pill; a line along the top of the current item. |
| Count | `count > 0` | A solid badge on the icon's corner. |
| Disabled | `disabled` | Dimmed and inert: no hover. |
| Phone with a home indicator | the device reports a bottom safe-area inset | The bar pads its foot by it (`env(safe-area-inset-bottom)`); needs `viewport-fit=cover` in the page's viewport meta to be non-zero. |

## Accessibility

- A `nav` landmark named by `aria-label`, holding links with `aria-current="page"` on the current one (buttons get `aria-current="true"`). Not a `tablist`: these are destinations, not tabs over one panel.
- Labels are always visible, so nothing depends on recognising an icon.
- More is a `<button>` with `aria-haspopup="menu"` and `aria-expanded`, and its menu keeps `Menu`'s keyboard handling (arrows, Enter, Escape). When the current page is under it, the button carries `aria-current="true"` and the page's row in the menu is marked current.
- A count is read with its item's label ("Quotes 2"); the badge on the icon is `aria-hidden`, the sighted stand-in.
- The current item is marked by its colour **and** the pill or line, never by colour alone.
- The focus ring is drawn inside the item, since the bar runs edge to edge.
- The indicator's transition is off under `prefers-reduced-motion`.
