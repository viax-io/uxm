# @viax.io/uxm — Quick Recipes

Copy-pasteable patterns for the most common compositions. Each recipe assumes:

```ts
// app/layout.tsx (Next.js) — done once
import 'uxm/tokens.css';
import 'uxm/ui.css';
```

…and that the host stylesheet carries the baseline in recipe 0.

---

## 0. Required host baseline (`globals.css`)

**Do this before anything else.** The library ships deliberate defaults that a host has to
complete — two of them are load-bearing, and skipping either produces a broken app that looks
like a library bug. Load this AFTER `tokens.css` and `ui.css`.

**From the release that ships `uxm/base.css` (4.98.0) on, import that file instead of
copying the CSS below.** It contains these rules, plus `margin: 0` on `body`, each wrapped in
`:where()` (specificity 0, so any host rule wins):

```ts
import 'uxm/tokens.css';
import 'uxm/ui.css';
import 'uxm/base.css';
```

On older releases, or to keep the rules in your own stylesheet, copy the block below.

Either way, the `height: 100%` rule has one trade-off: on a page that scrolls the whole document
instead of using `PageShell`, a `position: sticky` child of `body` or `#root` stops sticking
after one screen. Such a page overrides it with `#root { height: auto }`.

The height chain also assumes the app mounts in `#root` (Vite, CRA). A different mount node
(Next.js `#__next`, a Remix or Astro layout with no wrapper) needs its own `height: 100%`, or
`PageShell` has no definite height to bound its scroll.

The dependency itself is installed under the **`uxm` alias** — every import in this file and in
the app reads `uxm/…`, and the real package name appears exactly once:

```jsonc
// package.json
"dependencies": { "uxm": "npm:@viax.io/uxm@^4.40.1" }
```

```css
/* MANDATORY box-sizing reset — the library ships NO global reset, and several atoms
   size themselves assuming one (width: 100% plus their own padding/border): without
   it TextInput/Textarea overflow their Card by padding+border, and LifecycleNodeCard /
   EditableCell carry the same caveat. Every real host (modo, the studio's Tailwind
   preflight) has this; ship it. */
*, *::before, *::after { box-sizing: border-box; }

/* Give the document a definite height. PageShell is `height: 100%` and its content
   area is `overflow: auto` — it is designed to bound itself to the viewport. With no
   definite height in its ancestors it cannot, so the page grows instead of scrolling
   internally and centred content ends up below the fold. */
html, body, #root { height: 100%; }

/* MANDATORY font bridge — without it the ENTIRE app renders in Times New Roman.
   tokens.css declares --font-sans only inside a Tailwind-only `@theme inline` block
   that browsers drop, so `var(--brand-font, var(--font-sans))` is invalid at
   computed-value time, <body> falls back to serif, and every atom inherits it
   (they all use `font-family: inherit`). --font-inter IS in the real :root. */
:root { --font-sans: var(--font-inter, 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif); }
html, body, #root { font-family: var(--brand-font, var(--font-sans)); }

/* MANDATORY — native form controls do NOT inherit the document font (UA default →
   Arial). uxm atoms set `font-family: inherit` themselves; raw host controls don't. */
button, input, select, textarea { font: inherit; }

/* MANDATORY page colours — atoms paint themselves, but plain host text (a name in
   AppTopBar's actions, a bare <p>) inherits from <body>, which the library never
   styles: without this it stays black in the dark theme. */
body { margin: 0; color: var(--color-text); background-color: var(--color-surface); }
```

Never select `.uxm-*` classes or declare `--color-*` in this file — re-theme through the
`--uxm-*` variables instead. To hide `DetailSection`'s accent rail (4.96.0), zero both the
rail and the gap after it, so the left padding matches the other sides:

```css
:root {
  --uxm-detail-section-accent-width: 0px; /* keep the unit — a unitless 0 breaks the calc */
  --uxm-detail-section-accent-gap: 0px;
}
```

Where you need monospace, write `var(--font-mono, ui-monospace, monospace)`. From the release
that ships it (4.102.0), `--font-mono` is a token that follows the brand's mono typeface
(`brand.monoFontFamily` → `--brand-mono-font`); on older releases the literal fallback paints.

Symptoms if you skip it: whole app in a serif → the bridge is missing; plain host text black
in the dark theme → the `body` colour rule is missing; only raw buttons and
inputs in Arial → the `font: inherit` rule is missing; the page scrolls as a whole instead of
the content area → `height: 100%` is missing; inputs poking a few px out of their `Card` →
the box-sizing reset is missing.

---

## 1. App shell (sidebar + topbar + content)

```tsx
import {
  PageShell,
  AppSidebar,
  AppTopBar,
  PageHeader,
  TextInput,
  Icon,
  type AppSidebarSection,
} from 'uxm/ui';

// NOTE: the section key is `heading`, NOT `label`. And `glyph` must be a real id
// from the registry (see component-catalog.md) — <Icon> renders NOTHING for an
// unknown glyph, so "dashboard" / "folder" / "package" / "external" all silently
// disappear.
const sections: AppSidebarSection[] = [
  {
    heading: 'Workspace',
    items: [
      { href: '/dashboard', label: 'Dashboard', icon: <Icon glyph="grid" /> },
      { href: '/projects', label: 'Projects', icon: <Icon glyph="document" /> },
    ],
  },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <PageShell
      variant="standard"
      // AppSidebarBrand is { logoUrl, iconUrl, alt } — there is NO `name` prop.
      sidebar={<AppSidebar brand={{ logoUrl: '/logo.svg', alt: 'My App' }} sections={sections} />}
      // AppTopBar takes { search, actions, onMobileMenuClick } — there is NO `title`.
      topBar={<AppTopBar search={<TextInput placeholder="Search…" />} />}
    >
      <PageHeader
        icon={<Icon glyph="grid" />}
        title="Dashboard"
        meta="Updated 2 min ago"
      />
      {children}
    </PageShell>
  );
}
```

