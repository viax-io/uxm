# `@viax.io/uxm/themes` — the UXM config document

One JSON document per realm holds every look the realm has: the default theme, the named themes,
and which portal wears which. UXM Studio writes it; modo, generated portals and any other app read
it. This module is the one implementation of its rules, so every app reads and writes it the same
way.

Two entries:

| Entry | What | Runs |
|---|---|---|
| `@viax.io/uxm/themes` | The document model, file import/export, theme CSS, the transport contract, `StudioPersistence` adapters | Anywhere — server components, server actions, browsers, Node. No React. |
| `@viax.io/uxm/themes/react` | `UxmThemeStyle`, `UxmFavicon`, `createUxmThemeStore` / `useUxmThemeStore` | `UxmThemeStyle` also in a server component; the rest client-only. |

## The document

```jsonc
{
  "uxmStudio": {
    "overrides": {}, "brand": {},          // the DEFAULT theme (v1-compatible, at the top level)
    "themesVersion": 2,
    "defaultTheme": { "name": "Default", "description": "" },
    "themes": [{ "id": "…", "name": "…", "description": "…", "config": { "overrides": {}, "brand": {} } }]
  },
  "portals": { "vx-acme-1a2b": { "name": "Acme", "themeId": "" } },   // "" = the default theme
  "generatedPortals": {}                                              // any other key: a host's own
}
```

Rules every function here keeps:

- **Unknown keys survive** — at the document level, in `uxmStudio`, in each theme's `config`.
- **A v1 `uxmStudio`** (only `{ overrides, brand }`) reads as v2; the next write stores v2.
- **A portal resolves** to its assigned theme when that theme exists, else to the default; a
  default that changes nothing resolves to `null` — the shipped look.
- **Deleting a theme** moves its portals back to the default in the same write.
- **No empty `brand`** is written where the document had none (uxm-studio shows the viax logos
  for a realm without one).
- **Every theme from the network is sanitised** (`sanitizeTheme`) before it reaches the CSS
  generator: one `null` component override would otherwise throw on every page wearing it.
- **The library never generates ids.** `withThemeAdded`, `withThemeImported`, `withThemesImported`
  take them from the host (`crypto.randomUUID()` is the usual source).

## Reading and changing it

Everything is `doc → value` or `doc → nextDoc`, immutable:

```ts
import { resolveTheme, listThemes, withThemeAdded, withPortal } from '@viax.io/uxm/themes';

const theme = resolveTheme(doc, 'vx-acme-1a2b');            // what this portal wears, or null
const rows = listThemes(doc);                                // default first, with accent + wornBy
const next = withPortal(
  withThemeAdded(doc, { id: crypto.randomUUID(), name: 'Dark brand', cloneFromId: 'default' }),
  'vx-acme-1a2b', { themeId: 'default' },                    // 'default' is stored as ''
);
```

File formats (single theme, all themes, app list, full backup) are frozen — `exportTheme` /
`parseThemeFile` / `withThemeImported` and their `Themes` / `Portals` siblings read every file
either app has ever written.

## Talking to the backend

The library has no URL, token or client. The host supplies a `UxmConfigSource`:

```ts
import { createGraphqlUxmConfigSource, createUxmConfigRepository } from '@viax.io/uxm/themes';

// `execute` is the host's GraphQL client: endpoint, Bearer token, 401 refresh, throw on `errors`.
const repository = createUxmConfigRepository(createGraphqlUxmConfigSource({ execute }));

await repository.update((doc) => withThemeDeleted(doc, id));   // fresh read → change → write
```

- A stored document that isn't valid JSON throws `UxmConfigParseError` on read, so nothing
  overwrites what it couldn't read.
- Writes are last-write-wins (the API has no version check); `update` re-reads right before it
  writes to keep that window short. `mutate` may throw to abort, and returning the same object
  skips the write.
- Caching is the host's (a Next server's per-request `cache()`, a TTL, an SPA's in-flight memo):
  wrap `source.read`.

## The studio's persistence

```tsx
import { createThemedPersistence, createDataUrlUpload, BRAND_ASSET_TYPES } from '@viax.io/uxm/themes';

const persistence = createThemedPersistence({
  repository,
  themeId,                                            // default: the default theme
  initial: { overrides: {}, brand: { logoUrl: '/logo.svg' } },   // when nothing was published yet
  uploadAsset: createDataUrlUpload({ maxBytes: 128 * 1024, allowedTypes: BRAND_ASSET_TYPES }),
  prepareSave: (doc) => withPortalListed(doc, MY_PORTAL_ID, 'My app'),
  onSaved: () => store.set(/* … */),
});

<UxmApp key={themeId} embed persistence={persistence} />   // `key`: a theme switch remounts the studio
```

`save` refuses when `load` never succeeded (the studio would be showing defaults, and publishing
them would overwrite the real theme) and when the theme was deleted elsewhere meanwhile.

