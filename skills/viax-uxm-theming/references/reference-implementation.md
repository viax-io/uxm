# Reference implementation — React + Vite

The shape running in production, built on `uxm/themes` + `uxm/themes/react` (`@viax.io/uxm`
4.127.0 and later). Adapt the file layout freely; the four-step contract in `SKILL.md` is what
must hold. `<app-slug>` below is your app's slug — pick one and use it consistently for storage
keys and BEM class prefixes.

**The library owns the rules; these files are glue.** Parsing the document, v1 → v2, resolving
a portal's theme, sanitising a theme, generating the CSS, the read-modify-write and the theme
store all come from `uxm/themes`. If a file here starts growing a resolver, a normaliser or a
`<style>` writer of its own, it is re-implementing the library — stop and use the export.

Which files you build depends on the mode:

| File | Consume | Embed | Picker |
|---|---|---|---|
| 1. theme store | ✅ | ✅ | ✅ |
| 2. config API (source, repository, applied theme) | ✅ | ✅ | ✅ |
| 3. applier | ✅ | ✅ | ✅ |
| 4. boot hook | ✅ | ✅ | replaced by 6c |
| 5. persistence adapter | — | ✅ | — |
| 6. theme catalog / store / picker | — | — | ✅ |

Embed and picker **compose** — an app can build both. They interact at one point: a save
should refresh the picker (see the note after file 5).

Managing the realm's themes and portals (add / rename / delete / import / export, the portal
table) is **not** a file you build: mount `UxmThemesManager` / `UxmPortalsManager` from
`uxm/studio` (`SKILL.md` → "Managing themes and portals").

---

## 1. Theme store — `src/lib/uxm-studio-config.js`

The theme the app wears right now, `{ overrides, brand }`, shared by the applier, the boot
hook and any chrome that reads the brand (the sidebar logo). `createUxmThemeStore` remembers it
in `localStorage`, so a returning user paints the right look before the backend answers.

**It starts empty on purpose.** Do not seed brand colours. The accent ramp, the logo, the
favicon and the typeface are all published from UXM Studio and arrive together at runtime; a
hardcoded copy is a second source that keeps painting after a studio "Reset all" while the
studio's own inputs fall back to library defaults. Until the first fetch resolves the app paints
`@viax.io/uxm`'s built-in tokens — the correct neutral state, not a bug.

```javascript
import { createUxmThemeStore } from 'uxm/themes/react'

// Lazy: creating it reads no storage. A corrupt or unavailable entry falls back to empty.
export const uxmThemeStore = createUxmThemeStore({ storageKey: '<app-slug>-uxm-studio-config' })

export const EMPTY_THEME = { overrides: {}, brand: {} }
```

React chrome reads it with one hook:

```jsx
import { brandAsset } from 'uxm/themes'
import { useUxmThemeStore } from 'uxm/themes/react'
import { uxmThemeStore } from '@/lib/uxm-studio-config'

const theme = useUxmThemeStore(uxmThemeStore)
const logo = brandAsset(theme, 'logo', mode) || '/logo.svg'   // mode: 'light' | 'dark'; dark falls back to light
```

Keep asset fallbacks at the point of use like this, never in the store.

## 2. Config API — `src/lib/api/config.js`

The library brings the GraphQL operations, the parsing and the read-modify-write; this file
brings the transport (`execute`), the cache and the app's identity.

```javascript
import { createGraphqlUxmConfigSource, createUxmConfigRepository, resolveTheme } from 'uxm/themes'
import { execute, USE_MOCK_DATA } from '@/lib/graphql-client'
import { MOCK_UXM_CONFIG } from '@/lib/mock-data/uxm-config'

/** This app's identity (package.json portal.id → __PORTAL_META__ via the Vite define). */
export const PORTAL_ID = typeof __PORTAL_META__ === 'undefined' ? undefined : __PORTAL_META__?.id

// getUxmConfig / saveUxmConfig. Reading text that isn't a JSON object throws
// UxmConfigParseError, so nothing ever overwrites a document it couldn't read.
// Mock mode never calls the API (viax-graphql-data-layer rule 6).
const source = USE_MOCK_DATA
  ? { read: async () => MOCK_UXM_CONFIG, write: async () => {} }
  : createGraphqlUxmConfigSource({ execute })

// Shared promise: the boot hydrate, the studio's load() and the picker issue ONE request.
let cached = null
export function invalidateUxmConfig() { cached = null }

/** The realm's UXM config document, memoised. Failures are not cached. */
export function fetchUxmConfig() {
  cached ??= source.read().catch((err) => { cached = null; throw err })
  return cached
}

// Writes always start from a FRESH read (createUxmConfigRepository re-reads before it
// writes); a write re-primes the cache with what was written.
const fresh = createUxmConfigRepository({
  read: () => source.read(),
  write: async (doc) => { await source.write(doc); cached = Promise.resolve(doc) },
})

/** read = the memoised document; update = fresh read → change → write. EMBED-ONLY writes. */
export const uxmConfigRepository = { read: fetchUxmConfig, update: fresh.update }

/** CONSUME MODE — the theme to apply on boot: this portal's assigned theme
    (portals[PORTAL_ID].themeId) when that theme exists, else the default theme,
    else null (the shipped look). Picker mode resolves in the theme store (file 6b). */
export async function fetchAppliedStudioConfig() {
  return resolveTheme(await fetchUxmConfig(), PORTAL_ID)
}
```