### Client-side nav: `linkAs` needs an `href` → `to` adapter

`AppSidebar` renders each item as `<Component href={item.href}>`, where `Component` is `linkAs`
(default `'a'`). `next/link` accepts `href`, so passing it directly works — but **react-router's
`Link` requires `to` and ignores `href`**, so `linkAs={Link}` produces dead links (or a full page
reload). Wrap it:

```tsx
import { forwardRef } from 'react';
import { Link } from 'react-router-dom';

const RouterNavLink = forwardRef<HTMLAnchorElement, { href?: string }>(
  function RouterNavLink({ href, ...rest }, ref) {
    return <Link ref={ref} to={href ?? '#'} {...rest} />;
  },
);

<AppSidebar brand={brand} sections={sections} linkAs={RouterNavLink} />
```

Without this every sidebar click tears down the provider tree and visibly re-hydrates the app.

`Link` and `BackLink` take the same `linkAs` (4.104.0) and the same adapter — pass it to every
in-app `Link` / `BackLink` too, or those clicks still reload the page:

```tsx
<BackLink href="/orders" linkAs={RouterNavLink}>Back to orders</BackLink>
<Link href={`/orders/${id}`} linkAs={RouterNavLink}>{id}</Link>
```

---

## 2. Form with `FormField` wrappers

`FormField` owns labels — the input atoms (`TextInput`, `Select`, `Textarea`, `NumberInput`,
`PhoneInput`, etc.) render BARE. Always wrap. Field ERRORS, however, live on the atom itself:
pass `error="message"` to the input and it renders the red border, `aria-invalid`, and the
icon-led message below the field.

```tsx
'use client';
import { useState } from 'react';
import {
  Stack,
  FormField,
  TextInput,
  Textarea,
  Select,
  ButtonPrimary,
  ButtonTertiary,
  Cluster,
} from 'uxm/ui';

export function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const emailError =
    email && !email.includes('@') ? 'Enter a valid email address.' : undefined;

  return (
    <form onSubmit={(e) => { e.preventDefault(); /* submit */ }}>
      <Stack gap={16}>
        <FormField label="Name">
          <TextInput value={name} onChange={(e) => setName(e.target.value)} />
        </FormField>

        <FormField label="Email">
          <TextInput
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={emailError /* string | undefined — atom renders the message */}
          />
        </FormField>

        <FormField label="Topic">
          <Select value={topic} onChange={(e) => setTopic(e.target.value)}>
            <option value="">Select…</option>
            <option value="bug">Report a bug</option>
            <option value="feedback">Send feedback</option>
          </Select>
        </FormField>

        <FormField label="Message">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </FormField>

        <Cluster gap={8} justify="end">
          <ButtonTertiary type="button">Cancel</ButtonTertiary>
          <ButtonPrimary type="submit">Send</ButtonPrimary>
        </Cluster>
      </Stack>
    </form>
  );
}
```

---

## 3. Tabular list with `DataTable`

```tsx
import { DataTable, type DataTableColumn, InlineAction, Icon } from 'uxm/ui';

type User = { id: string; name: string; email: string; signups: number };

const columns: DataTableColumn<User>[] = [
  { key: 'name', header: 'Name' },
  { key: 'email', header: 'Email' },
  { key: 'signups', header: 'Signups', align: 'right' },
  {
    key: 'actions',
    header: '',
    align: 'right',
    render: (row) => (
      <InlineAction
        onClick={() => alert(row.id)}
        icon={<Icon glyph="arrow-up-right" />}
      >
        View
      </InlineAction>
    ),
  },
];

export function UsersTable({ users }: { users: User[] }) {
  return (
    <DataTable
      columns={columns}
      rows={users}
      rowKey={(u) => u.id}
      density="default"
    />
  );
}
```

---

## 4. Feedback: persistent Banner vs transient toast

Two different tools — pick by lifetime, not by look:

- **`Banner`** — persistent inline strip; stays until the user dismisses it or the consumer
  removes it from state. System states, announcements, degraded-mode warnings.
- **`toast.*()`** — transient corner notification that auto-dismisses. After-the-fact feedback
  ("Saved", "Copied", "Import failed").

```tsx
// Banner — inline in page flow
import { Banner } from 'uxm/ui';

<Banner variant="success" title="Q1 forecast beat target by 12%." onDismiss={() => setShow(false)} />
<Banner variant="warning">Working offline — changes are queued.</Banner>
```

```tsx
// Toast — mount the outlet ONCE at the app root…
import { Toaster } from 'uxm/ui';
// in app/layout.tsx / App.tsx:
<Toaster position="top-right" max={5} />

// …then fire imperatively from anywhere (no hooks, no context):
import { toast } from 'uxm/ui';
toast.success('Saved');
toast.error('Import failed', { duration: 8000 });
const id = toast.info('Syncing…');
toast.dismiss(id);
```

For inline FIELD errors, use the input atom's own `error` prop — not a Banner.

---

## 5. Empty + loading + error states for a list view

```tsx
import { EmptyState, Loader, Banner, Icon } from 'uxm/ui';

if (loading) return <Loader variant="spinner" message="Loading projects…" />;
if (error) return <Banner variant="error">{error.message}</Banner>;
if (!projects.length) {
  return (
    <EmptyState
      icon={<Icon glyph="document" />}
      title="No projects yet"
      description="Create your first project to get started."
    />
  );
}
return <ProjectList projects={projects} />;
```

`Loader` is **indeterminate** ("something is happening, no ETA"). When you know the fraction done —
an upload, a batch job, a stepped flow — reach for **`ProgressBar`** (2.7.0) instead, driving its
`value` (0–100) from real progress:

```tsx
import { ProgressBar } from 'uxm/ui';

<ProgressBar value={uploadedPct} label="Uploading…" />        {/* linear track + fill */}
<ProgressBar variant="ring" value={uploadedPct} />            {/* circular gauge */}
```