When the save runs on a server (Next server actions), skip `createThemedPersistence` there: the
action calls `repository.update((doc) => withThemeConfig(doc, themeId, sanitizeTheme(state)))`,
and the client's `StudioPersistence` just calls the actions.

## Applying a theme to a page

```tsx
import { themeCss, brandAsset, resolveTheme } from '@viax.io/uxm/themes';
import { UxmThemeStyle, UxmFavicon } from '@viax.io/uxm/themes/react';

// Server component (Next): the theme ships with the HTML — no flash of the shipped look.
<UxmThemeStyle theme={resolveTheme(doc, PORTAL_ID)} />

// Anywhere: the favicon follows <html data-theme>, dark falling back to light.
<UxmFavicon light={brandAsset(theme, 'favicon')} dark={brandAsset(theme, 'favicon', 'dark')} />

// One surface only (a preview of another app inside this one):
<UxmThemeStyle theme={theme} scope=".vm-gen" id="vm-gen-theme" />
```

`themeCss` (what `UxmThemeStyle` renders) never throws — a theme the generator can't read renders
the shipped look plus a console warning — and escapes `</style`. `scopeUxmCss` confines the sheet
to one selector and drops it entirely rather than let anything stay at the document root.

A client-rendered app (a portal) keeps the theme in a store so a repeat visit paints the right
look before the backend answers:

```tsx
const store = createUxmThemeStore({ storageKey: `${realm}-uxm-theme` });   // lazy: no storage read yet

function ThemeApplier() {
  const theme = useUxmThemeStore(store);
  return <UxmThemeStyle theme={theme} />;
}
// after loading: store.set(resolveTheme(doc, PORTAL_ID) ?? { overrides: {}, brand: {} })
```

## Changes as data: `applyUxmConfigOp`

Every change a theme or portal manager makes is a serialisable `UxmConfigOp`
(`theme.add`, `theme.rename`, `theme.delete`, `theme.import`, `themes.import`, `portal.save`,
`portal.assign`, `portal.remove`, `portals.import`). One pure function validates and applies it,
so the same rules hold wherever the host runs it — in the browser, or in a Server Action (which
can't receive a `doc → doc` function):

```ts
import { applyUxmConfigOp } from '@viax.io/uxm/themes';

let result!: UxmConfigOpResult;
await repository.update((doc) => (result = applyUxmConfigOp(doc, op, ctx)).doc);
// result.themeId — the theme an add/import created or replaced; result.summary — a bulk import's counts
```

- `ctx.newId` supplies theme ids; `ctx.lockedPortals` lists portals the host keeps on the list
  (modo lists itself): they are added when an op touches them and can't be removed.
- A refused op throws `UxmConfigOpError` with a `code` (`theme-name-taken`, `theme-missing`,
  `portal-locked`, `themes-file-invalid`, …) and nothing is written. Across a Server Action only
  plain data survives: return `{ code }`, rethrow it on the client, and `isUxmConfigOpError`
  still recognises it.
- The op is checked field by field, and so is every file it carries — it is safe to take
  straight from a browser.
- An op that changes nothing (deleting a theme already gone) returns the same `doc`, so `update`
  writes nothing.

## The managers

`@viax.io/uxm/studio` ships the UI over these ops: `UxmThemesManager` and `UxmPortalsManager`,
each also as a `…Modal`. The host passes a controller and keeps its backend:

```tsx
import { UxmThemesManagerModal, type UxmThemesController } from '@viax.io/uxm/studio';

const controller: UxmThemesController = {
  read: () => repository.read(),
  apply: async (op) => {
    let result!: UxmConfigOpResult;
    await repository.update((doc) => (result = applyUxmConfigOp(doc, op, { newId: () => crypto.randomUUID() })).doc);
    return result;
  },
  replaceAll: (doc) => source.write(doc),   // optional: full backup / restore
  init: () => source.write(emptyDoc),       // optional: "Init Config" for a realm with none
};

<UxmThemesManagerModal
  open={open} onClose={close} controller={controller} locale={locale}
  activeId={activeThemeId} onActivate={switchTheme}
  onChange={seedStore} onActiveThemeReplaced={(doc) => reapplyActive(doc)}
/>
<UxmPortalsManagerModal open={open} onClose={close} controller={controller} lockedPortals={[{ id: MY_ID, name: 'modo' }]} />
```

With Server Actions, `apply` calls one action that runs `applyUxmConfigOp` on the server and
returns `{ ok: true, result }` or `{ ok: false, code }`; the client throws `{ code }` for the
manager to translate. The managers style themselves with the atoms and design tokens only — no
Tailwind — so a host loading just `tokens.css` + `ui.css` renders them as the studio does. Their
copy is translated with the rest of the studio (`locale`).

## Not here

Light/dark switching (each host has its own policy), which theme a browser is editing, caching,
cross-tab refresh, and the asset route that serves `data:` logos as URLs. The manager UI is in
`@viax.io/uxm/studio` (above).
