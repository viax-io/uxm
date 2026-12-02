# PageShell

A two-axis application chrome — left sidebar + top bar + scrollable content — wrapping any page layout. Owns the full viewport height (`100%`), the surface background, and the content area's scroll behaviour.

`variant` controls the content area only — sidebar and top bar always render whatever you pass. `standard` is the default padded, scrollable area for normal product pages; `canvas` is full-bleed and non-scrolling for diagram surfaces and lifecycle modelers (where the canvas owns its own scrolling / panning).

## Usage

```tsx
import { PageShell, AppSidebar, AppTopBar } from '@viax.io/uxm';

function App({ children }) {
  return (
    <PageShell
      sidebar={<AppSidebar />}
      topBar={<AppTopBar title="Users" />}
    >
      {children}
    </PageShell>
  );
}

// Canvas variant for a lifecycle modeler:
function LifecyclePage({ children }) {
  return (
    <PageShell variant="canvas" sidebar={<AppSidebar />} topBar={<BackLinkBar />}>
      {children}
    </PageShell>
  );
}
```

## Props

Extends `HTMLAttributes<HTMLDivElement>` — any standard div attribute is forwarded to the root.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `variant` | `'standard' \| 'canvas'` | `'standard'` | Content-area behaviour. `standard` scrolls with padding; `canvas` is full-bleed and non-scrolling. |
| `sidebar` | `ReactNode` | – | Left navigation. Typically `<AppSidebar />`. Slot collapses when omitted. |
| `topBar` | `ReactNode` | – | Top header. Anything you want, or omit / `null` to render no header. |
| `topBarPlacement` | `'beside' \| 'above'` | `'beside'` | Where the top bar sits. `beside`: the sidebar runs the full height and the top bar heads the column to its right (the brand lives in the sidebar). `above`: the top bar spans the window and the sidebar starts under it (the brand lives in the top bar; pair with `AppSidebar` without `brand` and `toggle="edge"`). |
| `bottomBar` | `ReactNode` | – | A bar under the content, typically `<AppTabBar />` on a phone. It is the shell's last row, so the content (the scroller) ends above it and nothing is ever hidden under it. With `topBarPlacement="above"` it spans the full width; with `beside` it ends the column beside the sidebar. |
| `bottomBarAt` | `640 \| 768 \| 960 \| 1024` | – | Viewport width at or below which `bottomBar` shows; above it the bar is hidden. Unset, it shows at every width. Pair it with `AppTopBar`'s `hideSearchAt` at the same value. |
| `children` | `ReactNode` | – | **Required.** Page content, rendered into the scrollable (or full-bleed) `<main>`. |
| `className` | `string` | – | Merged with `uxm-page-shell` and the variant modifier. |
| _(any native div attribute)_ | – | – | Spread onto the root `<div>`. |

### A bottom bar on phones

A customer-facing app with a handful of destinations puts them at the bottom of a phone's screen. Render the nav twice and let one width hand over:

```tsx
<PageShell
  topBarPlacement="above"
  topBar={<AppTopBar brand={<Logo />} search={<FilterTabs aria-label="Main" options={tabs} value={page} linkAs={Link} />} hideSearchAt={640} />}
  bottomBar={<AppTabBar aria-label="Main" items={items} value={page} linkAs={Link} more={{ items: rest }} />}
  bottomBarAt={640}
>
  {children}
</PageShell>
```

- **CSS decides, not JavaScript.** One media query per value shows the bar at or below the width (and `hideSearchAt` hides the top-bar tabs on the same edge), so there's no `matchMedia`, no hydration flash, and the first paint is already right.
- **Nothing hides under it.** The bar is a flex row after `<main>`, not `position: fixed`, so the content scrolls above it. That relies on the shell filling the viewport (`height: 100%` on its parents), as the rest of the shell does.
- **The breakpoint is the window.** Below `768px` an `AppSidebar` is already an off-canvas drawer, so a value of `640` or `768` hands over with no sidebar beside the content.

### `PageShellVariant`

```ts
type PageShellVariant = 'standard' | 'canvas';
```

Exported as a string union for consumers building variant-switch controls.

## CSS variables

| Variable | Fallback token | Default | Affects |
|----------|----------------|---------|---------|
| `--uxm-page-shell-bg` | `--color-surface` | – | Root shell background (also shows through any negative space between sidebar / top bar / content). |
| `--uxm-page-shell-background` | `--uxm-page-shell-bg` | – | Any `background` value — a gradient, or an image with its position, size and repeat — painted instead of the colour knob. Unset by default. A gradient or an opaque image covers the colour; for a transparent pattern put the colour in the value's last layer (`url(/grid.svg) 0 0 / 30px 30px, var(--color-surface)`). A Studio save keeps only `https://` and root-relative (`/…`) `url()`s; any other url (`data:`, `./…`) drops the whole value, and the colour knob paints. So does `image-set()` / `image()`, a backslash, a `/*` comment, or an unclosed bracket or quote (`linear-gradient(135deg, red`), which would otherwise swallow the rest of the stylesheet. Use it for a page-wide texture such as grid paper. |
| `--uxm-page-shell-content-padding` | – | `0` | Content-area padding in `standard` variant only. Ignored in `canvas`. |

## Design tokens (MODO-configurable)

| Token | Group / name | Used for |
|-------|--------------|----------|
| `--color-surface` | Surfaces / Surface | Default shell background. |

## States & variants

| State / variant | Trigger | Visual |
|-----------------|---------|--------|
| `standard` | `variant="standard"` (or omitted) | Content area scrolls vertically; respects `--uxm-page-shell-content-padding`. |
| `canvas` | `variant="canvas"` | Content area is non-scrolling (`overflow: hidden`) with zero padding; consumer canvas owns its own scroll / pan. |
| Sidebar-less | `sidebar` omitted | Sidebar slot is not rendered; body flexes to full width. |
| TopBar-less | `topBar` omitted | Top-bar row collapses; content takes the full vertical space. |
| With a bottom bar | `bottomBar` passed | A last row under the content (`__bottom-bar`); with `bottomBarAt`, shown only at or below that viewport width. |

## Accessibility

- Renders a semantic `<main>` for the content area — assistive tech treats it as the page's primary landmark. Use a single `PageShell` per page so there is exactly one `<main>`.
- The sidebar / top bar slots are plain `<div>`s; consumers should pass landmarks (`<nav>`, `<header>`) inside if they want a richer landmark structure.
- Height is hard-coded to `100%` — the consumer must size the parent container (typically `html, body { height: 100% }` or a layout root with explicit height) for the scroll behaviour to engage.
- Focus order follows source: sidebar → top bar → main content → bottom bar. Keep this in mind when adding skip-links.
- No keyboard shortcuts are provided; canvas variants should add their own focus-trap / shortcuts as needed.