---

## 6. Modal dialog (`Dialog` + `Modal`)

`Dialog` is the headless shell (portal, backdrop, focus trap, scroll lock, dismissal);
`Modal` is the visible panel with compound slots.

```tsx
'use client';
import { useState } from 'react';
import { Dialog, Modal, ButtonPrimary, ButtonTertiary, Cluster } from 'uxm/ui';

export function DeleteProjectButton({ onConfirm }: { onConfirm: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ButtonTertiary onClick={() => setOpen(true)}>Delete…</ButtonTertiary>
      <Dialog open={open} onOpenChange={setOpen}>
        <Modal size="sm" onClose={() => setOpen(false)}>
          <Modal.Header>Delete project?</Modal.Header>
          <Modal.Body>This permanently removes the project and its data.</Modal.Body>
          <Modal.Footer>
            <Cluster gap={8} justify="end">
              <ButtonTertiary onClick={() => setOpen(false)}>Cancel</ButtonTertiary>
              <ButtonPrimary onClick={() => { onConfirm(); setOpen(false); }}>Delete</ButtonPrimary>
            </Cluster>
          </Modal.Footer>
        </Modal>
      </Dialog>
    </>
  );
}
```

For forms that must not dismiss accidentally, pass `closeOnEscape={false}`
`closeOnOutsideClick={false}` to `Dialog` and omit `onClose` (no header X).

---

## 7. Editable DataTable columns

Mark a column `editable` and wire an async `onCommit` — the cell handles click-to-edit,
Enter/blur commit, Esc cancel, a submitting state, and inline errors (a rejected promise keeps
the user in edit mode with the message in a popover).

```tsx
const columns: DataTableColumn<Deal>[] = [
  { key: 'name', header: 'Name', editable: true,
    validate: (v) => (String(v).trim() ? null : 'Name is required'),
    onCommit: (row, next) => api.renameDeal(row.id, String(next)) },
  { key: 'amount', header: 'Amount', align: 'right',
    editable: true, editor: 'number',
    formatValue: (v) => `$${Number(v).toLocaleString()}`,
    validate: (v) => (Number(v) < 0 ? 'Must be ≥ 0' : null),
    onCommit: (row, next) => api.updateAmount(row.id, Number(next)) },
  { key: 'owner', header: 'Owner', maxWidth: 160 }, // plain cell, ellipsis past 160px
];
```

`EditableCell` also works standalone (rename-in-place, KPI label editing) — same
commit/validate/error semantics outside a table.

---

## 8. Theme override per-instance (without touching MODO tokens)

```tsx
import { Card, ButtonPrimary } from 'uxm/ui';

// Per-instance override: pass --uxm-* vars via inline style.
<Card style={{ '--uxm-card-padding': '24px' } as React.CSSProperties}>
  <ButtonPrimary
    style={{ '--uxm-button-primary-gap': '12px' } as React.CSSProperties}
  >
    Save
  </ButtonPrimary>
</Card>
```

---

## 9. App-wide brand re-tint (without MODO)

For self-hosted apps that don't use MODO brand-settings, override `--color-*` declarations in
a global CSS file that loads AFTER `tokens.css`:

```css
/* app/brand.css — imported after uxm/tokens.css */
:root {
  --color-accent: #FF4400;
  --color-accent-bold: #CC2200;
  --color-accent-light: #FFAA88;
  --color-accent-subtle: #FFE5DC;
}

/* Dark theme uses a separate selector — match the same vars */
[data-theme='dark'] {
  --color-accent: #FF8866;
  --color-accent-bold: #FFAA88;
}
```

Every component will pick this up instantly via its `var(--uxm-*, var(--color-*))` fallback chain.

---

## 10. Token-aware tooling (e.g. contrast audit)

```tsx
import {
  themeTokens,
  findToken,
  resolveHex,
} from 'uxm/tokens';
import { parseColor, contrastRatio, wcagLevel } from 'uxm';

const accentBold = findToken('--color-accent-bold');
const textInverse = findToken('--color-text-inverse');

// contrastRatio works on RGB objects — parse the resolved hex first
const fg = parseColor(resolveHex(textInverse?.cssVar ?? '#fff'));
const bg = parseColor(resolveHex(accentBold?.cssVar ?? '#000'));

if (fg && bg) {
  const ratio = contrastRatio(fg, bg);
  console.log({
    ratio,
    level: wcagLevel(ratio),   // 'AAA' | 'AA' | 'AA-large' | 'fail'
  });
}
```

---

## 11. Themable preview (BESPOKE host shell — raw preview primitives)

> Prefer the ready-made editor in recipe 12 (`UxmApp`). Reach for raw previews only when building a
> bespoke editor surface. Application code should NOT import previews — host shells (editors) only:

```tsx
import { ButtonPreview, type PreviewShellContext } from 'uxm/previews';

function HostShellPanel({ shell }: { shell: PreviewShellContext }) {
  return (
    <ButtonPreview
      componentId="button-primary"
      styles={{
        backgroundColor: '#1E7150',
        borderRadius: 8,
        paddingX: 20,
        paddingY: 10,
      }}
      variants={{ state: 'hover' }}
      shell={shell}
    />
  );
}
```

---

## 12. Embed the ready-made style editor (`uxm/studio`)

Mount the whole MODO workbench in a host route — designers tune the brand live, no editor to build:

```tsx
import { UxmApp, createClientPersistence, generateOverridesCss } from 'uxm/studio';
import 'uxm/studio.css'; // in a non-Tailwind host, import BEFORE the host's global CSS

const persistence = createClientPersistence({
  // seed the studio with the host brand so it adopts them as its managed Accent tokens
  brand: { tokens: { light: { '--color-accent-bold': '#003da5' /* …host brand */ } } },
});

export function StylesPage() {
  return <UxmApp embed persistence={persistence} />; // `embed`: no full-page chrome
}
```