`MOCK_UXM_CONFIG` (`lib/mock-data/uxm-config.js`) is the environment's published document, read
with `getUxmConfig` at generation time — the default theme plus the named themes with their real
brand assets (logos included), so the picker, the sidebar logo and the accent ramp behave in mock
mode as they will live. An app without a mock mode drops the branch and the import.

## 3. Applier — `src/components/uxm-config-applier.jsx`

**This is the step that actually applies the design tokens.** `UxmThemeStyle` renders one
`<style id="uxm-overrides">` through `themeCss` (the same generator the backend uses; it never
throws on a bad theme and escapes `</style`). `UxmFavicon` points the tab at the brand favicon
and follows `<html data-theme>`. Mount once at the app root, above the router.

```jsx
import { brandAsset } from 'uxm/themes'
import { UxmFavicon, UxmThemeStyle, useUxmThemeStore } from 'uxm/themes/react'
import { uxmThemeStore } from '@/lib/uxm-studio-config'

export default function UxmConfigApplier() {
  const theme = useUxmThemeStore(uxmThemeStore)
  return (
    <>
      <UxmThemeStyle theme={theme} />
      <UxmFavicon light={brandAsset(theme, 'favicon')} dark={brandAsset(theme, 'favicon', 'dark')} />
    </>
  )
}
```

`uxm/themes` is plain JS — a consume-only app does **not** need `uxm/studio.css`.

In a Next.js app, render `<UxmThemeStyle theme={resolveTheme(doc, PORTAL_ID)} />` in the root
server layout instead: the theme then ships with the HTML and the page never paints the shipped
look first. It has no hooks, so a server component can render it.

The generated CSS also declares `--brand-logo-url` (with a dark-theme override) alongside the
token blocks. In React, prefer `brandAsset(theme, 'logo')` (file 1) — the variable is for
pure-CSS consumers. Don't declare a competing variable of the same name.

## 4. Boot hook — `src/hooks/use-hydrate-studio-config.js`

The store restores from `localStorage` synchronously (instant theme for returning users); this
does the one-shot **server → store** reconcile so a fresh device still gets the published
theme, and a portal still gets the theme assigned to it. Failures are swallowed — the
remembered or empty theme stays.

```javascript
import { useEffect } from 'react'
import { fetchAppliedStudioConfig } from '@/lib/api/config'
import { EMPTY_THEME, uxmThemeStore } from '@/lib/uxm-studio-config'

export function useHydrateStudioConfig() {
  useEffect(() => {
    let cancelled = false
    fetchAppliedStudioConfig()
      // null = the realm publishes nothing for this app: the shipped look, not the remembered one
      .then((theme) => { if (!cancelled) uxmThemeStore.set(theme ?? EMPTY_THEME) })
      .catch(() => { /* keep the remembered theme */ })
    return () => { cancelled = true }
  }, [])
}
```

**Root wiring:**

```jsx
export default function App() {
  useHydrateStudioConfig()          // server → store, once on mount
  return (
    <>
      <UxmConfigApplier />          {/* above the router — themes every route */}
      <Router>…</Router>
    </>
  )
}
```

To pick up a publish without a reload, call `invalidateUxmConfig()` and re-run the reconcile on
`visibilitychange` / window focus.

---

## 5. Persistence adapter — embed only

`src/lib/uxm-persistence.js`. Backs `UxmApp`. `createThemedPersistence` does the work:

- `load` reads one theme of the document (through the memoised read, so a direct `/uxm`
  landing shares the boot request instead of racing it);
- `save` (Quick Save and Publish) writes **only that theme's slot**, read-modify-write from a
  fresh read, keeping every other key — `themes[]`, `portals`, keys you have never seen;
- `save` refuses when `load` never succeeded (the studio would be showing library defaults,
  and publishing them would overwrite the real theme) and when the theme was deleted elsewhere.

```javascript
import { BRAND_ASSET_TYPES, createDataUrlUpload, createThemedPersistence, resolveTheme } from 'uxm/themes'
import { PORTAL_ID, uxmConfigRepository } from '@/lib/api/config'
import { EMPTY_THEME, uxmThemeStore } from '@/lib/uxm-studio-config'

export function createConfigRepoPersistence({ themeId } = {}) {   // omitted: the default theme
  return createThemedPersistence({
    repository: uxmConfigRepository,
    themeId,
    // No asset backend: the file becomes a data: URL inside the theme. Cap it — it is
    // stored in the document every app reads.
    uploadAsset: createDataUrlUpload({ maxBytes: 128 * 1024, allowedTypes: BRAND_ASSET_TYPES }),
    // Re-theme this app from what was written.
    onSaved: (doc) => uxmThemeStore.set(resolveTheme(doc, PORTAL_ID) ?? EMPTY_THEME),
  })
}
```

Studio page:

```jsx
import { UxmApp } from 'uxm/studio'
import { createConfigRepoPersistence } from '@/lib/uxm-persistence'

const persistence = createConfigRepoPersistence()

export default function UxmStudioPage() {
  return (
    <div className="<app-slug>-uxm-studio">
      <UxmApp embed persistence={persistence} />
    </div>
  )
}
```

Editing a theme other than the default: build the persistence with its `themeId` and remount
the studio when it changes (`<UxmApp key={themeId} … />`).

Running the **picker** in the same app? After a save, re-apply the user's selection rather
than the portal's theme: call `useThemeStore.getState().reloadThemes()` (file 6b) from
`onSaved` instead of setting the store directly.

Import `uxm/studio.css` **once** in your entry file, before your global stylesheet, so load
order is deterministic — not in the page. In `embed` mode the studio drops full-page chrome and
defers `data-theme` to the host. If your shell adds content padding, zero it on the studio
route: the workbench is a full-bleed surface.

---

## 6. Theme picker — picker only

Read-only selection among published themes. Never writes.

The store below uses `zustand` (`npm i zustand`) — it is **not** a dependency of `@viax.io/uxm`;
any subscribable store works if you'd rather not add one.

**6a. Catalog** — `src/lib/theme-catalog.js`. The library already normalises v1 / v2 and builds
the rows; this file only names what the picker uses.

```javascript
export { DEFAULT_THEME_ID, listThemes, resolvedThemeId, themeConfig } from 'uxm/themes'
// listThemes(doc)        → [{ id, name, description, isDefault, accent: { light, dark }, wornBy }], default first
// themeConfig(doc, id)   → { overrides, brand } of that theme, or null when it doesn't exist
// resolvedThemeId(doc, portalId) → the portal's assigned theme id when it exists, else DEFAULT_THEME_ID
```

**6b. Store** — the only persisted value is *which* theme is applied. Selecting a theme **is**
setting this browser's default; do not invent a separate "set as default" action.

```javascript
import { create } from 'zustand'
import { fetchUxmConfig, invalidateUxmConfig, PORTAL_ID } from '@/lib/api/config'
import { uxmThemeStore } from '@/lib/uxm-studio-config'
import { DEFAULT_THEME_ID, listThemes, resolvedThemeId, themeConfig } from '@/lib/theme-catalog'

const STORAGE_KEY = '<app-slug>-selected-theme'
// null = the user never picked — that is what lets the portal assignment apply
const readStoredId = () => { try { return localStorage.getItem(STORAGE_KEY) || null } catch { return null } }

const useThemeStore = create((set, get) => ({
  doc: null, rows: [], loading: false, error: null, selectedThemeId: readStoredId() ?? DEFAULT_THEME_ID,

  async loadThemes() {
    if (get().loading || get().doc) return
    await get().reloadThemes()
  },

  // Also called after an embedded save (file 5).
  async reloadThemes() {
    set({ loading: true, error: null })
    let doc
    try {
      invalidateUxmConfig()
      doc = await fetchUxmConfig()
    } catch (err) {
      set({ loading: false, error: err })   // keep the remembered theme
      return
    }
    // Each candidate is re-checked against the FRESH document (a theme deleted
    // server-side falls through, never crashes): the user's explicit pick →
    // the portal's assigned theme → the default theme.
    const stored = readStoredId()
    const id = stored && themeConfig(doc, stored) ? stored : resolvedThemeId(doc, PORTAL_ID)
    set({ doc, rows: listThemes(doc), loading: false, selectedThemeId: id })
    uxmThemeStore.set(themeConfig(doc, id))
  },

  selectTheme(id) {
    const config = get().doc && themeConfig(get().doc, id)
    if (!config) return
    try { localStorage.setItem(STORAGE_KEY, id) } catch { /* quota */ }
    set({ selectedThemeId: id })
    uxmThemeStore.set(config)
  },
}))

export default useThemeStore
```

**6c. Boot hook becomes a delegate** — one hydration path, not two competing ones:

```javascript
import { useEffect } from 'react'
import useThemeStore from '@/stores/theme-store'

export function useHydrateStudioConfig() {
  useEffect(() => { useThemeStore.getState().loadThemes() }, [])
}
```

**6d. UI.** A `Tag` pill opening a `Listbox` of `rows` — not a `Dialog`; the list is small.
`searchable={false}`, `showCheckmark={false}`, and size the panel to its rows —
`matchAnchorWidth={false}` + `minPanelWidth={220}` (+ `placement="bottom-end"` in a top bar): the
panel otherwise takes the trigger's width, and a short theme name ("Lab") leaves no room for the
"Active" pill (seen 2026-11-13). Mark the active row with a
`Tag type="success"` "Active" pill and make the whole row the click target. No "Use" badge on
inactive rows (redundant — the row is already clickable), no "Default" badge, no
confirm-before-switch (there is no editor state a switch could discard). Each row carries its
own `accent.light` / `accent.dark` for an avatar tint — see `viax-uxm` quick-recipes §16.

Render it as a **sibling to** the light/dark toggle, after it — light/dark and brand theme are
orthogonal axes, and every theme ships both token sets.
