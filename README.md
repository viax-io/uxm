# @viax.io/uxm

**React 19 UI primitives, design tokens, and theming previews — packaged as a standalone library.**

BEM-classed components, a single design-token layer, and themable previews. Framework-agnostic React 19 — distributed as ESM + CJS with first-class `.d.ts`, no runtime dependencies beyond React, and `sideEffects: ["**/*.css"]` for full tree-shaking.

**Server Components.** The modules that need the browser (hooks, context, their own event handlers) start with `'use client'`, so a Next.js App Router server page can render the atoms directly: `Card`, `Stack`, `Tabs`, `Thumbnail`, `Avatar` and the rest, with no client wrapper of its own. Pure layout atoms stay server components. What a server page still can't do is pass a function prop (`onChange`, `renderTrigger`, a `DataTable`'s `rowKey` or `render` columns); a component that needs one belongs in your own client component. In an SPA the directive does nothing; an older Rollup-based build (Vite 3–5) may log "Module level directives cause errors when bundled, 'use client' was ignored", a harmless warning.

## What's in this package

- **UI primitives** (`@viax.io/uxm/ui`) — BEM-classed React 19 components.
- **Icon registry** (`@viax.io/uxm/ui`) — `ICONS`, `ICON_IDS`, `ICON_OPTIONS`, `getIcon`, `registerIcons`, `matchesIconQuery`, `IconDef`, `IconName`, `IconOption` for tooling that enumerates or searches the bundled icon set, and for adding your own glyphs to it; see [`icon`](src/ui/icon/README.md).
- **Design tokens** (`@viax.io/uxm/tokens`) — the canonical `themeTokens` array, the `shadowTokens` elevation array, helpers (`findToken`, `resolveHex`, `isTokenValue`, `flatShadowTokens`, `isShadowColorToken`), and the `ThemeToken` and `ShadowToken` types.
- **Behaviour hooks** (`@viax.io/uxm/hooks`) — `useDismiss`, `useFocusTrap`, `useFocusOnMount`, `useRovingTabIndex`, `useScrollLock`, `usePortal`, `useToastStore` for hosts composing their own floating layers or keyboard widgets.
- **Themable previews** (`@viax.io/uxm/previews`) — preview components (one per atom, plus composite previews) used by host shells like MODO's brand-settings editor to render live, knob-driven theme exploration.
- **Studio** (`@viax.io/uxm/studio`) — `UxmApp`, the full design workbench MODO serves at `/uxm`, backend-decoupled through the `StudioPersistence` contract; see [Studio](#studio).
- **Realm themes** (`@viax.io/uxm/themes`, `@viax.io/uxm/themes/react`) — the realm's UXM config document (themes and which portal wears which), every change to it as data (`applyUxmConfigOp`), and `UxmThemeStyle` to apply a theme to a page; the theme and portal managers over it ship in `@viax.io/uxm/studio`. See [Realm themes and portals](#realm-themes-and-portals).
- **WCAG / contrast helpers** (`@viax.io/uxm`) — `contrastRatio`, `parseColor`, `rgbToHex`, `suggestAccessibleColor`, `suggestAccessibleToken`, `wcagLevel`, plus `RGB` and `TokenCandidate` types.
- **Default stylesheets** — `@viax.io/uxm/ui.css` (component primitive defaults) and `@viax.io/uxm/tokens.css` (token declarations), plus the opt-in page baseline `@viax.io/uxm/base.css`.
- **CDN bundles** (`https://uxm.viax.io/<version>/…`) — self-contained `<script>`/`<link>` builds of the UI primitives + styles for pages that can't use npm; see [CDN usage](#cdn-usage).

## Install

```bash
npm i @viax.io/uxm
```

Every example in this README imports from `@viax.io/uxm` and its subpaths.

> **No npm or bundler?** (a static page, a prototype, an embed) Load uxm straight from the CDN
> with `<script>`/`<link>` tags instead — see [CDN usage](#cdn-usage). If the project has a
> bundler, stick with `npm i`.

> **Tip: install under an alias.** viax apps install the package as `uxm` so the real name
> appears once, in `package.json`, and imports stay short and rename-proof:
>
> ```bash
> npm i uxm@npm:@viax.io/uxm@latest
> ```
>
> That writes `"uxm": "npm:@viax.io/uxm@^4.40.1"` and lets you write `import { Button } from 'uxm/ui'`
> or `import 'uxm/tokens.css'`. The subpath exports are identical under either name — read `@viax.io/uxm`
> as `uxm` throughout.

Peer deps: `react@^19`, `react-dom@^19`. Node `>=20` for local dev.

Published publicly on npm — no registry configuration, credentials or VPN required for a plain
`npm i @viax.io/uxm` against the default npm registry.

> **If your project's default registry points at Nexus** (`registry=https://nexus.viax.tech/repository/viax-npm/`
> in `.npmrc` — the common viax-internal setup), add a scope override so this package still
> resolves straight from npm:
> ```
> @viax.io:registry=https://registry.npmjs.org/
> ```
> Nexus mirrors `registry.npmjs.org` with a delay, so installing right after a fresh release can
> 404 or silently resolve a stale version through Nexus without this override.

## Quick start

Import both stylesheets once, at your application entry point:

```ts
// e.g. src/main.tsx
import '@viax.io/uxm/tokens.css';
import '@viax.io/uxm/ui.css';
import '@viax.io/uxm/base.css'; // optional: the page baseline, see below
```

The library styles its own atoms and nothing else. `base.css` is the opt-in page baseline the atoms rely on:
- a `border-box` reset;
- `height: 100%` on `html`, `body` and `#root`, so `PageShell` can bound its own scroll;
- the brand font on the document;
- `body` with no margin and the surface and text colours, in both themes;
- `font: inherit` on raw form controls.

Every rule is wrapped in `:where()` (specificity 0), so any rule of your own wins. Skip it if your app already has these. One trade-off: on a page that scrolls the whole document instead of using `PageShell`, a `position: sticky` child of `body` or `#root` stops sticking after one screen. Override with `#root { height: auto }`. The height chain names `#root`, the Vite / CRA mount node. If your app mounts elsewhere (Next.js `#__next`, a Remix or Astro layout with no wrapper, your own id), give that node `height: 100%` yourself, or `PageShell` gets no definite height and its content area won't scroll on its own.

Then use the primitives anywhere:

```tsx
import { ButtonPrimary, Icon } from '@viax.io/uxm/ui';

export function Page() {
  return (
    <ButtonPrimary>
      <Icon glyph="sparkle" /> Hello UXM
    </ButtonPrimary>
  );
}
```

Consume tokens programmatically:

```ts
import { themeTokens, findToken, resolveHex } from '@viax.io/uxm/tokens';

const accent = findToken('--color-accent-bold');
const hex = resolveHex(accent?.cssVar ?? '#000');
```

Both primary entry points are also re-exported from the root:

```ts
import { ButtonPrimary, themeTokens } from '@viax.io/uxm';
```

## Subpath exports

| Entry | Purpose |
|-------|---------|
| `@viax.io/uxm` | Root barrel — re-exports `ui` + `tokens` + WCAG helpers. |
| `@viax.io/uxm/ui` | All UI primitives + icon registry. Tree-shake-friendly per-component imports. |
| `@viax.io/uxm/ui.css` | Compiled component stylesheet — required for visual output. |
| `@viax.io/uxm/tokens` | `themeTokens` and `shadowTokens` arrays + `findToken` / `resolveHex` / `isTokenValue` / `flatShadowTokens` / `isShadowColorToken` + `ThemeToken` and `ShadowToken` types. |
| `@viax.io/uxm/tokens.css` | `--color-*` declarations on `:root`. |
| `@viax.io/uxm/base.css` | Opt-in page baseline — `border-box` reset, the height chain `PageShell` needs, the brand font and surface colours on the document; every rule in `:where()`. See [Quick start](#quick-start). |
| `@viax.io/uxm/hooks` | The behaviour hooks the atoms are built on — `useDismiss`, `useFocusTrap`, `useFocusOnMount`, `useRovingTabIndex`, `useScrollLock`, `usePortal`, `useToastStore` — for hosts composing their own floating layers or keyboard widgets. Pure React, no atom imports. Client-only: the modules carry no `'use client'` (a hook isn't a server/client boundary), so call them from a module that has it. |
| `@viax.io/uxm/previews` | Preview components for host shells building theme editors. **No preview symbol leaks into `/ui`** — see the tree-shake guarantee below. |
| `@viax.io/uxm/studio` | `UxmApp` (+ its `StudioAccount` type) + `UxmProvider` / `useUxm`, the component `registry`, the `StudioPersistence` contract and its three adapters (`createHttpPersistence`, `createClientPersistence`, `createReadOnlyPersistence`), and the theme / portal managers (`UxmThemesManager`, `UxmPortalsManager`, each also as `…Modal`). |
| `@viax.io/uxm/studio/i18n` | The studio's own translations — `STUDIO_LOCALES` (what ships), `resolveStudioLocale` / `getStudioLocaleMeta`, and `StudioI18nProvider` + `useStudioT` / `useStudioTp` / `useStudioI18n`. Translates the workbench chrome only, never the atoms; see [Studio localisation](#studio-localisation). |
| `@viax.io/uxm/studio/generate-css` | `generateOverridesCss` + the CSS sanitizers — turn saved studio overrides and a `BrandConfig` into a stylesheet on the server, without pulling in the workbench UI. |
| `@viax.io/uxm/themes` | The realm's UXM config document — read, resolve and change themes and portal assignments (`resolveTheme`, `listThemes`, `withThemeAdded`, …), theme/app/backup file import-export, `themeCss` / `scopeUxmCss`, the `UxmConfigSource` contract + `createGraphqlUxmConfigSource({ execute })`, every manager change as data (`UxmConfigOp` + `applyUxmConfigOp`), and the `createThemedPersistence` / `createDataUrlUpload` studio adapters. Isomorphic, no React. See [`src/themes/README.md`](src/themes/README.md). |
| `@viax.io/uxm/themes/react` | Applying a theme to a page: `UxmThemeStyle` (hook-free — renders in a server component, so no flash of the shipped look), `UxmFavicon` (light/dark by `data-theme`), `createUxmThemeStore` / `useUxmThemeStore`. |
| `@viax.io/uxm/studio.css` | Tailwind utilities for the studio shell + token declarations. Does **not** bundle the atom CSS — a studio host imports `ui.css` alongside it. |

## CDN usage

For pages that can't run npm at all — prototypes, CodePen repros, embeds in someone else's site — every release also publishes a handful of self-contained `<script>`/`<link>`-ready bundles, built by `npm run build:cdn` and uploaded automatically on release.

> **If your project has a bundler, this is not what you want.** Use [`npm i @viax.io/uxm`](#install) — the CDN bundles below exist specifically for pages that can't.

All files live at `https://uxm.viax.io/<version>/<file>` — versioned and immutable (`Cache-Control: public, max-age=31536000, immutable`). Pin an exact version, and use the same version across every file you load on one page.

Every release also overwrites `https://uxm.viax.io/latest/<file>` with the same files (`Cache-Control: no-cache` — browsers revalidate on every load). We use it in demos and prototypes that should always show the newest release. **Production use is not recommended yet** — it needs further research and a careful rollout, so production pages pin a version for now. What makes it risky today:

- it changes under you on every release, breaking changes included;
- the upload is not atomic, so for a few seconds during a release `latest/` can serve a new `uxm.esm.js` next to the previous `uxm.css`;
- the CDN edge currently caches `latest/` for about 5 minutes despite `no-cache`, so a page can lag behind a release — and different files can switch over at different moments;
- SRI does not work with it (see [below](#verifying-what-you-fetched-sri)).

`latest/cdn-manifest.json` → `version` tells you which release `latest/` currently holds.

| File | Format | React | For |
|---|---|---|---|
| `uxm.esm.js` | ESM, `react` / `react-dom` / `react/jsx-runtime` **external**; also exports `VERSION` (the release it was built from) | the host page's, via import map | pages that already have React 19 |
| `uxm.standalone.js` | IIFE, `window.UXM`, React **bundled in** | its own, inside the bundle | pages with **no** React at all |
| `uxm.css` | flattened `tokens.css` + `ui.css` | — | both |
| `uxm-base.css` | `base.css`, the opt-in page baseline | — | both, after `uxm.css` |
| `uxm-studio.esm.js` | ESM, React **and ui external** — imports `./uxm.esm.js` | the host page's, via import map | the studio workbench (`UxmApp`) — see [below](#studio--the-workbench-from-the-cdn) |
| `chunks/<locale>-<hash>.js` | ESM, one per studio locale, loaded lazily by `uxm-studio.esm.js` | — | never referenced directly |
| `uxm-studio.css` | the studio's own stylesheet | — | with `uxm-studio.esm.js`, after `uxm.css` |
| `uxm-generate-css.esm.js` | ESM, no deps | — | only if you need `generateOverridesCss` (the theming applier) |
| `uxm.esm.d.ts` / `uxm-studio.esm.d.ts` / `uxm-generate-css.esm.d.ts` | bundled `.d.ts` per JS artifact | needs `@types/react` | editor/type-check support |
| `cdn-manifest.json` | byte size, gzip size, `sha384` SRI hash per file, chunks included | — | verify what you fetched |

⚠️ **React 19 ships no UMD build.** The classic "two `<script>` tags from a CDN plus our UMD on top" isn't possible — that's why there are two separate formats above instead of one.

### ESM — page that already has React 19

```html
<script type="importmap">
{
  "imports": {
    "react": "https://esm.sh/react@19",
    "react-dom/client": "https://esm.sh/react-dom@19/client",
    "@viax.io/uxm/ui": "https://uxm.viax.io/4.49.0/uxm.esm.js"
  }
}
</script>
<link rel="stylesheet" href="https://uxm.viax.io/4.49.0/uxm.css" />
<script type="module">
  import { ButtonPrimary } from '@viax.io/uxm/ui';
  import { createElement } from 'react';
  import { createRoot } from 'react-dom/client';

  createRoot(document.getElementById('root')).render(createElement(ButtonPrimary, null, 'Hello UXM'));
</script>
```

### Standalone — page with no React

```html
<link rel="stylesheet" href="https://uxm.viax.io/4.49.0/uxm.css" />
<script src="https://uxm.viax.io/4.49.0/uxm.standalone.js"></script>
<script>
  const { React, createRoot, ButtonPrimary } = window.UXM;
  createRoot(document.getElementById('root')).render(React.createElement(ButtonPrimary, null, 'Hello UXM'));
</script>
```

⚠️ **Never load `uxm.standalone.js` on a page that already has another React instance** — two copies of React break hooks and context. If the page has React, use the ESM build above instead.

### Studio — the workbench from the CDN

`uxm-studio.esm.js` is the same `UxmApp` (and the rest of `@viax.io/uxm/studio`) as the npm package, for a page that already has React 19. It does **not** contain the components: it imports them from `./uxm.esm.js` — the sibling file in the same version folder — so the page holds one copy of ui. That is what keeps the studio and the host on one locale context and one toast store; a second copy would silently split both.

```html
<script type="importmap">
{
  "imports": {
    "react": "https://esm.sh/react@19",
    "react/jsx-runtime": "https://esm.sh/react@19/jsx-runtime",
    "react-dom": "https://esm.sh/react-dom@19",
    "react-dom/client": "https://esm.sh/react-dom@19/client",
    "@viax.io/uxm/ui": "https://uxm.viax.io/4.73.0/uxm.esm.js",
    "@viax.io/uxm/studio": "https://uxm.viax.io/4.73.0/uxm-studio.esm.js"
  }
}
</script>
<link rel="stylesheet" href="https://uxm.viax.io/4.73.0/uxm.css" />
<link rel="stylesheet" href="https://uxm.viax.io/4.73.0/uxm-studio.css" />
<script type="module">
  import { createElement } from 'react';
  import { createRoot } from 'react-dom/client';
  import { UxmApp, createReadOnlyPersistence } from '@viax.io/uxm/studio';

  createRoot(document.getElementById('root')).render(
    createElement(UxmApp, { persistence: createReadOnlyPersistence(), locale: 'de' }),
  );
</script>
```

- **Same version for both files.** Map `@viax.io/uxm/ui` to the `uxm.esm.js` in the **same** folder as `uxm-studio.esm.js`. The import map entry and the studio's own `./uxm.esm.js` then resolve to one URL, and the browser loads it once. A different version, or `uxm.standalone.js`, gives you two copies of ui.
- **A versioned path, not `latest/`.** The studio loads each locale's dictionary lazily from `chunks/`, and those file names change with every release. A release replaces `latest/` wholesale, removing the previous chunks, so a page that loaded the studio from `latest/` before a release gets a 404 the first time it switches language after it. The ~5-minute edge lag above can also pair a new `uxm-studio.esm.js` with an old `uxm.esm.js`.
- **`VERSION`** (`import { VERSION } from '@viax.io/uxm/ui'`) tells a CDN host which release it is running — there is no `node_modules/@viax.io/uxm/package.json` to read.
- **Default brand assets.** With no brand logo or icon configured, the studio shows `/viax-logo.svg` and `/viax-icon.svg` from the **host's** origin, exactly as the npm build does; serve them, or configure a brand.

### Required host baseline

A CDN page gets none of the resets a bundler-based app inherits from its own global stylesheet. Link `uxm-base.css` after `uxm.css`; skip it and the app renders in Times New Roman with inputs overflowing their containers:

```html
<link rel="stylesheet" href="https://uxm.viax.io/<version>/uxm.css" />
<link rel="stylesheet" href="https://uxm.viax.io/<version>/uxm-base.css" />
```

It is the same file npm consumers import as `@viax.io/uxm/base.css` (see [Quick start](#quick-start)). Releases before it shipped need the rules by hand:

```css
/* Releases before base.css: the same baseline by hand. */
*, *::before, *::after { box-sizing: border-box; }
html, body, #root { height: 100%; }
:root { --font-sans: var(--font-inter, 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif); }
html, body, #root { font-family: var(--brand-font, var(--font-sans)); }
button, input, select, textarea { font: inherit; }
body { margin: 0; color: var(--color-text); background-color: var(--color-surface); }
```

### Types

The `.d.ts` bundles need `@types/react` in your project — they extend React's own prop types (`ButtonHTMLAttributes` and friends), which aren't ours to inline. Fetch one alongside your CDN import and map it in `tsconfig.json`:

```sh
UXM=4.49.0
curl -fsSL -o types/uxm.esm.d.ts https://uxm.viax.io/$UXM/uxm.esm.d.ts
```

```json
{ "compilerOptions": { "paths": { "@viax.io/uxm/ui": ["./types/uxm.esm.d.ts"] } } }
```

If your project can take even a dev-only npm dependency, `npm i -D @viax.io/uxm@<version>` is simpler and gives every subpath's types at once — the curl route above exists for projects that can't.

### Verifying what you fetched (SRI)

`cdn-manifest.json` next to every version's files lists a `sha384` hash per file — pass it as `integrity` on the `<script>` tag:

```html
<script
  type="module"
  src="https://uxm.viax.io/4.49.0/uxm.esm.js"
  integrity="sha384-hYdrrlscSgQ/mygtET1TPR6Xhy33ni/34XknZ6ulVsSLU8SGO70Qse8i4UznFzEw"
  crossorigin="anonymous"
></script>
```

Don't put `integrity` on a `latest/` URL: its hashes change with every release, and the browser then refuses to run the script. SRI only makes sense on a versioned path.

## Component catalog

Every component folder ships a `README.md` documenting props, CSS variables, MODO-configurable design tokens, states/variants, and accessibility. Click through any name for the full reference.

> The catalog below covers every folder in `src/ui/`. If you add a component, add it here too — and keep `src/ui/` the authoritative source if the two ever drift.

### Forms & inputs
[`calendar`](src/ui/calendar/README.md) · [`checkbox`](src/ui/checkbox/README.md) · [`code-editor`](src/ui/code-editor/README.md) (CodeEditor + CodeBlock) · [`color-input`](src/ui/color-input/README.md) (ColorInput + ColorInputPopover) · [`currency-input`](src/ui/currency-input/README.md) · [`date-input`](src/ui/date-input/README.md) · [`editable-cell`](src/ui/editable-cell/README.md) · [`field-error`](src/ui/field-error/README.md) · [`file-upload`](src/ui/file-upload/README.md) · [`form-field`](src/ui/form-field/README.md) · [`input`](src/ui/input/README.md) (TextInput + Select + Textarea) · [`input-with-icon`](src/ui/input-with-icon/README.md) · [`number-input`](src/ui/number-input/README.md) · [`number-stepper`](src/ui/number-stepper/README.md) · [`password-input`](src/ui/password-input/README.md) · [`phone-input`](src/ui/phone-input/README.md) · [`pill-select`](src/ui/pill-select/README.md) · [`radio-group`](src/ui/radio-group/README.md) · [`range-slider`](src/ui/range-slider/README.md) · [`search-dropdown`](src/ui/search-dropdown/README.md) · [`slider`](src/ui/slider/README.md) · [`time-input`](src/ui/time-input/README.md) · [`toggle-switch`](src/ui/toggle-switch/README.md)

### Buttons & actions
[`back-link`](src/ui/back-link/README.md) · [`bulk-action-bar`](src/ui/bulk-action-bar/README.md) · [`button`](src/ui/button/README.md) (Primary/Secondary/Tertiary/Ghost) · [`button-group`](src/ui/button-group/README.md) · [`button-icon`](src/ui/button-icon/README.md) (deprecated → `icon-button` `variant="filled"`) · [`button-with-icon`](src/ui/button-with-icon/README.md) · [`icon-button`](src/ui/icon-button/README.md) · [`inline-action`](src/ui/inline-action/README.md) · [`link`](src/ui/link/README.md)

### Navigation
[`app-sidebar`](src/ui/app-sidebar/README.md) · [`app-tab-bar`](src/ui/app-tab-bar/README.md) · [`app-top-bar`](src/ui/app-top-bar/README.md) · [`breadcrumb`](src/ui/breadcrumb/README.md) · [`filter-tabs`](src/ui/filter-tabs/README.md) · [`menu`](src/ui/menu/README.md) · [`sidebar-nav-item`](src/ui/sidebar-nav-item/README.md) · [`sidebar-nav-trigger`](src/ui/sidebar-nav-trigger/README.md) · [`tabs`](src/ui/tabs/README.md) · [`tabs-underline`](src/ui/tabs-underline/README.md) · [`view-switcher`](src/ui/view-switcher/README.md)

### Overlays & floating layers
[`dialog`](src/ui/dialog/README.md) · [`hover-tooltip`](src/ui/hover-tooltip/README.md) · [`listbox`](src/ui/listbox/README.md) (Listbox + MultiListbox) · [`modal`](src/ui/modal/README.md) · [`option-list`](src/ui/option-list/README.md) · [`popover`](src/ui/popover/README.md) · [`toast`](src/ui/toast/README.md) (Toast + Toaster + the `toast.*` API)

### Feedback & status
[`badge`](src/ui/badge/README.md) · [`banner`](src/ui/banner/README.md) · [`chip`](src/ui/chip/README.md) · [`empty-state`](src/ui/empty-state/README.md) · [`error-page`](src/ui/error-page/README.md) · [`loader`](src/ui/loader/README.md) · [`progress-bar`](src/ui/progress-bar/README.md) · [`tag`](src/ui/tag/README.md) · [`tooltip`](src/ui/tooltip/README.md) (Tooltip + ContentTooltip)

### Layout & structure
[`card`](src/ui/card/README.md) · [`cluster`](src/ui/cluster/README.md) · [`detail-section`](src/ui/detail-section/README.md) · [`divider`](src/ui/divider/README.md) · [`inline-filter`](src/ui/inline-filter/README.md) · [`media-object`](src/ui/media-object/README.md) · [`page-header`](src/ui/page-header/README.md) · [`page-shell`](src/ui/page-shell/README.md) · [`responsive-grid`](src/ui/responsive-grid/README.md) · [`section-header`](src/ui/section-header/README.md) · [`side-flexpane`](src/ui/side-flexpane/README.md) · [`stack`](src/ui/stack/README.md) · [`surface`](src/ui/surface/README.md)

### Data display
[`avatar`](src/ui/avatar/README.md) · [`data-table`](src/ui/data-table/README.md) · [`disclosure`](src/ui/disclosure/README.md) · [`expandable-text`](src/ui/expandable-text/README.md) · [`heading`](src/ui/heading/README.md) · [`icon`](src/ui/icon/README.md) · [`icon-tile`](src/ui/icon-tile/README.md) · [`list`](src/ui/list/README.md) (List + ListItem) · [`meta-row`](src/ui/meta-row/README.md) · [`property-field`](src/ui/property-field/README.md) (PropertyField + PropertyGrid) · [`range-bar`](src/ui/range-bar/README.md) · [`stat-card`](src/ui/stat-card/README.md) · [`stepper`](src/ui/stepper/README.md) · [`table-card`](src/ui/table-card/README.md) · [`text`](src/ui/text/README.md) · [`thumbnail`](src/ui/thumbnail/README.md) · [`timeline-entry`](src/ui/timeline-entry/README.md) · [`type-overview-card`](src/ui/type-overview-card/README.md)

### Configuration editor
[`component-row`](src/ui/component-row/README.md) · [`config-component-row`](src/ui/config-component-row/README.md) · [`config-segment-item`](src/ui/config-segment-item/README.md) · [`explorer-list-item`](src/ui/explorer-list-item/README.md) · [`explorer-section`](src/ui/explorer-section/README.md) · [`segment-card`](src/ui/segment-card/README.md) · [`segment-row`](src/ui/segment-row/README.md)

### Localisation
[`language-switcher`](src/ui/language-switcher/README.md) · [`locale`](src/ui/locale/README.md) (UxmLocaleProvider + `useUxmLocale`)

### Lifecycle diagrams
[`lifecycle-connector`](src/ui/lifecycle-connector/README.md) · [`lifecycle-drop-slot`](src/ui/lifecycle-drop-slot/README.md) · [`lifecycle-edge-label`](src/ui/lifecycle-edge-label/README.md) · [`lifecycle-group-box`](src/ui/lifecycle-group-box/README.md) · [`lifecycle-minimap`](src/ui/lifecycle-minimap/README.md) · [`lifecycle-node-card`](src/ui/lifecycle-node-card/README.md) · [`lifecycle-terminal`](src/ui/lifecycle-terminal/README.md) · [`lifecycle-zoom-control`](src/ui/lifecycle-zoom-control/README.md)

## Design tokens & MODO theming

The library is built on a **two-layer customisation model**:

1. **Component-scoped CSS variables** (`--uxm-{component}-*`) — per-instance fine-tuning set inline or via a higher CSS scope. Each component README lists its full surface.
2. **Global design tokens** (`--color-*`) — declared on `:root` by `tokens.css`, consumed as fallbacks inside every component-scoped variable. This is the **MODO-configurable layer**: brand-settings UIs (like MODO's `BrandSettingsPreview`) edit these tokens centrally and instantly re-tint every consumer.

The canonical token catalogue lives in `src/tokens/index.ts` as the `themeTokens` array. Each entry carries:

- `name` — display label shown in MODO's brand-settings editor (e.g. `"Accent Bold"`)
- `cssVar` — the `--color-*` identifier consumed by components
- `hex` / `darkHex` — light/dark defaults
- `group` — one of `surfaces` · `text` · `borders` · `accent` · `highlights` · `categories` · `categorical` · `semantic` (`categorical` holds the purple / magenta / teal / cyan / orange colours behind `<Tag color>`, which carry no status meaning)
- `identity` (optional) — promotes the token into the brand editor's Identity section as a top-level knob; reserved for tokens that fan out (the accent base drives the whole ramp)

Elevation lives apart, in `shadowTokens` (`ShadowToken`: `name`, `cssVar`, `light`, `dark`): each entry is a whole `box-shadow` value per theme for a `--shadow-*` variable, because a shadow has no hex, swatch or contrast to check. Brand Settings edits them as text in its **Shadows** group, into the same token map as the colours. Card, TableCard, Menu, Listbox, Calendar and BulkActionBar also take a whole `--uxm-<component>-shadow` that wins over their shadow parts when set.

**A flat theme** comes from the token layer alone: `flatShadowTokens()` returns every `--shadow-*` box-shadow as `none` and every shadow colour (`--shadow-card-color`, and `--shadow-ink`, the black that Menu, Listbox, Calendar and BulkActionBar mix their own shadow from) as `transparent`. Write it into both modes of `brand.tokens` and no atom paints elevation; focus rings, inset bars and DataTable's scroll seam are not elevation and stay. In Studio it is one click — Brand Settings → **Shadows** → **Remove shadows, light and dark**, undone by **Restore default shadows**. The recipe is in [`skills/viax-uxm/references/design-tokens.md`](skills/viax-uxm/references/design-tokens.md).

`tokens.css` and the two catalogues must stay in lockstep — `npm run check:drift` fails when a `--color-*` variable exists on one side only, or when a `shadowTokens` value differs from the `--shadow-*` declared for that theme.

```ts
import { themeTokens, findToken } from '@viax.io/uxm/tokens';

themeTokens.forEach((t) => {
  console.log(`${t.group}/${t.name} → ${t.cssVar} = ${t.hex} (dark: ${t.darkHex})`);
});

const accent = findToken('--color-accent-bold');
//    ^ { name: 'Accent Bold', cssVar: '--color-accent-bold', hex: '#1E7150', … }
```

Each component README's **Design tokens (MODO-configurable)** section names every token the component reads, paired with its `Group / Name` from `themeTokens` — making it straightforward to look up "if I edit X in MODO, what re-tints?"

**Per-theme knob values.** `tokens.css` sets `color-scheme` from `data-theme` (at specificity 0, so a host's own `color-scheme` still wins), so any colour knob can hold `light-dark(<light>, <dark>)` and paint its dark half on a dark page or panel without a token of its own. Studio's colour control offers this as "Add a dark value". Needs Chrome 123, Safari 17.5 or Firefox 120.

**Forced state classes.** For a still sample (a theme review, a design-system import) stateful atoms accept `--state-hover` / `--state-focus` modifier classes (buttons also `--state-active`) — e.g. `uxm-button-primary--state-hover`, `uxm-data-table__row--state-focus`, `uxm-card--state-hover`. They share the real pseudo-classes' rules at the same specificity, so the sample paints exactly what a pointer or keyboard would. Each component README names its classes.

## Localisation

**The library formats; you translate.** The UI primitives ship no i18n engine — no message catalogue, no translation runtime — because a primitives library that owns translation forces its choice of engine onto every consuming app. (The one exception is the studio workbench's *own* chrome, which no consumer can reach — see [Studio localisation](#studio-localisation). Nothing there touches `/ui`.) Localisation splits in two:

**Copy is yours, and arrives as props.** Every user-visible string a component can render or announce has a prop with an English default — `clearLabel`, `closeLabel`, `emptyState`, `requiredMessage`, `placeholder`, or a grouped `labels={{ … }}` object where a component owns several. Translate in your app and pass the result down. A string you cannot reach from props is a bug — [open an issue](#contributing).

**Formatting is ours, and follows one locale.** Month names, decimal separators, and byte units come from `Intl` and can't be expressed as a prop string, so the components that need them read a locale instead. Mount [`UxmLocaleProvider`](src/ui/locale/README.md) once at the app root:

```tsx
import { UxmLocaleProvider } from '@viax.io/uxm';

<UxmLocaleProvider locale="uk-UA">
  <App />
</UxmLocaleProvider>;
```

`Calendar`, `DateInput`, `EditableCell`, `CurrencyInput`, and `FileUpload` pick it up automatically. Each still takes a `locale` prop that wins locally, so one always-USD amount can opt out. Without a provider everything falls back to `en-US`, exactly as before.

To let the user *change* the language, use [`LanguageSwitcher`](src/ui/language-switcher/README.md) — the one control the library owns. It takes the locale list rather than fetching it, and disappears entirely (no wrapper, no disabled control) when only one locale is configured:

```tsx
<LanguageSwitcher locales={supportedLocales} value={locale} onChange={setLocale} label={t('language')} />
```

Labels that interpolate a value take a **function**, not a prefix — `removeFile(name)`, `uploadProgress(percent, size)`, `countLabel(count)` — because word order and pluralisation around the value are language-specific:

```tsx
<FileUpload
  files={files}
  titleText={t('upload.title')}
  labels={{
    uploading: t('upload.busy'),
    removeFile: (name) => t('upload.remove', { name }),
  }}
/>
```

## Previews

Previews live under `@viax.io/uxm/previews` and are designed for **host shells building theme editors**. Each preview:

- Accepts a uniform `PreviewProps = { componentId, styles, variants, shell? }` signature.
- Reads `styles` (slider/colorpicker knob values) and projects them as inline CSS variables on the component instance, exercising the production CSS path so what designers see is what consumers ship.
- Optionally reads `shell` (host-provided context: brand, theme, `uploadAsset`) to integrate with the editor's broader state — e.g. `LoginPagePreview` and `BrandSettingsPreview` use `shell.uploadAsset` for logo uploads.

```tsx
import { ButtonPreview, type PreviewShellContext } from '@viax.io/uxm/previews';

<ButtonPreview
  componentId="button-primary"
  styles={{ backgroundColor: '#1E7150', borderRadius: 8, paddingX: 20, paddingY: 10 }}
  variants={{ state: 'hover' }}
  shell={shell satisfies PreviewShellContext}
/>;
```

**Tree-shake guarantee**: no preview symbols leak into `@viax.io/uxm/ui`, so consumers that only import primitives never pay for preview code. **ESLint enforces it** (`eslint.config.mjs`): `no-restricted-imports` rejects any `*-preview` re-export from `src/ui/index.ts` or a `src/ui/*/index.ts`, and the `import/no-restricted-paths` zones pin the layer direction — `ui` may not import `studio` or the previews barrel, `tokens` imports nothing, and `lib` / `hooks` / `helpers` may not import components. After a build, `grep "Preview" dist/ui/index.js` still returns nothing.

## Studio

`@viax.io/uxm/studio` ships `UxmApp`, the design workbench MODO serves at `/uxm`: sidebar, canvas, properties panel and WCAG panel over the same previews. It is decoupled from any backend through the `StudioPersistence` contract — pick an adapter per host:

- `createHttpPersistence()` — reads and writes against a Hono API.
- `createClientPersistence()` — live preview plus client-side asset uploads (what the `portal/` dev shell uses).
- `createReadOnlyPersistence()` — a static, view-only portal.

```tsx
import '@viax.io/uxm/tokens.css';
import '@viax.io/uxm/ui.css';
import '@viax.io/uxm/studio.css';
import { UxmApp, createHttpPersistence } from '@viax.io/uxm/studio';

<UxmApp persistence={createHttpPersistence('/api/uxm')} locale="de" />;
```

The studio has no session of its own and never fetches one — **the host owns auth**. Pass the signed-in user as `account={{ name, email, role?, realm?, initials?, onSignOut? }}` and the canvas top bar grows an avatar → account menu with a settings pane; omit it and the header is unchanged. The "Log out" row renders only when `onSignOut` is given. Other optional props: `headerActions` (host nodes in the desktop top bar), `embed` (no full-page chrome: the studio sits on the host page's background, with the component header as a page header above the workbench) and `syncFavicon` (drive `<link rel="icon">` from the brand favicon).

`@viax.io/uxm/studio/generate-css` exposes `generateOverridesCss` and the CSS sanitizers on their own, so a server can render the saved overrides into a stylesheet without loading the workbench. The studio is the only layer styled with Tailwind; `studio.css` bundles those utilities and the token declarations but not the atom CSS.

### Studio localisation

The workbench's own furniture — sidebar, canvas chrome, properties panel, component names, knob labels, section headings, brand-token names — ships translated. Pass the user's language as a BCP-47 tag through `locale`; **the host resolves it, the library never does** (no backend, no browser sniffing). Ten languages ship alongside the English source:

`de` · `es` · `fr` · `it` · `ja` · `nl` · `pl` · `pt-BR` · `tr` · `uk`

An unshipped tag resolves exact → base language (`de-AT` → `de`) → region sibling (`pt-PT` → `pt-BR`) → English, and never throws. The same tag reaches the atoms rendered in the canvas through `UxmLocaleProvider`, so a calendar formats in the language the panel around it is labelled in. `import { STUDIO_LOCALES } from '@viax.io/uxm/studio/i18n'` lists what ships, e.g. to build a language picker.

This does **not** translate the atoms in a consuming app — their copy stays the app's job, via label props (see [Localisation](#localisation)). Preview demo text (a Button reading `Save`) stays English on purpose. The dictionaries have not yet been reviewed by native speakers. Architecture, the key scheme and how to add a locale: [`src/studio/i18n/README.md`](src/studio/i18n/README.md).

## Realm themes and portals

One JSON document per realm, the **UXM config**, holds every look the realm has: the default theme, the named themes, and which portal wears which. UXM Studio writes it; modo, generated portals and other apps read it. `@viax.io/uxm/themes` is the one implementation of its rules, so every app reads and changes it the same way. It is isomorphic (server components, Server Actions, browsers, Node) and has no React.

### Changes as data: `applyUxmConfigOp`

Every change is a serialisable `UxmConfigOp` (`theme.add`, `theme.rename`, `theme.delete`, `theme.import`, `themes.import`, `portal.save`, `portal.assign`, `portal.remove`, `portals.import`). One pure function validates it and applies it, in the browser or on the server:

```ts
import { applyUxmConfigOp, type UxmConfigOpResult } from '@viax.io/uxm/themes';

let result!: UxmConfigOpResult;
await repository.update((doc) => (result = applyUxmConfigOp(doc, op, { newId: () => crypto.randomUUID() })).doc);
```

- A refused op throws `UxmConfigOpError` with a `code` (`theme-name-taken`, `theme-missing`, `portal-locked`, `themes-file-invalid`, …) and nothing is written.
- A Server Action can't pass a thrown error to the client, so return `{ code }` from it and rethrow that on the client. `isUxmConfigOpError` recognises the plain `{ code, message }` too.
- `lockedPortals` in the context lists portals that are always listed and can't be removed (modo lists itself).
- The op and every file it carries are checked field by field, so it is safe to take straight from a browser.

### Theme and portal managers

`@viax.io/uxm/studio` ships the UI over these ops: `UxmThemesManager` and `UxmPortalsManager`, inline or as `UxmThemesManagerModal` / `UxmPortalsManagerModal`. The host keeps its backend and passes a controller:

```tsx
import { UxmThemesManagerModal, UxmPortalsManagerModal, type UxmThemesController } from '@viax.io/uxm/studio';

const controller: UxmThemesController = {
  read: () => repository.read(),
  apply: (op) => applyOnServer(op),   // runs applyUxmConfigOp; rejects with { code } when refused
  replaceAll: (doc) => source.write(doc), // optional: full backup and restore
  init: () => source.write(emptyDoc),     // optional: "Init Config" for a realm without a config
};

<UxmThemesManagerModal
  open={open} onClose={close} controller={controller} locale={locale} exportName={realm}
  activeId={activeThemeId} onActivate={switchTheme}
  onActiveThemeReplaced={(doc) => reapplyActive(doc)}
/>
<UxmPortalsManagerModal open={open} onClose={close} controller={controller} lockedPortals={[{ id: MY_ID, name: 'modo' }]} />
```

- Backup, restore and Init Config show only when the controller has `replaceAll` / `init`.
- The managers are styled with the atoms and design tokens only, no Tailwind: `tokens.css` + `ui.css` is enough.
- Their copy is translated with the rest of the studio (`locale`, the same ten languages).
- UXM Studio and modo both use these managers.

To apply a theme to a page, use `UxmThemeStyle` from `@viax.io/uxm/themes/react`. It renders in a server component, so the page never flashes the shipped look first. The full API, the transport contract (`createGraphqlUxmConfigSource`) and what stays in the host: [`src/themes/README.md`](src/themes/README.md).

## Architecture

```
┌─────────────────────────────────────────────────┐
│  @viax.io/uxm/studio (+ studio.css)             │  ← the design workbench (MODO /uxm)
│  UxmApp, registry, StudioPersistence adapters   │
└────────────────┬────────────────────────────────┘
                 │ renders
                 ▼
┌─────────────────────────────────────────────────┐
│  @viax.io/uxm/previews                          │  ← host editors (MODO brand-settings)
│  themable, shell-aware preview components       │
└────────────────┬────────────────────────────────┘
                 │ consumes
                 ▼
┌─────────────────────────────────────────────────┐
│  @viax.io/uxm/ui (+ ui.css)                     │  ← application code
│  BEM-classed React components                   │
│  + Icon registry (ICONS, getIcon, …)            │
│  built on @viax.io/uxm/hooks                    │
└────────────────┬────────────────────────────────┘
                 │ reads fallbacks
                 ▼
┌─────────────────────────────────────────────────┐
│  @viax.io/uxm/tokens (+ tokens.css)             │  ← MODO brand-settings edits this
│  themeTokens array + --color-* declarations     │
└─────────────────────────────────────────────────┘
```

The dependency direction is `studio / previews → ui → tokens`, enforced by the ESLint layer zones. Every layer is independently importable; every layer has its own type declarations and own CSS bundle.

## Build & develop

```bash
npm install
npm run dev:modo     # Vite dev server for the studio portal — fastest loop, no build needed
npm run build:modo   # Vite production build of the portal
npm run build        # full dist/ (see the pipeline below)
npm run typecheck    # tsc --noEmit for src + portal
npm run lint         # eslint .
npm run lint:fix     # eslint . --fix
npm run check:drift  # state-var drift, knob defaults, type-scale, tokens.css ↔ themeTokens / shadowTokens parity, studio-i18n and skill-catalog gates
npm run i18n:extract # re-scan the registry + t() calls into src/studio/i18n/source-catalog.json
npm run i18n:gen     # sync every studio dictionary to that catalog (new keys land as null)
npm run check:studio-i18n # every shipped studio locale is complete
npm test             # Vitest smoke suite (tests/), jsdom — `npm run test:watch` while iterating
npm run test:coverage # coverage summary for orientation only — no thresholds, not a gate
npm run audit:report # npm audit against the public registry; CI's audit:ci fails only at critical
npm run dev          # tsup --watch — only for local linked dev against a consumer
```

**`npm run dev:modo` is the fastest way to see a UI change.** The portal pulls `src/ui/**/*.scss` through `import.meta.glob`, so components render with real CSS over HMR without building `dist/` first.

**Tests are a small Vitest smoke suite, not coverage.** `npm test` (`tests/*.test.tsx`, jsdom + Testing Library + axe-core) pins the contracts nothing else can see: focus trap / Escape / outside-click on the floating layers, ARIA wiring on the pickers, the CSS sanitizers and the overrides generator, and an axe pass over a form and a dialog. It also pins the public surface: the export names of every subpath, every `--uxm-*` variable the stylesheets read, and that `dist/` loads as ESM and CJS (snapshots in `tests/__snapshots__/`; a minus line in the diff is a removed export or knob, i.e. a MAJOR). See `tests/README.md`. Add a test when you touch one of those contracts or fix a behavioural bug; do not chase coverage on presentational atoms. For a visual change "tests pass" proves nothing — the verification is `typecheck`, `lint`, `build` and the portal.

CI (`.github/workflows/ci.yml`) runs `lint`, `typecheck`, `check:drift`, `build`, `build:cdn` and `test:ci` on every pull request, plus an `npm audit` step that fails at critical. `build:cdn` is there for its own gates — the gzip budgets in `scripts/build-cdn.mjs` and a strict-consumer typecheck of the bundled `.d.ts` — so an overrun fails the PR, not the release.

`npm run build` chains five steps, and the order is deliberate:

1. **`tsup`** — ESM + CJS JS with `bundle: false` and **`dts: false`** (one output per source file). Its `onSuccess` hook compiles `src/ui/**/*.scss` → sibling `dist/ui/**/*.css`, then copies `styles.css` and `tokens/index.css`.
2. **`build:studio-css`** — Tailwind CLI compiles `src/studio/studio.css`.
3. **`tsc -p tsconfig.build.json`** — a **separate** declaration pass. DTS is off in tsup because its single-worker DTS pass runs out of memory with 100+ unbundled entries.
4. **`tsc-alias`** — rewrites `@/*` path aliases to relative paths across `dist` (JS + CJS + `.d.ts`).
5. **`scripts/fix-cjs-requires.mjs`** — post-processes CJS `require()` calls.

Skipping the separate `tsc` pass or the alias rewrite yields a `dist` with either no types or unresolved `@/` imports.

Output layout under `dist/`:

```
dist/
├── index.{js,cjs,d.ts}
├── ui/
│   ├── index.{js,cjs,d.ts}
│   ├── styles.css
│   └── …per-component files…
├── tokens/
│   ├── index.{js,cjs,d.ts}
│   └── index.css
├── hooks/
│   └── index.{js,cjs,d.ts}
├── previews/
│   ├── index.{js,cjs,d.ts}
│   └── …per-preview files…
└── studio/
    ├── index.{js,cjs,d.ts}
    ├── studio.css
    ├── i18n/index.{js,cjs,d.ts}
    └── persistence/generate-css.{js,cjs,d.ts}
```

## Local linked development (e.g. modo)

From the consumer project (`apps/modo`):

```bash
npm install file:../../uxm          # adjust path
```

Run `npm run dev` here to keep `dist/` fresh; the consumer's dev server picks up changes after each recompile.

To iterate on the components themselves rather than on the integration, prefer `npm run dev:modo` — it needs no build step at all.

## Releases

**Releases are fully automated — never publish by hand.** Merging to `master` runs semantic-release in CI, which derives the version bump from the Conventional Commit types, writes `CHANGELOG.md`, stamps the AI-skill version markers, publishes to npm, and creates the GitHub release. The [CDN bundles](#cdn-usage) are built once as a dry run **before** anything is published — a failure there stops the release with nothing out — and again after, stamped with the new version, for the upload.

This makes commit types carry semver meaning: `fix` → PATCH, `feat` → MINOR, a `BREAKING CHANGE:` footer → MAJOR. Running `npm version` or `npm publish` locally would desynchronise the tags from what CI has already released.

## Contributing

- **Add a component**: create `src/ui/{name}/` with `{name}.tsx`, `{name}.scss`, `index.ts`. Re-export from **both** the folder `index.ts` and `src/ui/index.ts`. Add the compiled stylesheet to `src/ui/styles.css` as `@import "./{name}/{name}.css";` in cascade order — the aggregator is hand-written, and a component whose `@import` is missing ships with no CSS. Add a `README.md` mirroring [`button/README.md`](src/ui/button/README.md) (simple) or [`data-table/README.md`](src/ui/data-table/README.md) (complex).
- **Update the AI skill in the same change**: `skills/viax-uxm/` needs a catalog row, a cheatsheet row, and a bullet under `### Unreleased` in `SKILL.md`. List every new export — type-only ones included — in the row's "Key exports" cell, and drop a removed one from it. `npm run check:drift` fails when an export is missing from the catalog or a "Key exports" name is no longer exported. Leave the version and component-count markers alone — CI stamps those at release via `scripts/stamp-skill-version.mjs`.
- **Add a preview**: create `{name}-preview.tsx` next to the component — previews live beside their component, not in `src/previews/`. Use `PreviewProps` and project knob values as inline CSS vars so production CSS rules paint them. Never re-export a preview from a `src/ui/` barrel (see the tree-shake guarantee above).
- **Change studio text**: any user-visible string under `src/studio/` or in the registry goes through `t()` / `tp()` — never a raw literal. Then `npm run i18n:extract && npm run i18n:gen`, fill every new `null` in **all** shipped locales in the same change, and `npm run check:studio-i18n` must pass. Details in [`src/studio/i18n/README.md`](src/studio/i18n/README.md#changing-a-string).
- **Add a token**: add an entry to `themeTokens` in `src/tokens/index.ts` and declare the `--color-*` variable in `src/tokens/index.css` — `npm run check:drift` fails if only one side changes. Reference it from component SCSS via `var(--uxm-foo-bar, var(--color-new-token))` — never hardcode a colour, spacing, or radius.
- Commits follow conventional-commit format (`commitizen` + `commitlint` enforced via `husky`); `npm run commit` walks you through it. Commit types drive the released version — see [Releases](#releases).
- Run `npm run lint && npm run typecheck && npm run check:drift && npm run build && npm run build:cdn && npm test` before opening a pull request — the same gates CI runs (`build:cdn` after `build`, since it bundles `dist/`; `npm test` last, so its `dist/` and `dist-cdn/` checks run instead of skipping).

## License

[MIT](LICENSE.md) © viax.io