Apply the saved config to the WHOLE host (all routes) via the same generator the backend uses —
mount once at the app root (4.127.0: `uxm/themes` + `uxm/themes/react`):

```tsx
import { brandAsset, resolveTheme } from 'uxm/themes';
import { UxmThemeStyle, UxmFavicon, createUxmThemeStore, useUxmThemeStore } from 'uxm/themes/react';

// Next server component: the theme ships with the HTML (no flash of the shipped look).
<UxmThemeStyle theme={resolveTheme(doc, PORTAL_ID)} />

// Client-rendered app: keep the live theme in a store, remembered per realm for repeat visits.
const store = createUxmThemeStore({ storageKey: `${realm}-uxm-theme` });
function ThemeApplier() {
  const theme = useUxmThemeStore(store);
  return (
    <>
      <UxmThemeStyle theme={theme} />
      <UxmFavicon light={brandAsset(theme, 'favicon')} dark={brandAsset(theme, 'favicon', 'dark')} />
    </>
  );
}
```

`themeCss` / `UxmThemeStyle` never throw on a bad theme (they render the shipped look) and escape
`</style`. Don't write a `document.getElementById('uxm-overrides')` applier by hand any more.

The generated CSS also carries the **brand typeface** when one is set (Brand Settings →
Typography → `brand.fontFamily`): a Google-Fonts `@import`, `--brand-font` on `:root`, and
`body { font-family: var(--brand-font) !important }`. Declare the host's base font as
`body { font-family: var(--brand-font, var(--font-sans)) }` and don't hardcode a competing
family (see `design-tokens.md` → "Typography").

Persistence: `createHttpPersistence('/api/uxm')` (backend), `createClientPersistence` /
`createReadOnlyPersistence` (no backend, preview-only), or a `localStorage`-backed
`StudioPersistence` for save-that-persists. The host owns `data-theme` (light/dark) in `embed`
mode. See SKILL.md → "Embedding the style editor".

### Theme + portal managers (4.129.0)

Don't build a theme list, a portal table or the import/export dialogs by hand: `uxm/studio`
ships them over the realm's config, and the host only says how to read and apply a change.

```tsx
import { UxmPortalsManagerModal, UxmThemesManagerModal, type UxmThemesController } from '@viax.io/uxm/studio';
import { applyUxmConfigOp, type UxmConfigOpResult } from '@viax.io/uxm/themes';

const controller: UxmThemesController = {
  read: () => repository.read(),
  apply: async (op) => {                 // or: one Server Action running applyUxmConfigOp on the server
    let result!: UxmConfigOpResult;
    await repository.update((doc) => (result = applyUxmConfigOp(doc, op, { newId: () => crypto.randomUUID() })).doc);
    return result;
  },
};

<UxmThemesManagerModal open={open} onClose={close} controller={controller} locale={locale}
  activeId={themeId} onActivate={setThemeId} onChange={seed} />
<UxmPortalsManagerModal open={portalsOpen} onClose={closePortals} controller={controller} />
```

`UxmThemesManager` / `UxmPortalsManager` are the same without the dialog, for a side pane. Ops
are plain data (`{ type: 'theme.add', name }`, …), so they cross a Server Action; a refused op
carries a `code` (`theme-name-taken`, …) that the manager translates. They need only `tokens.css`
+ `ui.css` (no `studio.css`). Optional `controller.replaceAll` / `init` add full backup/restore
and "Init Config"; `lockedPortals` keeps a host's own portal on the list.

---

## 13. Row actions (⋮ menu) + bulk bar (2.6.0)

