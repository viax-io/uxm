---
name: viax-uxm-theming
description: >
  Wire any viax app to UXM Studio — fetch the published design config, apply its tokens and
  per-component overrides at runtime, and stamp the app's identity. Covers all four modes:
  consume-only (the default), embedding the editor, a read-only theme picker, and managing the
  realm's themes and portals — all on `uxm/themes` + `uxm/themes/react`. TRIGGER
  when: an app should pick up brand colours / fonts / logos / component overrides published
  from UXM Studio; the user mentions `getUxmConfig`, `saveUxmConfig`, `uxmStudio`,
  `uxm/themes`, `resolveTheme`, `UxmThemeStyle`, `createThemedPersistence`,
  `applyUxmConfigOp`, `UxmThemesManager`, `UxmPortalsManager`, `generateOverridesCss`,
  "design tokens from the studio", "why isn't my app re-theming",
  runtime theming, or embedding `UxmApp`; a generated app needs the `portal.id` identity
  block; a portal must pick up the theme centrally assigned to it via the config's `portals`
  map; an admin screen must list, add, import or assign themes; or theming looks wrong
  (Times New Roman body text, accent colour ghosting after a studio reset, a stale theme after
  publish).
keywords: viax, uxm, uxm-studio, getUxmConfig, saveUxmConfig, uxm/themes, resolveTheme, UxmThemeStyle, createUxmThemeStore, createThemedPersistence, applyUxmConfigOp, UxmThemesManager, UxmPortalsManager, design-tokens, runtime-theming, generateOverridesCss, brand, themes, portal-id, portals, theme-assignment, UxmApp
---

# Wiring an app to UXM Studio

Styles — the accent ramp, brand tokens, per-component/per-state overrides, logos, the
typeface — are authored in the standalone **UXM Studio** app bound to an environment, and
published to the server. **Any app can consume that**: this is not portal-specific. A CRM
screen, an internal tool and a customer portal all re-theme the same way.

The app never invents a theme UI. It **reads** the published config and **applies** it.

## The contract (framework-neutral)

Four steps, in this order. Everything else in this skill is an implementation of them, and
**the library implements each one** — the app supplies only the transport, the cache and its
identity:

| # | Step | What it means | Library |
|---|---|---|---|
| 1 | **Fetch** | `getUxmConfig { config }` → a JSON **string** → parse into the document | `createGraphqlUxmConfigSource({ execute })` (`uxm/themes`) |
| 2 | **Seed** | Resolve the theme this app wears and put `{ overrides, brand }` into a store the UI can subscribe to (cached in `localStorage` so returning users skip the flash) | `resolveTheme(doc, portalId)` + `createUxmThemeStore({ storageKey })` |
| 3 | **Apply** | Generate the CSS and inject it as ONE `<style id="uxm-overrides">` | `<UxmThemeStyle theme>` (+ `<UxmFavicon>`) from `uxm/themes/react` |
| 4 | **React** | Re-run step 3 whenever the store changes, so a publish (or an embedded save) re-themes live | `useUxmThemeStore(store)` |