A `Menu` runs an action from a consumer-owned trigger (no held value — that's `Listbox`). Wire it
into a `DataTable` via `rowActions`, and surface multi-select operations with `BulkActionBar`.

```tsx
import { DataTable, BulkActionBar, type MenuEntry, type BulkAction } from 'uxm/ui';

// Per-row ⋮ column — each action closes over its row.
const rowActions = (row: Deal): MenuEntry[] => [
  { key: 'edit', label: 'Edit', icon: 'pencil', onSelect: () => editDeal(row.id) },
  { key: 'duplicate', label: 'Duplicate', icon: 'copy', onSelect: () => cloneDeal(row.id) },
  // `subtitle` makes a two-line row — headline + supporting line.
  // Keep it short: it becomes part of the row's accessible name.
  { key: 'move', label: 'Move to…', subtitle: `Currently in ${row.stage}`, icon: 'folder',
    onSelect: () => moveDeal(row.id) },
  { separator: true, key: 'sep' },
  { key: 'delete', label: 'Delete', icon: 'trash', danger: true, onSelect: () => removeDeal(row.id) },
];

<DataTable rows={deals} columns={columns} rowKey={(d) => d.id} rowActions={rowActions} />

// Bulk bar — presentational; you own the selection state + positioning.
const actions: BulkAction[] = [
  { key: 'export', label: 'Export', icon: 'document', onClick: exportSelected },
  { key: 'delete', label: 'Delete', icon: 'trash', danger: true, onClick: deleteSelected },
];
{selected.size > 0 && (
  <BulkActionBar
    count={selected.size}
    actions={actions}
    onClear={() => setSelected(new Set())}
    style={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)' }}
  />
)}
```

Standalone `Menu` (overflow / command list) owns only the trigger contract — spread `triggerProps`
onto any element: `<Menu items={...} renderTrigger={({ triggerProps }) => <IconButton {...triggerProps}><Icon glyph="kebab"/></IconButton>} />`.

For the **labelled dropdown button** — a button that says what it does and drops a menu, with a
trailing chevron — use `MenuButton` (4.47.0) instead of hand-writing that trigger:
`<MenuButton variant="primary" items={...}>{label}</MenuButton>`. It wires the chevron, the ARIA
and the trigger ref. Stay on `Menu` + `renderTrigger` for a bespoke trigger (⋮, avatar, field),
controlled `open`, `matchAnchorWidth`, or per-instance panel styling — `MenuButton` exposes none
of those.

### The other shape of the same atom: a context switcher

Same DOM, same ARIA, same `--uxm-menu-*` knobs — what changes is the **entries** plus two framing
props. Still a `Menu` and not a `Select` for two independent reasons: switching context is an action
with side effects (scope change, data reload), not filling a field; and the panel hosts a command
("New workspace") that `role="listbox"` has no legal way to contain.

```tsx
const workspaces: MenuEntry[] = [
  { key: 'default', label: 'default', icon: 'product', onSelect: () => go('default') },
  { key: 'pilot', label: 'pilot-2025', icon: 'product', subtitle: 'No access', disabled: true },
  // `current` marks where the user IS — aria-current + a trailing ✓ + heavier label. It REFLECTS
  // state owned elsewhere; the menu still holds no value. Exactly one row per panel.
  { key: 'support', label: 'support-triage', icon: 'product', current: true,
    // `iconColor` tints ONE row's glyph. Identity colours only — prefer a `var(--color-*)`
    // reference; a raw hex is legitimate only when the colour is entity DATA from a backend.
    iconColor: 'var(--color-category-composite)', onSelect: () => go('support') },
  { separator: true, key: 'sep' },
  { key: 'new', label: 'New workspace', icon: 'plus', onSelect: createWorkspace },
];

<Menu
  items={workspaces}
  aria-label="Switch workspace"
  // A field-like trigger, so tie the panel to it — the native <select> convention. `"min"` not
  // `true`: user-authored names outgrow a fixed width, which `true` would ellipsize. Setting this
  // also drops the default 160/280 clamp (Popover always applies maxWidth, so 280 would render a
  // panel NARROWER than a wider trigger).
  matchAnchorWidth="min"
  placement="bottom-start"
  renderTrigger={({ triggerProps }) => <button {...triggerProps}>…</button>}
/>
```

Which shape you're in: **action menu** = every row is a command, ⋮ trigger, no `current`, default
`bottom-end`. **Switcher** = contexts + one command under a separator, field trigger, exactly one
`current`, `matchAnchorWidth="min"` + `bottom-start`. Wanting a *second* `current`, or wanting the
panel to HOLD the value rather than reflect it, means you've left `Menu` — use `Listbox`/`Select`.

---

## 14. Detail card with labelled editable rows

The entity-detail pattern — a card whose header and content are spaced by the card itself,
while the rows are muted side-labels with inline-editable values. Two independent gaps:
the Card's `gap` (header ↔ content) and the nested Stack's `gap` (row ↔ row). Note the
explicit `aria-label` on each `EditableCell`: its display state is a `<button>` that can't
take the label's `htmlFor`, so the cell names itself.

```tsx
'use client';

import { useState } from 'react';
import { Card, EditableCell, FormField, Stack } from 'uxm/ui';

export function EntityDetailCard() {
  const [name, setName] = useState('Dental Customer Onboarding');
  const [status, setStatus] = useState('Active');

  return (
    <Card gap={20} padding={24} shadow>
      <div>
        <div style={{ fontSize: 15, fontWeight: 600 }}>Analytics Dashboard</div>
        <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>Updated 2 hours ago</div>
      </div>

      <Stack gap={12}>
        <FormField label="Name" labelPosition="side" labelTint="muted">
          <EditableCell type="text" value={name} aria-label="Name" onCommit={(v) => setName(String(v))} />
        </FormField>
        <FormField label="Status" labelPosition="side" labelTint="muted">
          <EditableCell type="text" value={status} aria-label="Status" onCommit={(v) => setStatus(String(v))} />
        </FormField>
      </Stack>
    </Card>
  );
}
```

Caps "eyebrow" labels above editable values: swap to `labelVariant="overline"` (typography
only — the colour still comes from `labelTint`). Read-only metadata keeps using
`PropertyField`/`PropertyGrid`. Hairlines between rows: compose `Divider` between the
`FormField`s — deliberately not a Card prop.

---

## 15. Detail page: `PageHeader` meta, `PropertyField`/`PropertyGrid`, `BackLink`, horizontal rows

The four most commonly misused primitives on a read-only detail page, together:

```tsx
import {
  PageHeader,
  BackLink,
  PropertyField,
  PropertyGrid,
  Cluster,
  Tag,
  Avatar,
} from 'uxm/ui';
import { useNavigate } from 'react-router-dom';

function OrderDetailPage({ order }: { order: Order }) {
  const navigate = useNavigate();

  return (
    <>
      {/* BackLink is a navigation <a>, not a button — it needs a real href for
          a11y/focusability even when you intercept the click for client-side nav. */}
      <BackLink href="/orders" onClick={(e) => { e.preventDefault(); navigate('/orders'); }}>
        Back to orders
      </BackLink>

      <PageHeader
        title={order.name}
        // `meta` renders in a `div` (4.123.1), so block content such as a
        // MetaRow fits. Before 4.123.1 it was a <p>: pass inline content only
        // there (string, <span>, fragment), or a <div> logs a hydration warning.
        meta={<>{order.id} &middot; Created {order.createdAt}</>}
        actions={<Tag type="success">{order.status}</Tag>}
      />

      {/* PropertyField takes CHILDREN, not a `value` prop — `value="…"` silently
          renders an empty cell. PropertyGrid's template is fixed
          (auto-fill, minmax(120px, 1fr)) — it has no `columns` / `minColumnWidth`
          prop; only the gaps are themable. */}
      <PropertyGrid>
        <PropertyField label="Order ID">{order.id}</PropertyField>
        <PropertyField label="Total">{formatMoney(order.total)}</PropertyField>
        <PropertyField label="Status">{order.status}</PropertyField>
      </PropertyGrid>

      {/* Horizontal row of items (e.g. a party card's avatar + name + role) —
          Stack is flex-COLUMN only; don't fight it with a flexDirection: 'row'
          override. Cluster is the actual horizontal primitive. */}
      <Cluster gap={12} align="center">
        <Avatar type="text" initials="AJ" />
        <div>{order.customer.name}</div>
      </Cluster>
    </>
  );
}
```

`ResponsiveGrid`'s `min` prop is a CSS length **string** (`"280px"`), not a bare number —
`min={280}` produces the invalid CSS `minmax(280, 1fr)` (missing unit), which the browser drops.
`PropertyGrid` has no equivalent prop at all — its floor is fixed.

---

## 16. Read-only theme picker (select among UXM Studio's published themes)

A header control letting end users pick which of several UXM Studio-published themes is applied —
**select only**, no create/rename/clone/import/export/delete (those are the theme manager's,
`UxmThemesManager` in §12, mounted by UXM Studio and modo). For the data layer (`listThemes`,
`themeConfig`, `resolvedThemeId` from `uxm/themes` + a selection store), see the
`viax-uxm-theming` skill → "The modes" and its reference implementation §6. (Portal
generators only: the `{{THEME_PICKER}}` build flag is documented in
`viax-portal/references/BEM-based-app-generator-MetaPrompt.md` → *"Optional: read-only theme
picker"* — not needed to build the picker itself.) This recipe covers just the header UI.

The `rows` are **pure environment data**: they derive from the `uxmStudio` config the connected
env published (fetched via `getUxmConfig`; `listThemes(doc)` from `uxm/themes` builds them, and
`resolveTheme(doc, portalId)` applies the portal's assignment with the default fallback) — count, ids, names, and descriptions are arbitrary
and can change between sessions. Don't hardcode or special-case any theme name; render strictly
from the normalized rows, and let the data layer handle a remembered selection whose theme no
longer exists (fall back to the default theme, never crash). The data layer also boots with the
theme centrally assigned to this portal (the config's `portals[portal.id].themeId` — see the
`viax-uxm-theming` skill, *"Per-portal theme assignment"*) when the user never picked one; an
explicit pick in this UI still wins on later visits.

Trigger: an accent `Tag` pill (current theme name + chevron) inside `<AppTopBar actions>`, opening
a **`Listbox` dropdown** (NOT a `Dialog`/`Modal` — a picker this small should be a lightweight
popover, not a page-blocking dialog) — one row per theme, each with an `Avatar`, name, optional
description, and (active row only) a `Tag type="success"` "Active" pill. `Listbox` owns the
popover, positioning, keyboard nav, and the open/close + selected/hover row styling itself — the
consumer only supplies `renderTrigger` and `renderItem`. `searchable={false}` — a 2–4 item theme
list never needs the search row `Listbox` shows by default past its `SEARCHABLE_AUTO_THRESHOLD`
(6). **No "Use" `Tag`/button on the other rows** — the whole row is already the click target
(`Listbox`'s own `onChange`), so a second, unlabeled clickable-looking pill on every non-active
row is redundant; only the current theme needs a badge at all.

```jsx
import { Avatar, Icon, Listbox, Tag } from 'uxm/ui';

function ThemePicker({ rows, selectedId, onSelect }) {
  const selectedRow = rows.find((r) => r.id === selectedId) ?? null;
  const activeName = selectedRow?.name ?? 'Theme';

  return (
    <Listbox
      items={rows}
      getKey={(row) => row.id}
      getLabel={(row) => row.name}
      value={selectedRow}
      onChange={(row) => row && onSelect(row.id)}
      showCheckmark={false}
      searchable={false}
      matchAnchorWidth={false}
      minPanelWidth={300}
      maxPanelWidth={360}
      className="theme-picker"
      panelClassName="theme-picker__panel"
      aria-label="Select theme"
      renderTrigger={({ triggerProps }) => (
        <button type="button" {...triggerProps} aria-label={`Manage theme (current: ${activeName})`} className="theme-picker__trigger">
          <Tag type="accent" className="theme-picker__theme">
            <span className="theme-picker__theme-name">{activeName}</span>
            <Icon glyph="chevron-down" size={14} />
          </Tag>
        </button>
      )}
      renderItem={(row) => {
        const isActive = row.id === selectedId;
        return (
          <div className="theme-picker__row">
            <Avatar initials={row.name.slice(0, 2).toUpperCase()} className="theme-picker__avatar" />
            <div className="theme-picker__meta">
              <span className="theme-picker__name">{row.name}</span>
              {row.description && <span className="theme-picker__description">{row.description}</span>}
            </div>
            {isActive && (
              <Tag type="success" size="small">Active</Tag>
            )}
          </div>
        );
      }}
    />
  );
}
```

**Do not** nest a `<button>` (e.g. a click handler on the "Active" pill) inside `renderItem` —
the whole row IS the click target (`Listbox`'s own `<button role="option">` wrapper fires
`onChange`), and a nested interactive element inside it is invalid HTML. The "Active" `Tag` here
is purely informational; render it as a plain `Tag`, never wrapped in its own `onClick`.

Row layout — spacing between the avatar and the name — needs its own `gap` rule; nothing in
`@viax.io/uxm` supplies it for a hand-rolled row like this one (`.uxm-listbox__option` itself
already spaces the row from its neighbors and supplies selected/hover backgrounds — don't
re-implement that). Use **literal px values**, never `calc(var(--spacing) * N)` — `@viax.io/uxm`
ships no spacing-scale token (`--spacing` doesn't exist anywhere in the library), so that
`calc()` is invalid at computed-value time and the whole `gap` silently drops to `0`: the avatar
ends up jammed against the name (see design-tokens.md → Rules #5):

```css
/* .uxm-listbox is width: 100% (sized for form fields); in a wrapping actions row it takes the whole
   line and pushes every other action onto its own row. */
.theme-picker { width: auto; }
.theme-picker__panel { --uxm-listbox-option-padding-y: 8px; }
.theme-picker__row { display: flex; align-items: center; gap: 12px; width: 100%; }
.theme-picker__avatar { flex-shrink: 0; }
.theme-picker__meta { display: flex; flex-direction: column; min-width: 0; flex: 1; }
.theme-picker__name { display: block; font-size: 14px; color: var(--color-text); }
.theme-picker__description { font-size: 13px; color: var(--color-text-muted); }
```

Plain text dropped into `renderItem` (the row name/description here) has no `@viax.io/uxm` default
to inherit — it falls through to whatever the host's base font-size is. Since the `globals.css`
baseline (see the portal skill's "UXM Layout & Styling Gotchas") never resets `html`/`body`
font-size (don't add one — a handful of `@viax.io/uxm` layout widths, e.g. the sidebar, are sized in
`rem` off the 16px root; shrinking it shifts those too), that base defaults to the browser UA
16px — visibly bigger than the rest of the library's 11–14px component text. Give host-authored
text inside library containers (like this row) its own explicit `font-size` rather than relying
on inheritance.

`Listbox`'s default `matchAnchorWidth: true` would clamp the panel to the (intentionally narrow)
trigger pill's width — too tight for an avatar + name + description + status pill row. Set
`matchAnchorWidth={false}` and give the panel its own `minPanelWidth`/`maxPanelWidth` instead
(300–360px reads well for a 2–4 item theme list).

Optional per-row accent tint on the `Avatar` (paint each row with *that* theme's own accent, not
the currently-active one) via inline custom-property overrides:

```jsx
// rows = listThemes(doc) from 'uxm/themes' (4.127.0) — each row already carries
// `accent: { light, dark }`, `isDefault` and `wornBy`; no hand-rolled normaliser needed.
const accentColor = row.accent[uiMode]; // 'light' | 'dark'
const avatarStyle = accentColor
  ? { '--uxm-avatar-background-color': accentColor, '--uxm-avatar-color': 'var(--color-text-inverse)' }
  : undefined;
<Avatar initials={...} style={avatarStyle} />
```

No confirm-before-switch step is needed here (contrast with a full theme *editor*, which warns
about discarding unpublished edits) — a pure picker has no in-progress state a switch could lose.

---

## 17. App-wide locale (`UxmLocaleProvider` + `LanguageSwitcher`)

The library formats; **the host owns the choice.** `LanguageSwitcher` persists nothing and reads
no context, and `UxmLocaleProvider` holds no state — so the app supplies the loop: state →
provider (formatting) → switcher (`value` + `onChange`) → storage.

```tsx
// app/locale-provider.tsx — the host's own state, any mechanism works
'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { UxmLocaleProvider } from 'uxm';

const SUPPORTED = ['en-US', 'de-DE', 'uk-UA'];   // in a viax portal: the realm's supported locales
const STORAGE_KEY = 'app.locale';

const HostLocale = createContext({ locale: 'en-US', locales: SUPPORTED, setLocale: (_: string) => {} });
export const useHostLocale = () => useContext(HostLocale);

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  // Start from the SSR-safe default and adopt the stored tag after mount, so
  // server and first client render agree (a locale read during render would
  // hydrate-mismatch).
  const [locale, setLocale] = useState('en-US');
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED.includes(saved)) setLocale(saved);
  }, []);

  const change = useCallback((next: string) => {
    setLocale(next);
    localStorage.setItem(STORAGE_KEY, next);   // or a user-preference mutation
  }, []);

  return (
    <HostLocale.Provider value={{ locale, locales: SUPPORTED, setLocale: change }}>
      {/* Feeding the SAME value here is what makes dates, amounts and file
          sizes follow the switcher — the switcher alone re-labels itself only. */}
      <UxmLocaleProvider locale={locale}>{children}</UxmLocaleProvider>
    </HostLocale.Provider>
  );
}
```

```tsx
// app/topbar.tsx — the control, wired to that same state
import { LanguageSwitcher } from 'uxm';
import { useHostLocale } from './locale-provider';

const { locale, locales, setLocale } = useHostLocale();

<LanguageSwitcher
  locales={locales}
  value={locale}
  onChange={setLocale}
  label={t('common.language')}   // the trigger's accessible name — translate it
  variant="compact"              // icon-only, for a dense top bar
/>;
```

Two failure modes worth naming, because both look like "almost working":

- **Switcher wired, provider not fed** — the trigger's label changes and nothing else
  reformats. The provider is what carries the tag into `Calendar`, `DateInput`, `EditableCell`,
  `CurrencyInput` and `FileUpload`.
- **No persistence** — the choice resets on reload. The atom drops it on purpose; storage is the
  host's (`localStorage` above, or a user-preference mutation).

Copy stays separate from all of this: the provider drives `Intl` formatting only, and translated
strings still arrive through each atom's label props (`clearLabel`, `labels={{…}}`, …). A
Ukrainian calendar whose prev/next buttons still announce "Previous"/"Next" is working as
designed — pass `previousMonthLabel` / `nextMonthLabel`.

---

## 18. Consuming from the CDN (no npm / no bundler)

When the target page can't run npm at all — a static prototype, a CodePen repro, an embed on
someone else's site — skip recipe 0's `uxm/tokens.css` + `uxm/ui.css` npm imports and pull the
CDN bundles instead. The full artifact table, SRI verification, and the exact host-baseline CSS
live in the package README's
[CDN usage](https://github.com/viax-io/uxm#cdn-usage) section — this recipe is the two shapes you'll
actually reach for.

**Pick the format by what the page already has:**
- Page already runs React 19 (or maps `react` to a CDN like esm.sh) → `uxm.esm.js` (ESM, React
  external) via an import map.
- Page has no React at all → `uxm.standalone.js` (IIFE, `window.UXM`, React bundled in). **Never**
  load this next to another React instance — two copies break hooks/context.

```html
<!-- ESM — page already has/maps React 19 -->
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

```html
<!-- Standalone — page has NO React -->
<link rel="stylesheet" href="https://uxm.viax.io/4.49.0/uxm.css" />
<script src="https://uxm.viax.io/4.49.0/uxm.standalone.js"></script>
<script>
  const { React, createRoot, ButtonPrimary } = window.UXM;
  createRoot(document.getElementById('root')).render(React.createElement(ButtonPrimary, null, 'Hello UXM'));
</script>
```

**The studio workbench (`UxmApp`) from the CDN** (4.73.0) — same import map, plus the studio
file from the **same** version folder. It imports the components from that folder's
`./uxm.esm.js`, so map `@viax.io/uxm/ui` to exactly that file; any other version (or
`uxm.standalone.js`) puts a second copy of ui on the page and splits the locale context and the
toast store. Load it from a versioned path, never `latest/`: its locale dictionaries are lazy
`chunks/` whose names change every release.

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

`import { VERSION } from '@viax.io/uxm/ui'` gives a CDN page the release it runs (CDN build only).

Still give the page recipe 0's host baseline — a CDN page gets none of a bundler-based app's
resets, and skipping it renders the whole page in Times New Roman with inputs overflowing their
containers. From the release that ships it (4.98.0), link `uxm-base.css` after `uxm.css`;
on older releases, copy recipe 0's CSS in verbatim.

URLs are versioned and immutable (`https://uxm.viax.io/<version>/…`) — pin one version number
and reuse it across **every** file on the page, JS and CSS both. Mixing versions across files is
the failure mode this scheme exists to prevent.

`https://uxm.viax.io/latest/…` also exists (overwritten every release, `Cache-Control: no-cache`),
and is used in demos that must always show the newest release. Production use needs further
research and a careful rollout, so don't put it in code you hand to a consumer yet: it picks up
breaking changes silently, can serve mixed versions mid-release (the CDN edge currently holds
`latest/` for ~5 minutes despite `no-cache`), and can't carry an `integrity` (SRI) attribute
since its hashes change every release. Default to a pinned version.

Need type-checking in a non-npm project too? `.d.ts` bundles ship alongside the JS
(`uxm.esm.d.ts`) — curl it and map it in `tsconfig.json`, exact recipe in the README section
above. Skip all of this for a page that can `npm i -D @viax.io/uxm` instead — that's simpler and
covers every subpath's types at once; the CDN `.d.ts` route exists only for projects that truly
can't take even a dev-only npm dependency.

---

## Anti-patterns

❌ **Don't handroll a div with the same intent as an existing primitive.** Check the catalog
first — chances are `Card`, `Disclosure`, `PropertyField`, `MetaRow` already cover it.

❌ **Don't inline literal hex** when a token covers the intent. Use `--color-*` via `var()` so
MODO brand-settings can re-tint.

❌ **Don't import previews into application code.** They live behind `uxm/previews` for a
reason — host shells only.

❌ **Don't put `"use client"` on every file.** Only add it to host files that use hooks / state /
event handlers or pass a function prop to an atom. From the release that ships it (4.105.0),
the uxm modules that need the browser carry the directive themselves.

❌ **Don't render labels manually next to `TextInput` / `Select` / `Textarea`.** The atoms are
intentionally bare; `FormField` owns label + help. Always wrap. (Field errors are the exception:
pass `error` to the atom itself — it renders the message.)

❌ **Don't use `Alert` or `NumberField` — they don't exist as of 2.0.0.** Use `Banner` and
`NumberStepper`.

❌ **Don't build a custom dropdown panel.** `Listbox` / `MultiListbox` own the popover, search,
keyboard nav, and ARIA; render your trigger via `renderTrigger` and spread `triggerProps`.

❌ **Don't fire toasts without a mounted `<Toaster/>`.** Mount it once at the app root; the
imperative `toast.*()` calls render through it.

❌ **Don't import from the root `@viax.io/uxm`** for production code. Prefer
`uxm/ui` for tree-shake-friendly per-component imports.

❌ **Don't pass `value` to `PropertyField`.** It takes `children`, not a `value` prop —
`<PropertyField label="Total" value={total} />` silently renders an empty value cell. Use
`<PropertyField label="Total">{total}</PropertyField>`.

❌ **Don't pass block content as `PageHeader`'s `meta` on a version before it became a `div`
(4.123.1).** It rendered inside a `<p>` there, so only inline content (string, `<span>`,
fragment) is valid; a `MetaRow` or a `<div>` causes invalid `<div>`-in-`<p>` nesting and a
hydration warning. From that version on, a `MetaRow` in `meta` is the intended use.

❌ **Don't pass a bare number to `ResponsiveGrid`'s `min`.** It's a CSS length string
(`"280px"`), not `280` — a bare number produces an invalid `minmax(280, 1fr)` that the browser
silently drops. (`PropertyGrid` has no equivalent prop — its floor is fixed.)

❌ **Don't force `Stack` horizontal with a `flexDirection: 'row'` style override.** `Stack` is
flex-column by design (gap + align only, no direction prop) — reach for `Cluster` for any
horizontal row (party card avatar rows, button groups, inline chips).

❌ **Don't give `BackLink` only an `onClick`.** It renders as an `<a>`, so it needs a real `href`
for keyboard focus and right-click/open-in-new-tab — even when you `preventDefault()` to do
client-side navigation instead of a full page load.

❌ **Don't write `gap`/`padding`/`margin` as `calc(var(--spacing) * N)`.** `@viax.io/uxm` has no
spacing-scale token — `--spacing` doesn't exist anywhere in the library or its tokens.css. The
`calc()` becomes invalid at computed-value time and the whole declaration silently drops to
`0`/initial, collapsing rows and elements together with no error in the console. Use literal px
values instead (see design-tokens.md → Rules #5).