**Don't hand-roll any of these.** A parser, resolver, normaliser or `<style>` writer of the
app's own drifts from the document's rules (a v1 document, an empty `themeId`, a `null`
override each break a different one). `uxm/themes` is the one implementation of those rules;
`src/themes/README.md` in [the library](https://github.com/viax-io/uxm) documents it.

Install `@viax.io/uxm` under the `uxm` alias (`"uxm": "npm:@viax.io/uxm@^4.129.0"` in
`package.json`, imports `from 'uxm/…'`). Always
`npm i uxm@npm:@viax.io/uxm@latest`.

**How the store learns of a publish (step 4's trigger):** there is no push channel today. An
embedded studio's save updates the store directly (reference implementation, file 5). A
consume-only app re-syncs by re-running the boot reconcile — cheapest is
`invalidateUxmConfig()` + refetch on `visibilitychange`/window focus, or on an interval if the
app is long-lived and rarely refocused. Failures keep the applied theme (the boot hook swallows
them), so aggressive re-sync is safe.

### 1. Fetch — the operations

```graphql
query getUxmConfig { getUxmConfig { config } }          # always
mutation saveUxmConfig($config: String) {               # only if you embed the editor
  saveUxmConfig(config: $config)
}
```

`uxm/themes` exports both (`GET_UXM_CONFIG_QUERY`, `SAVE_UXM_CONFIG_MUTATION`) and
`createGraphqlUxmConfigSource({ execute })` runs them. `config` is a JSON string;
`parseUxmConfig` (which the source uses) also accepts an already-parsed object, reads nothing
as `{}`, and **throws `UxmConfigParseError` on text that isn't a JSON object** — so a
read-modify-write never overwrites a document it couldn't read. `saveUxmConfig`'s result is an
implementation detail — do not depend on it; after a save, re-read through the memoised fetch
(the reference implementation re-primes its cache itself).

```javascript
import { createGraphqlUxmConfigSource, createUxmConfigRepository, resolveTheme } from 'uxm/themes'

const source = createGraphqlUxmConfigSource({ execute })      // { read, write }
const repository = createUxmConfigRepository(source)          // { read, update }: fresh read → change → write
const theme = resolveTheme(await source.read(), PORTAL_ID)    // what this app wears, or null
```

**The transport is yours to supply.** The library has no URL, token or client; it assumes one
function and nothing else:

```ts
execute(query: string, variables?: Record<string, unknown>): Promise<TData>
```

It POSTs `{ query, variables }` to the environment's GraphQL endpoint, attaches whatever auth
that environment needs, throws on a non-empty `errors` array, and resolves with `data`. The
reference implementation imports it as `@/lib/graphql-client`; that path is a convention, not a
package. In a viax React app it is the client of
[`viax-graphql-data-layer`](../../ui-layers/viax-graphql-data-layer/SKILL.md) — copy that. Anywhere else **build it before wiring any of this up**; a minimal version:

```javascript
export async function execute(query, variables = {}) {
  const res = await fetch(import.meta.env.VITE_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ query, variables }),
  })
  const { data, errors } = await res.json()
  if (errors?.length) throw new Error(errors.map((e) => e.message).join('; '))
  return data
}
```

Throwing on `errors` matters: GraphQL answers `200 OK` with an `errors` array, so a client that
only checks the HTTP status treats a failed config read as an empty config and silently themes
the app with library defaults.

> **These replaced `getMfaConfig` / `saveMfaConfig`.** Older apps read `uxmStudio` out of the
> ~5 MB MFA config, which meant fetching everything to touch one key and preserving
> `routes`/`rootStyles`/`dbsSettings`/`importMap` verbatim on every write. The UXM config is
> its own small document. **Do not generate the MFA pair for theming.**

**Memoise the read.** Not for size — the config is small — but so the boot hydrate, an
embedded studio's `load()` and a picker share **one** request instead of three. It also
collapses React StrictMode's double-invoked effects. The library doesn't cache (a Next server
wants a per-request `cache()`, an SPA an in-flight promise): wrap `source.read` yourself.

**Writes go through `repository.update`.** It reads fresh, applies your `doc → doc`, and
writes the whole document back, so `portals`, `themes[]` and keys you have never seen survive.
A blind overwrite would drop them. Every `with…` function in `uxm/themes` keeps unknown keys.
Writes are last-write-wins — the API has no version check.

⚠️ **Name collision.** The GraphQL query is `getUxmConfig` — and older apps also had a local
store getter of that name. Keep the query inside the API module only (the library's source
already does); every other file reads the theme store.

### The wire shape

```jsonc
// parseUxmConfig(data.getUxmConfig.config) — what createGraphqlUxmConfigSource().read() returns
{
  // future sibling keys may appear — preserve them on write
  "portals": {                   // OPTIONAL per-app theme assignment, keyed by portal.id —
    "vx-demoacme-fbc4d2a1": { //   see "Per-portal theme assignment" below
      "name": "demoacme-portal",
      "themeId": "b78c1445-580f-4971-bba6-cf949ea027c9"   // an id from uxmStudio.themes[]
    }
  },
  "uxmStudio": {                 // may be ABSENT or null → fall back to your defaults
    "overrides": {               // Record<componentId, Record<knobKey, string|number|boolean>>
      "button-primary": { "backgroundColor": "#0F6A4F", "borderRadius": 8 }
    },
    "brand": {                   // every field optional
      "logoUrl": "…", "iconUrl": "…", "faviconUrl": "…",
      "logoUrlDark": "…", "iconUrlDark": "…", "faviconUrlDark": "…",
      "fontFamily": "Manrope",   // drives --brand-font via generateOverridesCss
      "headingFontFamily": "Space Grotesk",  // → --brand-heading-font; optional, additive
      "headingFontWeight": "600",            // → --brand-heading-weight ('500'|'600'|'700')
      "headingTextTransform": "uppercase",   // → --brand-heading-text-transform; optional
      "headingLetterSpacing": "0.05em",      // → --brand-heading-letter-spacing; em, -0.05em..0.2em; optional
      "monoFontFamily": "IBM Plex Mono",     // → --brand-mono-font; optional — IDs, code
      "numericFontFamily": "IBM Plex Mono",  // → --type-numeric-font; optional — DataTable `numeric` columns, StatCard value (ahead of displayFontFamily)
      // Per-role refinements, layered UNDER the umbrella above. Roles: display
      // (StatCard value, ErrorPage code, Heading size="display"), h1 (page titles,
      // Heading xl / lg), h2 (section titles, Heading md / sm).
      "pageTitleFontFamily": "Figtree", "pageTitleFontWeight": "700", "pageTitleScale": "1.25",
      "displayScale": "1.5", "sectionTitleFontWeight": "500",
      "typeScale": "1.125",                  // → --type-scale, multiplies every size
      "bodyLineHeight": "1.7",               // → --type-body-line-height + a body rule
      "strongFontWeight": "500",             // → --font-weight-strong ('500'|'600'|'700'), non-heading UI weight
      "mediumFontWeight": "400",             // → --font-weight-medium ('400'|'500'|'600'), one step under strong
      "tokens": { "light": { "--color-accent": "#15895F" }, "dark": { … } }
    },
    // v2 multi-theme. The top-level overrides/brand REMAIN the default theme —
    // that is what keeps v1 consumers wire-compatible with a v2 publish.
    "themesVersion": 2,
    "defaultTheme": { "name": "Default", "description": "…" },
    "themes": [ { "id": "…", "name": "…", "config": { "overrides": {}, "brand": {} } } ]
  }
}
```

**This is environment data, not a schema you control.** It can be absent, v1, v2, carry any
number of arbitrarily named themes, or hold keys you have never seen. Never hardcode a theme
name, never assume `themes[]` exists, always normalise defensively and ignore unknown keys.

## The modes

| Mode | What the app does | Build |
|---|---|---|
| **Consume** (default) | Reads + applies the published config. No editor, no save path. | Theme store, config API, applier, boot hook |
| **Embed** | Also mounts `UxmApp` from `uxm/studio` with server-backed save | + `createThemedPersistence`, studio page, `uxm/studio.css` |
| **Picker** | Also lets end users *select* among themes the designer published | + `listThemes` rows, a selection store, picker UI |
| **Manage** (admin hosts only) | Also lets designers add, rename, delete, import and export themes, and assign them to portals | + `UxmThemesManager` / `UxmPortalsManager` over a controller — see below |

Consume is always built. The others are independent of each other — an app can have a
picker without embedding, or embedding without a picker. **Manage** belongs to the apps that
own the realm's look (UXM Studio, modo), not to a generated portal.

**Never hand-build a theme editor** — colour pickers, brand-token forms, a second save path.
That duplicates UXM Studio's own UI and creates a second place saves diverge. The same goes for
a theme list, a portal table or import/export dialogs: the managers ship them. A **read-only
picker** is different and allowed: it only selects among already-published themes and never
writes.

### Managing themes and portals

`uxm/studio` ships the UI: `UxmThemesManager` (the theme list: use / add / rename / delete /
download / import one / export and import all) and `UxmPortalsManager` (the portal table:
add / rename / assign / remove / export and import the list), each inline or as `…Modal`. The
host passes a controller and keeps its backend:

```tsx
import { UxmThemesManagerModal, UxmPortalsManagerModal } from 'uxm/studio'
import { applyUxmConfigOp, normalizeStudio } from 'uxm/themes'

const controller = {
  read: () => repository.read(),
  apply: async (op) => {
    let result
    const doc = await repository.update((d) => (result = applyUxmConfigOp(d, op, { newId: () => crypto.randomUUID() })).doc)
    return { ...result, doc }
  },
  replaceAll: (doc) => source.write(doc),   // optional: full backup and restore
  init: () => source.write({ uxmStudio: normalizeStudio({ overrides: {}, brand: {} }), portals: {} }),
                                            // optional: "Init Config" for a realm without a config
}

<UxmThemesManagerModal open={open} onClose={close} controller={controller} locale={locale}
  exportName={realm} activeId={themeId} onActivate={setThemeId}
  onActiveThemeReplaced={(doc) => reapplyActiveTheme(doc)} />
<UxmPortalsManagerModal open={portalsOpen} onClose={closePortals} controller={controller}
  lockedPortals={[{ id: MY_PORTAL_ID, name: 'My app' }]} />
```

- Every change is a serialisable `UxmConfigOp` (`theme.add`, `theme.rename`, `theme.delete`,
  `theme.import`, `themes.import`, `portal.save`, `portal.assign`, `portal.remove`,
  `portals.import`) and `applyUxmConfigOp` is the one function that validates and applies it —
  in the browser or on a server. The op and every file it carries are checked field by field,
  so it is safe to take straight from a browser.
- A refused op throws `UxmConfigOpError` with a `code` (`theme-name-taken`, `theme-missing`,
  `portal-locked`, `themes-file-invalid`, …) and nothing is written; the manager shows the
  translated message.
- **Server Actions** can't receive a function or return a thrown error: run
  `applyUxmConfigOp` inside one action, return `{ ok: false, code, error }` when refused, and
  rethrow `{ code, message }` on the client — `isUxmConfigOpError` recognises that plain shape.
- `lockedPortals` keeps the host's own portal listed and unremovable (modo lists itself).
- Backup, restore and Init Config show only when the controller has `replaceAll` / `init`.
- The managers are styled with atoms and tokens only: `tokens.css` + `ui.css` is enough, no
  `studio.css`. Their copy is translated with the studio (`locale`, ten languages).

Both UXM Studio and modo mount these. Don't write a host-side theme list next to them.

## App identity — the `portal` block

Every generated app carries an identity so deployed instances can be told apart.

```json
{
  "portal": {
    "id": "vx-<app-slug>-<8 hex>",
    "generator": "<what generated it>",
    "client": "…", "realm": "…", "env": "…",
    "generatedAt": "<ISO timestamp>"
  }
}
```

Three pieces, all required:

1. **`package.json` → the `portal` block.** Top-level custom field; npm ignores it. Source of
   truth. The hex suffix must come from actually running `openssl rand -hex 4` — inventing it
   by hand defeats uniqueness across regenerations.
2. **Build-time exposure.** `package.json` is not deployed, so compile the block in. With
   Vite: read it in `vite.config.js` and `define: { __PORTAL_META__: JSON.stringify(pkg.portal) }`.
3. **Boot stamp.** Append `<meta name="viax-portal-id">` to `<head>` and log
   `[viax] portal <id>` — so a deployed app is identifiable from the DOM/console without
   source access.

Extraction: `jq -r .portal.id package.json` from source; the meta tag or console line from
a deployed app. **Verify it survived the build:** `npm run build && grep -o "$(jq -r .portal.id package.json)" dist/assets/*.js`.

> **The config document is environment-wide — `portal.id` does not scope the *fetch*.**
> `getUxmConfig` takes no arguments, so every app in an env reads the same published document.
> What IS per-app is the **theme**: the document's `portals` map (next section) assigns one of
> its themes to each app by `portal.id`. Keep the identity reachable and the config calls in
> one module, so any future per-app scoping of the fetch itself is a one-file change.

## Per-portal theme assignment — the `portals` map

The published config can carry a `portals` map — a **sibling of `uxmStudio`**, keyed by each
app's `portal.id` from the identity block above:

```jsonc
"portals": {
  "vx-demoacme-fbc4d2a1": {
    "name": "demoacme-portal",
    "themeId": "b78c1445-580f-4971-bba6-cf949ea027c9"   // an id from uxmStudio.themes[]
  }
}
```

On boot the app matches its **own** `portal.id` (`__PORTAL_META__.id`, compiled in from
`package.json`) against this map, takes the entry's `themeId`, finds that theme in
`uxmStudio.themes[]` by `id`, and applies the theme's `{ overrides, brand }` instead of the
top-level default. **`resolveTheme(doc, portalId)` from `uxm/themes` does exactly this**
(steps 2 and 3 below, with every defensive rule), and `resolvedThemeId(doc, portalId)` gives the
id it picked. Don't write the lookup by hand.

**Resolution order** — first candidate that resolves against the FRESH config wins:

1. The user's explicit picker choice (`localStorage`) — picker mode only. A user who picked a
   theme keeps it; the assignment is the *boot default*, not an override.
2. `portals[<portal.id>].themeId` — the theme centrally assigned to this app.
3. The default theme (the top-level `overrides`/`brand`).

**Defensive rules** — this is environment data, same as everything else in the document:

- `portals` absent, no entry for this app's id, entry without `themeId` **or with
  `themeId: ""`** (the studio's Portals manager stores an empty string for "explicitly
  unassigned — use Default", and deleting a theme resets its assignees to `""`), or a `themeId`
  that matches nothing in `uxmStudio.themes[]` → fall through to the next candidate. Never
  crash, never apply nothing. (Map ids are not format-checked either — legacy, hand-rolled ids
  appear alongside `vx-*` ones.)
- Works in **every mode**. Consume-only resolves it inside the boot hydrate
  (`fetchAppliedStudioConfig` in the reference implementation, file 2 + file 4); picker mode
  folds it into the theme store's candidate chain (file 6b) — one resolution path per mode,
  never two competing ones.
- The save path already preserves it: `createThemedPersistence` and `repository.update` write
  the whole document back from a fresh read. An embedded studio save must never drop it.
- Assignments are written by the Portals manager (`UxmPortalsManager`, in UXM Studio and modo),
  never by the portal itself. Deleting a theme moves its portals back to the default in the
  same write.

## Gotchas that actually bite

- **A bad type scale collapses the whole app, it does not just get ignored.** `typeScale` /
  `pageTitleScale` / `displayScale` / `sectionTitleScale` multiply a length inside `calc()`. A non-numeric or
  dimensioned value (`abc`, `1.2px`) makes the declaration invalid at computed-value time, so
  `font-size` resolves to `unset` and **inherits** — one poisoned value on `:root` renders every
  atom at the parent's size. `generateOverridesCss` drops anything outside a plain number in
  0.5–2, but only for values that flow through `brand.*`; a scale smuggled in via
  `brand.tokens.light` bypasses that check (`safeTokenValue` allows `abc` and unbalanced parens).
  Never route typography through the token bag.
- **Heading typography is opt-in, and a stale `@viax.io/uxm` silently swallows it.** `brand.headingFontFamily`
  / `headingFontWeight` publish as `--brand-heading-font` / `--brand-heading-weight`, which only the
  heading surfaces read (`PageHeader` / `DetailSection` / `SegmentRow` titles, `ErrorPage` code + title,
  `StatCard` value, `Heading`). Unset is *not* a bug — every surface keeps its own literal fallback, so nothing
  changes until a heading font is chosen. Two consequences: a host whose server regenerates the CSS with
  an older `@viax.io/uxm` persists the JSON but emits no heading vars (bump the package, not the config),
  and an old published sheet predates the vars entirely — the studio's live mirror re-declares them as
  `initial` when unset precisely so reverting repaints immediately instead of waiting for the next Publish.
- **A knob's `light-dark()` needs the page's `color-scheme` to follow the theme.** A colour knob
  can hold `light-dark(<light>, <dark>)` (Studio's "Add a dark value"; an import writes it for a
  colour that differs by theme and matches no token). The browser picks the half by
  `color-scheme`, which `@viax.io/uxm/tokens.css` sets on `[data-theme]` elements (unreleased). On
  an older `tokens.css`, or in a host that pins `color-scheme: light` on `html`, every dark page
  paints the light half; a host that pins `light dark` gets the half its system asks for, whatever
  `data-theme` says. Native controls and scrollbars inside a themed element follow the same
  switch. `light-dark()` needs Chrome 123, Safari 17.5 or Firefox 120; older browsers drop the knob
  to unset, not to its token fallback.
- **Never hardcode brand values — anywhere.** Not in global CSS (`--color-accent*` and friends),
  not as a build-time answer to a "what's your accent colour?" prompt, not as defaults in the
  config store. The published config owns the accent ramp, the logo, the favicon and the
  typeface; they all arrive together at runtime. A hardcoded copy is a second source that keeps
  painting after a studio "Reset all" while the studio's own inputs fall back to library
  defaults — inputs and rendering then disagree, and nothing in the app explains why. Before the
  first fetch resolves the app paints `@viax.io/uxm`'s built-in tokens, which is the correct
  neutral state; `localStorage` covers returning users. Keep asset fallbacks at the point of
  use (`brand?.logoUrl || '/logo.svg'`), not in the defaults.
- **Times New Roman everywhere** means the `--font-sans` bridge is missing. `tokens.css`
  declares `--font-sans` only inside a Tailwind-only `@theme inline` block that browsers drop,
  so `font-family: var(--brand-font, var(--font-sans))` is invalid at computed-value time and
  `<body>` falls back to serif — which every atom then inherits. Ship
  `:root { --font-sans: var(--font-inter, system-ui, sans-serif) }` once.
- **Native controls in Arial** means `button, input, select, textarea { font: inherit }` is
  missing. Form controls do not inherit the document font.
- **Don't build a font picker.** `brand.fontFamily` from Brand Settings → Typography is turned
  into a Google-Fonts `@import` + `--brand-font` by `generateOverridesCss`. Declare no
  `font-family` beyond the baseline chain, or it will fight the injected rule.
- **Don't expose border-radius knobs.** Shape belongs to `@viax.io/uxm` tokens, not per-app brand.
- **One `<style>` element, replaced in place.** Appending a new one per apply leaks nodes and
  makes the last-wins order unpredictable. `<UxmThemeStyle>` renders exactly one
  (`id="uxm-overrides"`); mount it once, at the root.
- **A `null` override breaks the CSS generator.** Themes from the network go through
  `sanitizeTheme` first — `resolveTheme`, `themeConfig`, `createUxmThemeStore` and `themeCss`
  already do it. A hand-built path that feeds `generateOverridesCss` raw environment data
  doesn't, and one bad component entry then throws on every page wearing that theme.
- **In `embed` mode the host owns `data-theme`.** The studio defers light/dark to you.

## Reference implementation

React + Vite on `uxm/themes` + `uxm/themes/react`, the shape used in production today:
[`references/reference-implementation.md`](references/reference-implementation.md).

Adapt freely — the contract above is what matters, not the file layout. For component APIs,
tokens and recipes see the [`viax-uxm`](../viax-uxm/SKILL.md) skill.
