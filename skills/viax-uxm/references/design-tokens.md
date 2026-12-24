# @viax.io/uxm — Design Tokens

The canonical token catalogue. Source of truth: `src/tokens/index.ts` in the uxm repo
(`https://github.com/viax-io/uxm`), exported as the `themeTokens` array from
`uxm/tokens`. These tokens declare `--color-*` CSS custom properties on `:root` (via
`uxm/tokens.css`) and are the **MODO-configurable layer** — brand-settings UIs edit them
centrally, and every component re-tints instantly. The same stylesheet also declares the
`--shadow-*` (see **Elevation** below), `--font-*` (see **Typography**) and `--z-*` (see
**Layering**) globals.

## Theming flow

```
                                    edits
MODO brand-settings UI ──────────────────────────────────▶ themeTokens / :root --color-*
                                                                     │
                                                              fallback inside
                                                                     ▼
component SCSS: var(--uxm-{component}-bg, var(--color-card))
                                                                     │
                                                              inline override
                                                                     ▼
consumer: <Card style={{ '--uxm-card-bg': '#fff' }} />
```

## Mapping intent → token

Always prefer a token over a literal hex. Use the table below to pick by intent.

### Surfaces (3 tokens)

Backgrounds, in increasing prominence: page → alt panel → card.

| Token | cssVar | Light | Dark | Use for |
|-------|--------|-------|------|---------|
| `Surface` | `--color-surface` | `#F8F7F6` | `#232220` | Page / app background. |
| `Surface Alt` | `--color-surface-alt` | `#F2F1F0` | `#2A2927` | Sectioned panels, table headers, hover backgrounds. |
| `Card` | `--color-card` | `#FFFFFF` | `#1B1A18` | Card / row / dropdown backgrounds (most prominent). |

### Text (5 tokens)

Foreground colours, in decreasing prominence (Strong → Subtle), plus an inverse for use on dark
bgs.

| Token | cssVar | Light | Dark | Use for |
|-------|--------|-------|------|---------|
| `Text Strong` | `--color-text-strong` | `#4A4A4A` | `#C8C8C8` | Headings; emphasized labels. |
| `Text` | `--color-text` | `#1E1E1E` | `#F5F5F5` | Body text (default). |
| `Text Muted` | `--color-text-muted` | `#6E6A64` | `#A3A3A3` | Secondary text, labels, table header text. AA on all three light grounds (4.76 surface-alt / 5.02 surface / 5.37 card). |
| `Text Subtle` | `--color-text-subtle` | `#8A857D` | `#6E6E6E` | Separators, idle strokes, disabled marks. Clears the 3:1 non-text floor on all three light grounds (3.25 surface-alt / 3.42 surface / 3.66 card), **not** the 4.5:1 text floor. Several atoms still use it for real text (section titles, group headers, placeholders) — that fails 1.4.3 and is a known follow-up, not a licence to add more. Each has a knob, so an app can fix it today without waiting: see **Small labels that fail AA** below. |
| `Text Inverse` | `--color-text-inverse` | `#FFFFFF` | `#1B1A18` | Text on accent backgrounds (e.g. Primary button). |

### Borders (1 token)

| Token | cssVar | Light | Dark | Use for |
|-------|--------|-------|------|---------|
| `Border` | `--color-border` | `#EBEBEA` | `#444240` | All component borders / dividers (default). |

### Accent (4 tokens)

Brand colour ramp. `--color-accent` is the **lead brand colour**; the other three shades are
designed to derive from its hue (each keeps its own saturation + lightness step). In the
`themeTokens` array `Accent` now comes **first** in the group, ahead of the derived shades.

| Token | cssVar | Light | Dark | Use for |
|-------|--------|-------|------|---------|
| `Accent` | `--color-accent` | `#3ECC87` | `#4FD99A` | Lead brand colour; indicators, active borders. |
| `Accent Subtle` | `--color-accent-subtle` | `#ECF8F0` | `#1A4A2C` | Selected-state background, soft accent backdrops. `--color-accent-bold` on it is 5.45:1. |
| `Accent Light` | `--color-accent-light` | `#90E9B8` | `#3AA36A` | Hover backdrop, illustrative. |
| `Accent Bold` | `--color-accent-bold` | `#1E7150` | `#8AE6B4` | Primary button bg; link text; primary CTA. |

> **Studio behaviour:** in the embedded style editor's Brand Settings → Colors → Accent, editing
> any accent shade opens a "Recalculate accent palette?" modal. Confirming re-tints the rest of the
> group — across **both** light and dark themes — to the edited colour's hue, rebuilding each derived
> shade from its designed default (saturation + lightness step) re-tinted to the new hue. The shade
> you just edited is left untouched; everything else is recomputed into a clean light→dark ramp,
> regardless of any prior overrides. The maths is the exported `retintHue` helper (below).
>
> The same derivation also powers Identity's **"Brand color"** row (the token carries
> `identity: true` in `themeTokens`). There a pick or typed hex STAGES a draft and an explicit
> **Apply** runs the re-tint — no modal, the button is the confirmation — and "Reset palette" is
> the undo. The base is defined against light; dark derives by hue re-tint.

### Highlights (4 tokens)

Warm / cool secondary accents (e.g. for category groupings) with paired "on-" foreground colours
(for safe contrast on the highlight bg).

| Token | cssVar | Light | Dark | Use for |
|-------|--------|-------|------|---------|
| `Highlight Warm` | `--color-highlight-warm` | `#FCD0A1` | `#8A5A2B` | Warm category backdrop. |
| `On Highlight Warm` | `--color-on-highlight-warm` | `#7C6B3E` | `#FCD0A1` | Foreground on `Highlight Warm`. |
| `Highlight Cool` | `--color-highlight-cool` | `#C3BEF7` | `#4D4A7F` | Cool category backdrop. |
| `On Highlight Cool` | `--color-on-highlight-cool` | `#5B54A0` | `#C3BEF7` | Foreground on `Highlight Cool`. |

### Categories (2 tokens)

Fixed-purpose category colours (not part of the accent ramp).

| Token | cssVar | Light | Dark | Use for |
|-------|--------|-------|------|---------|
| `Composite` | `--color-category-composite` | `#F472B6` | `#F9A8D4` | Composite-type indicator. |
| `Diagram` | `--color-category-diagram` | `#6366F1` | `#818CF8` | Diagram-type indicator. |

### Categorical (15 tokens, 4.132.0)

Colours with no status meaning: bg / text / border trios read by `Tag color`. Text on its background is at least 6.8:1 in both modes.

| Token | cssVar | Light | Dark | Use for |
|-------|--------|-------|------|---------|
| `Purple Bg` | `--color-purple-bg` | `#FAF5FF` | `#2E1F47` | `Tag color="purple"` background. |
| `Purple Text` | `--color-purple-text` | `#6B21A8` | `#D8B4FE` | `Tag color="purple"` text. |
| `Purple Border` | `--color-purple-border` | `#E9D5FF` | `#553A7F` | `Tag color="purple"` border. |
| `Magenta Bg` | `--color-magenta-bg` | `#FDF4FF` | `#3D1A42` | `Tag color="magenta"` background. |
| `Magenta Text` | `--color-magenta-text` | `#86198F` | `#F0ABFC` | `Tag color="magenta"` text. |
| `Magenta Border` | `--color-magenta-border` | `#F5D0FE` | `#6B3473` | `Tag color="magenta"` border. |
| `Teal Bg` | `--color-teal-bg` | `#F0FDFA` | `#133A37` | `Tag color="teal"` background. |
| `Teal Text` | `--color-teal-text` | `#115E59` | `#5EEAD4` | `Tag color="teal"` text. |
| `Teal Border` | `--color-teal-border` | `#99F6E4` | `#245F59` | `Tag color="teal"` border. |
| `Cyan Bg` | `--color-cyan-bg` | `#ECFEFF` | `#133744` | `Tag color="cyan"` background. |
| `Cyan Text` | `--color-cyan-text` | `#155E75` | `#67E8F9` | `Tag color="cyan"` text. |
| `Cyan Border` | `--color-cyan-border` | `#A5F3FC` | `#22596B` | `Tag color="cyan"` border. |
| `Orange Bg` | `--color-orange-bg` | `#FFF7ED` | `#3D2618` | `Tag color="orange"` background. |
| `Orange Text` | `--color-orange-text` | `#9A3412` | `#FDBA74` | `Tag color="orange"` text. |
| `Orange Border` | `--color-orange-border` | `#FED7AA` | `#6B4128` | `Tag color="orange"` border. |

### Semantic (12 tokens)

Status colour triplets: bg / text / border. Used by `Banner`, `Toast`, `Tag`, error/help feedback.

| Token | cssVar | Light | Dark | Use for |
|-------|--------|-------|------|---------|
| `Success Bg` | `--color-success-bg` | `#F0FDF4` | `#1A3924` | `Banner variant="success"` background. |
| `Success Text` | `--color-success-text` | `#166534` | `#86EFAC` | Success body text / icon. |
| `Success Border` | `--color-success-border` | `#BBF7D0` | `#2F6040` | Success border / divider. |
| `Warning Bg` | `--color-warning-bg` | `#FFFBEB` | `#3A2D1B` | `Banner variant="warning"` background. |
| `Warning Text` | `--color-warning-text` | `#92400E` | `#FCD34D` | Warning body text / icon. |
| `Warning Border` | `--color-warning-border` | `#FDE68A` | `#5E4D30` | Warning border. |
| `Danger Bg` | `--color-danger-bg` | `#FEF2F2` | `#3A2022` | `Banner variant="error"` background. |
| `Danger Text` | `--color-danger-text` | `#991B1B` | `#FCA5A5` | Error body text / icon. |
| `Danger Border` | `--color-danger-border` | `#FECACA` | `#5E3034` | Error border. |
| `Info Bg` | `--color-info-bg` | `#EFF6FF` | `#1A2E4C` | `Banner variant="info"` background. |
| `Info Text` | `--color-info-text` | `#1E40AF` | `#93C5FD` | Info body text / icon. |
| `Info Border` | `--color-info-border` | `#BFDBFE` | `#31507F` | Info border. |

### Typography (font vars — not in `themeTokens`)

Font custom properties. These are NOT colour tokens (they don't appear in the `themeTokens`
array or the studio's Color editor) but they are part of the same theming contract:

| Var | Declared by | Value / behaviour |
|-----|-------------|-------------------|
| `--font-inter` | `uxm/tokens.css` (`:root`) | `'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`. No font file is bundled — the host loads Inter (e.g. a Google Fonts `<link>`); the stack degrades to system fonts when absent. |
| `--font-sans` | ⚠️ **`uxm/tokens.css` — but ONLY inside its `@theme inline { … }` block, a Tailwind v4 at-rule.** Browsers do not understand `@theme` and drop the whole block, so in a plain (non-Tailwind) host **`--font-sans` is never actually defined.** | Intended as `var(--font-inter)`, the library's base UI stack. **A non-Tailwind host must alias it itself** (see Consumer rules) before using `var(--font-sans)` anywhere. |
| `--brand-font` | **Emitted at runtime, only when a brand font is chosen.** `generateOverridesCss` (from `uxm/studio/generate-css`); inside the studio itself, `BrandFontStyles` applies the same output live while editing (pre-Publish). | Turns `brand.fontFamily` — set in the studio's **Brand Settings → Typography** — into a Google-Fonts `@import`, `:root { --brand-font: "X", var(--font-inter), system-ui, sans-serif; }` and `body { font-family: var(--brand-font) !important; }`. |
| `--brand-heading-text-transform` / `--brand-heading-letter-spacing` | Written by Studio from `brand.headingTextTransform` / `brand.headingLetterSpacing` (Brand Settings → Typography → Headings → Case / Tracking) (4.107.0). Not declared by the library. | Case and tracking for the heading titles: PageHeader and DetailSection (after their own `-title-text-transform` / `-letter-spacing` knobs), SegmentRow, ErrorPage and Heading (after its own `-letter-spacing` / `-text-transform` knobs). Unset, the titles inherit. Brand-wide only, not per role. |
| `--font-weight-strong` | **Not declared by the library** — every atom reads it with a literal `600` fallback. Set it in the host, or from the studio: **Brand Settings → Typography → Body → Strong weight** (`brand.strongFontWeight`, `'500'`/`'600'`/`'700'`), which `generateOverridesCss` emits on `:root`. | The "strong" UI weight: active tabs, table headers, buttons, modal / flexpane / banner / toast / empty-state titles, node-card titles, avatar initials, badge counts. A per-atom weight knob still wins locally and falls back to it. Heading roles (page header, detail section, segment row, error page) keep their own `--type-*-weight` → `--brand-heading-weight` chain. Example: `:root { --font-weight-strong: 500; }` caps the library at medium. |
| `--font-weight-medium` | **Not declared by the library** — every atom reads it with a literal `500` fallback. Set it in the host, or from the studio: **Brand Settings → Typography → Body → Medium weight** (`brand.mediumFontWeight`, `'400'`/`'500'`/`'600'` — one step lower than strong's set), which `generateOverridesCss` emits on `:root`. | The "medium" UI weight, one step under `--font-weight-strong`: inactive tabs and filter tabs, links, back link, breadcrumb links, form-field labels, tags, chips, badge labels, sidebar nav items, toast body, button-group segments, the ghost button, calendar and time/phone/currency input chrome, lifecycle labels. A per-atom weight knob still wins locally and falls back to it. Move both together to keep the hierarchy: `:root { --font-weight-strong: 500; --font-weight-medium: 400; }` — lowering only `strong` to `500` makes the two levels identical. |

**Consumer rules:**

- **A non-Tailwind host MUST alias `--font-sans` itself, or the whole app renders in Times New
  Roman.** `--font-sans` only exists inside tokens.css's Tailwind-only `@theme inline` block, so a
  browser never sees it. With `--brand-font` also unset (the default — no brand font published),
  `font-family: var(--brand-font, var(--font-sans))` resolves to the *guaranteed-invalid value*;
  the declaration is then **invalid at computed-value time**, so `<body>` falls back to
  *inherit* — i.e. the browser's default serif. Because every uxm atom uses
  `font-family: inherit`, that serif propagates through every component. Alias it once in the
  host's global CSS (loaded after `tokens.css`), using the real `:root` token `--font-inter`:

  ```css
  :root {
    /* tokens.css declares --font-sans only inside `@theme inline`, which browsers drop. */
    --font-sans: var(--font-inter, 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif);
  }
  ```

  `--font-mono` (4.102.0) is the fixed-width token. It resolves to the brand's mono typeface
  (`--brand-mono-font`, from Studio's Brand Settings → Typography → Monospace) or the system
  mono stack. Keep a literal fallback, `var(--font-mono, monospace)`, for older releases. It resolves on `:root`, so it follows a `--brand-mono-font` set there (where Studio publishes it); a host that sets the brand var on a subtree reads `var(--brand-mono-font, var(--font-mono))` there.
- `--type-numeric-font` (4.148.0): the theme's face for figures (`brand.numericFontFamily`, Studio's Brand Settings →
  Typography → Numbers). Unset by default. `DataTable` `numeric` columns and the `StatCard` value read it; host CSS that
  prints an amount can too, `font-family: var(--type-numeric-font, inherit)`.
- Base typeface in app CSS: `html, body, #root { font-family: var(--brand-font, var(--font-sans)); }` —
  Inter by default, the published brand font when one is set (applying the same chain to
  `html`/`#root` is safe and closes the serif-via-`html` path). Don't hardcode a *different*
  `font-family` on `body`/`html`; it would fight the injected `!important` rule. This line is
  only safe **once the alias above is in place**.
- **Native form controls don't inherit the document font** — the UA stylesheet gives
  `<button>`/`<input>`/`<select>`/`<textarea>` their own family (Arial / system UI). uxm atoms set
  `font-family: inherit` themselves, but raw native controls in host code will render in Arial
  unless the host adds, once: `button, input, select, textarea { font: inherit; }` (element-level
  specificity — uxm class rules and studio overrides still win).
- Sanity check when text looks like Times New Roman: open DevTools on `<body>` and confirm
  `font-family` computes to a real stack rather than showing the declaration struck through.
  If body text is fine but buttons/inputs show Arial, the `font: inherit` rule above is missing.
- Sanitise before interpolating a font name into CSS/URLs yourself? Don't — reuse the exported
  `safeFontFamily` / `fontFileUrl` helpers from `uxm/studio/generate-css`.

### Semantic aliases (declared in `tokens.css`, not in `themeTokens`)

Vars that `tokens.css` declares as a reference to another token rather than as a literal. They
are deliberately absent from the `themeTokens` array — an entry there carries a light/dark hex
pair, and pinning one would freeze the alias away from the token it is meant to track — so they
never appear in the studio's Color editor and must be set as raw CSS.

| Var | Resolves to | Used for |
|-----|-------------|----------|
| `--color-drop-target` | `var(--color-accent)` | The "you can drop here" highlight, shared by every canvas atom that can receive a drag (`LifecycleGroupBox` today). Follows the brand accent through both themes, which is why there is no dark override. |

**Consumer rules:**

- Re-colour every drop target at once by setting the alias itself — `:root { --color-drop-target: … }`.
  A per-component knob (`--uxm-lifecycle-group-box-target-color`) still wins locally, because the
  chain is knob → alias → accent.
- The default resolves to `--color-accent`, which measures **1.93:1** against `--color-surface` in
  the light theme — under the 3:1 WCAG floor for a non-text indicator. A consumer that needs AA
  sets `--color-drop-target: var(--color-accent-bold)` (5.56:1) once, and every drop target follows.

### Deprecated palette names (Tailwind-only, removed in the next major)

`tokens.css` still carries nine legacy names — `--color-cream`, `--color-warm-gray`,
`--color-ink`, `--color-green`, `--color-mint`, `--color-forest`, `--color-peach`,
`--color-lavender`, `--color-lime` — but **only inside its `@theme inline { … }` block**, the same
Tailwind-v4 at-rule that hides `--font-sans` (see Typography above). Browsers drop that block, so
a plain-CSS host has never been able to read them, and no uxm atom or studio utility uses them.
They are `@deprecated` as of 4.37 and go away in the next major. Migrate any Tailwind utility
built on them (`bg-cream`, `text-ink`, …) to the token each one aliases:

| Deprecated | Use instead |
|---|---|
| `--color-cream` | `--color-surface` |
| `--color-warm-gray` | `--color-surface-alt` |
| `--color-ink` | `--color-text` |
| `--color-green` | `--color-accent` |
| `--color-mint` | `--color-accent-light` |
| `--color-forest` | `--color-accent-bold` |
| `--color-peach` | `--color-highlight-warm` |
| `--color-lavender` | `--color-highlight-cool` |
| `--color-lime` | `--color-accent-subtle` |

## Small labels that fail AA

`--color-text-subtle` is below the 4.5:1 text floor by design — it exists for separators,
idle strokes and disabled marks. A few atoms nonetheless default their *label* text to it,
and at 10–11px the large-text exemption (18pt, or 14pt bold) does not apply, so these are
real 1.4.3 failures in both themes:

| Element | Knob | Default |
|---|---|---|
| `Listbox` group header (10px) | `--uxm-listbox-group-header-color` | 3.66:1 light / 3.41:1 dark |
| `SectionHeader` title (11px) | `--uxm-section-header-title-color` | same |
| `SearchDropdown` option meta (10px) | `--uxm-search-dropdown-option-meta-color` | same |
| `ExplorerSection` / `ExplorerListItem` trailing | `--uxm-explorer-section-trailing-color`, `--uxm-explorer-list-item-trailing-color` | same |
| `TimelineEntry` trailing (11px) | `--uxm-timeline-entry-trailing-color` | same |
| `NumberStepper` unit suffix | `--uxm-number-stepper-unit-color` | same |
| `FileUpload` allowed types (11px) | `--uxm-file-upload-allowed-types-color` | same |
| `Calendar` outside-month day (13px, clickable) | `--uxm-calendar-outside-color` | same |

27 declarations default to `--color-text-subtle` — the set the snapshot in
`tests/subtle-text-reachable.test.ts` pins: 25 read it as a `color`, plus the
`LifecycleConnector` stroke's custom property and the idle `TimelineEntry` dot's
`background-color`. Most are **not** 1.4.3 failures:
WCAG exempts inactive controls, which covers the `:disabled` states (`Chip` ×4, `Breadcrumb`,
`ExplorerSection`, `Calendar`), and several are genuinely non-text — icons, drag handles, the
breadcrumb separator, the timeline dot.

Two things this list used to get wrong. **Outside-month days are not decoration**: they are
13px numerals in a cell that navigates on click (`calendar.tsx` → `handleDayClick`), so they
are readable, actionable text and belong with the failures. And **placeholders are text** —
WCAG grants them no exemption — which covers the listbox search placeholder and
`EditableCell`'s empty state.

The figures above are on `--color-card`, the most forgiving ground. The token is worse
elsewhere, and worst in dark:

| | on `--color-card` | on `--color-surface` | on `--color-surface-alt` |
|---|---|---|---|
| light `#8A857D` | 3.66:1 | 3.42:1 | 3.25:1 |
| dark `#6E6E6E` | 3.41:1 | 3.12:1 | **2.85:1** |

The last cell misses even the 3:1 non-text floor, so on a dark alt ground the token is below
its own stated purpose — worth knowing before reaching for it as a separator there either.

The defaults are unchanged — darkening them shifts every listbox and settings panel, which
is a major-release decision. **Every one is a knob**, so an app can clear AA today:

```css
:where(:root) {
  --uxm-listbox-group-header-color: var(--color-text-muted);  /* 5.37:1 light, 6.89:1 dark */
  --uxm-section-header-title-color: var(--color-text-strong);  /* 8.86:1 */
}
```

`tests/subtle-text-reachable.test.ts` keeps this true: it compiles every `src/ui` stylesheet
and fails if a declaration paints label text with the subtle token and exposes no `--uxm-*`
knob, so the "an app can fix it today" promise cannot quietly stop being true. It also
snapshots which declarations default to the token — a minus line is a default that moved,
which is the major-release decision this table is deferring.

`SectionHeader` wants `strong` rather than `muted`, for a reason beyond contrast: its
subtitle already defaults to muted (5.37:1) while the title sits on subtle (3.66:1), so the
title is currently **fainter than its own subtitle** in both themes. Moving the title to
muted would clear AA but make the two identical; `strong` clears AA and restores the order.
Both tokens are theme-aware, so one declaration covers light and dark.

## Elevation (`--shadow-*`)

Declared in `tokens.css` alongside the colours, not in `themeTokens`. Each has a dark-mode value
too — darker, denser shadows so elevation still reads on a dark surface.

| Variable | Light value |
|---|---|
| `--shadow-xs` | `0 1px 2px rgba(0,0,0,0.06)` |
| `--shadow-sm` | `0 1px 3px rgba(0,0,0,0.10)` |
| `--shadow-md` | `0 4px 12px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)` |
| `--shadow-lg` | `0 6px 20px rgba(0,0,0,0.10)` |
| `--shadow-xl` | `0 8px 24px rgba(0,0,0,0.12)` |
| `--shadow-2xl` | `0 24px 48px rgba(0,0,0,0.18)` |
| `--shadow-card` | `0 1px 2px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.04)` |
| `--shadow-modal` | `var(--shadow-2xl)` — follows `--shadow-2xl` in both themes |
| `--shadow-card-color` | `rgba(0,0,0,0.12)` (4.113.0) — the colour `Card`'s `shadow` composes its own box-shadow from; `0.30` in dark |
| `--shadow-ink` | `#000000` (4.137.0) — the ink `Menu`, `Listbox`, `Calendar`, `BulkActionBar` and `DataTable`'s scroll seam mix their default shadow colour from, each at its own strength (`color-mix(in srgb, var(--shadow-ink) 10%, transparent)` is the `rgba(0,0,0,0.10)` they always painted); same in dark |

Like the colours they are the global fallback layer: components read them through their own
knob (e.g. `--uxm-app-sidebar-drawer-shadow` → `--shadow-lg`), so override the component
variable for one atom and the `--shadow-*` one to change every atom at that elevation.

The tokens are listed in code as `shadowTokens` (4.133.0; `{ name, cssVar, light, dark }`,
from `@viax.io/uxm/tokens`), all but the `--shadow-modal` alias. Studio's Brand Settings edits
them under **Shadows**, as text per theme, saved into `brand.tokens` like the colours.

### A theme with no shadows (4.137.0)

Every elevation shadow an atom paints resolves through these tokens, so a theme goes flat
from the token layer alone — no per-component knob, and never a local override of a `.uxm-*`
`box-shadow`. Write `flatShadowTokens()` (from `@viax.io/uxm/tokens`) into both modes:

```ts
import { flatShadowTokens } from '@viax.io/uxm/tokens';

const flat = flatShadowTokens(); // every --shadow-* box-shadow 'none', every shadow colour 'transparent'
brand.tokens = { light: { ...brand.tokens?.light, ...flat }, dark: { ...brand.tokens?.dark, ...flat } };
```

In Studio it is one click: Brand Settings → Shadows → **Remove shadows, light and dark** (and
**Restore default shadows** to undo). Without the studio, the same declarations in the app's own
CSS work: `:root { --shadow-xs: none; …; --shadow-card-color: transparent; --shadow-ink: transparent; }`.

What goes flat: `SideFlexpane`, `Modal`, `Toast`, `ContentTooltip` (`shadow`), the
`Menu` / `Listbox` / `Calendar` / `BulkActionBar` panels, the `DateInput`, `TimeInput` and
`ColorInput` popovers, `Card` (`shadow`) and `TableCard` (`shadow`), the active pill of
`FilterTabs`, `Tabs`, `ViewSwitcher` and `ExplorerListItem`, `TypeOverviewCard` on hover,
`AppSidebar`'s edge toggle and drawer, `DataTable`'s scroll arrows and scroll seam (the shadow a
pinned column casts, or the edge fade of a table with none pinned — the arrows still show there
is more), and the `Slider`, `RangeSlider` and `ToggleSwitch` thumbs. What stays: focus and
selection rings (`0 0 0 Npx`) and inset bars (the DataTable active-row rail) — they are not
shadows. A saved per-component shadow knob still wins over the theme. `tests/flat-elevation.test.ts` keeps every new atom on this path.

## Layering (`--z-*`)

Stacking tiers for portaled and fixed-position layers, declared on `:where(:root)` in
`tokens/index.css`. Every value is the fallback the components already used, so the
scale documents what shipped rather than changing it.

| Tier | Value | Who reads it |
|---|---|---|
| `--z-panel` | `40` | **Nothing** — reserved for a consumer's own docked, non-modal surface. |
| `--z-drawer` | `40` | `AppSidebar`'s mobile drawer (backdrop one below). |
| `--z-dialog` | `60` | `Dialog`'s root. |
| `--z-toast` | `80` | `Toaster`. |
| `--z-popover` | `90` | **Nothing by default** — the opt-in for `Popover`, below. |

`--z-panel` and `--z-drawer` share `40` on purpose: a docked panel and the mobile
drawer are alternatives, never both on screen.

**`:where(:root)`, not `:root`.** `--z-dialog`, `--z-toast` and `--z-drawer` are
documented knobs that were previously undeclared, so your declaration was the only one
and always won. Zero specificity keeps it that way — `html { --z-toast: 100 }` or a
`:root` rule loading before `tokens.css` still beats the library. The one case it
cannot fix: an unlayered declaration beats a layered one whatever the specificity, so
if you set these inside `@layer base` (the usual Tailwind v4 shape) the library wins —
set them outside a layer.

### Putting a popover above a dialog

`Popover` stays on `var(--uxm-popover-z-index, 50)`, which is **below** `--z-dialog`
— so a `Select`, `Menu` or `EditableCell` picker opened inside a `Dialog` paints behind
the backdrop. Both portal to `<body>`, so only `z-index` separates them and no
descendant selector can reach the panel. (`DateInput` is *not* affected — its calendar
is in-flow at `z-index: 10`, inside the dialog's own stacking context.)

The default is left alone because raising it moves stacking for every consumer.
Opt in per app:

```css
:where(:root) {
  --uxm-popover-z-index: var(--z-popover);
}
```

`--z-popover` (90) is **above** `--z-toast` (80) deliberately: a popover is only on
screen while the user is driving it, and a toast arriving mid-interaction should not
cover the list they are reading.

To scope it to one panel instead, set the knob on a class and pass `panelClassName` —
exposed by `Listbox` and `Menu` only. `PhoneInput` and `CurrencyInput` hard-code that
internally but forward `style` to the panel, so use
`style={{ '--uxm-popover-z-index': 'var(--z-popover)' }}` there. `Select`,
`SearchDropdown`, `LanguageSwitcher`, `HoverTooltip`, `TimeInput`, `ColorInput` and the
`EditableCell` pickers expose no panel hook at all, so they follow the `:where(:root)`
form only — which covers `Select`, the most common case.

## Theme variants (`data-theme`)

`uxm/tokens.css` declares the light palette on `:root` and a full dark override set under
`[data-theme="dark"]`. Setting `data-theme` on the root element switches the palette — every
component re-tints via the `var(--uxm-*, var(--color-*))` fallback chain, no component code
involved:

| `data-theme` | Palette | Overrides |
|--------------|---------|-----------|
| *(unset)* / `"light"` | Default light | — (the `:root` values). |
| `"dark"` | Dark | Full override set incl. semantic colors and deeper shadows. |

**Dark and light panels** (4.113.0). The attribute works on any element, not only the root:
`data-theme="dark"` on a header or dock re-declares the dark tokens for that subtree, and
`data-theme="light"` re-declares the light ones (`:where([data-theme="light"])`, specificity 0).
The atoms inside follow; plain host text and the panel's own background don't, so paint them
yourself (`background: var(--color-surface); color: var(--color-text)`).

- **Brand tokens reach a panel only if they are written for it.** A panel's own declarations
  beat what it would inherit from `:root`, so a hand-written theme that sets light tokens on
  `:root` alone loses them inside a light panel on a dark page. Write them on
  `:root, [data-theme="light"]` (and dark ones on `[data-theme="dark"]`). Studio's generated
  CSS already does, including the light logo and icon when a dark variant exists.
- The aliases `--color-drop-target` and `--shadow-modal` are re-resolved on every
  `[data-theme]` element, so a custom value for them belongs on `:root, [data-theme]`.
- A knob saved as a literal colour (`#FFFFFF`) is the same in every panel; only token-valued
  knobs follow it. Studio flags such a value under the colour picker and offers the nearest
  token (4.115.0).
- **A colour with its own dark value** (4.135.0). Where no token fits, a colour knob can hold
  `light-dark(<light>, <dark>)`, e.g. `light-dark(#ffd7d9, #a2191f)`: the theme file keeps one
  value per knob and the browser picks the half. Studio's colour control has "Add a dark value",
  which shows a second (dark) row under the knob; either half may be None (`transparent`, e.g. a
  border only in dark). It works because `tokens.css` sets `color-scheme` from the theme: `dark`
  on `[data-theme="dark"]` and `light` on `[data-theme="light"]`, at specificity 0 so a host's
  own `color-scheme` wins. A page with no `data-theme` keeps the browser's scheme (`normal`, or
  its `<meta name="color-scheme">`). Inside a themed element, native controls, scrollbars and
  system colours follow the theme too (a dark page gets dark scrollbars and date pickers); a
  host that wants the system's instead sets `color-scheme` on `html` itself. `parseColor` /
  `resolveCssColor` resolve a `light-dark()` value to the half the scope's `color-scheme` picks
  (under `light dark`, by the system's preference). `light-dark()` needs Chrome 123, Safari 17.5
  or Firefox 120: an older browser treats the knob as unset, so it does not fall back to its
  token.

The host owns the attribute (the embedded studio defers to it); a typical toggle is a session-only
`useState` that writes `document.documentElement.dataset.theme`. The `themeTokens` array (and the
studio's Color editor / WCAG panel) documents the **light + dark** hex pairs.

> Two additional CSS-level variants — `data-theme="blue"` (steel-blue light palette around
> `#5F859C`) and `data-theme="claude"` (pastel-beige surfaces, brown text, orange accent
> `#D97757`) — exist only on the unmerged `feat/blue-claude-themes` branch. They override
> surfaces/text/border/accent/highlight only (semantic colors + shadows inherit light) and are
> **not in any published release** — do not target them from consumer code yet.

These CSS-level variants are a **different axis** from the env-published UXM Studio *brand
themes*: a consumer portal's `uxmStudio` config (fetched via `getUxmConfig`) can carry an
arbitrary, environment-defined set of named themes (`themes[]`), each bundling its own
`--color-*` token ramps for **both** light and dark. Selecting a brand theme swaps the token
values; `data-theme` still picks which mode's values paint. Which theme a portal boots with can
be assigned centrally via the config's `portals[portal.id].themeId` map (see the
`viax-uxm-theming` skill). See quick-recipes.md §16 for the read-only picker that consumes them.

## Programmatic access

```ts
import { themeTokens, findToken, resolveHex, isTokenValue } from 'uxm/tokens';
import type { ThemeToken } from 'uxm/tokens';

// All tokens, grouped
themeTokens.filter((t) => t.group === 'accent');

// Look up by the full var(...) reference (it matches `variable`, not `cssVar`)
findToken('var(--color-accent-bold)');
// → { name: 'Accent Bold', cssVar: '--color-accent-bold', hex: '#1E7150', darkHex: '#8AE6B4', group: 'accent', variable: 'var(--color-accent-bold)' }

// Test if a string is a token reference (var(--color-foo))
isTokenValue('var(--color-accent-bold)'); // true

// Resolve var(...) to hex
resolveHex('var(--color-accent-bold)'); // '#1E7150'
```

## WCAG / contrast helpers

For audit tooling, the package also exports contrast helpers from `@viax.io/uxm`:

```ts
import { contrastRatio, parseColor, suggestAccessibleToken, wcagLevel } from 'uxm';
import { themeTokens } from 'uxm/tokens';

// The maths takes RGB objects, not strings — parse first (null if unparseable).
const fg = parseColor('#1E7150')!;
const bg = parseColor('#FFFFFF')!;

const ratio = contrastRatio(fg, bg); // → 5.94
wcagLevel(ratio);                    // → 'AA'  (takes the ratio, not two colours)

// Nearest token (by colour distance to `fg`) that reaches the target ratio on `bg`.
const candidates = themeTokens.map((t) => ({ variable: t.variable, name: t.name, rgb: parseColor(t.hex)! }));
suggestAccessibleToken(parseColor('#3ECC87')!, bg, 4.5, candidates);
// → { variable: 'var(--color-accent-bold)', name: 'Accent Bold', rgb: … } — null if none passes
```

Use these when building MODO brand-settings UIs that need to warn designers about poor contrast
choices live.

## HEX ↔ HSL / palette maths

Also exported from `@viax.io/uxm` — colour-space converters plus a hue re-tint helper, for tooling
that derives a palette from a single brand colour (e.g. recomputing the accent ramp from one hue):

```ts
import { rgbToHsl, hslToRgb, hexToHsl, hslToHex, retintHue } from 'uxm';
import type { HSL } from 'uxm'; // { h: 0–360, s: 0–100, l: 0–100 }

hexToHsl('#3ECC87');            // → { h: 150.8, s: 58.2, l: 52.2 } (unrounded; null if unparseable)
hslToHex({ h: 152, s: 59, l: 52 }); // → '#3ccd89'
rgbToHsl({ r: 62, g: 204, b: 135 });
hslToRgb({ h: 152, s: 59, l: 52 });

// Re-tint a colour to a new hue, KEEPING its own saturation + lightness.
// This is how the studio rebuilds each accent shade from one brand hue:
const baseHue = hexToHsl('#1E7150')!.h;
retintHue('#90E9B8', baseHue);  // Accent Light, re-tinted to the bold hue → '#…'
```

`hexToHsl` / `retintHue` accept an optional `scope?: Element` (passed to `parseColor`) so
`var(--color-*)` strings resolve against a specific element's computed styles. `retintHue` falls
back to the input string if it can't be parsed. Use these when a brand-settings UI lets a designer
pick ONE accent and you want to derive the rest of the ramp — don't hand-roll HSL conversion.

## Rules

1. **Never inline literal hex** when a token covers the intent — break-glass only for one-off
   illustrative graphics that intentionally don't theme.
2. **Always prefer per-component CSS vars** (`--uxm-{component}-*`) over directly using
   `--color-*` in component overrides; the var has a token fallback, so MODO theming still wins.
3. **Don't introduce new `--color-*` declarations** in app code. Add them to `themeTokens` via
   a PR to `@viax.io/uxm`. Local declarations bypass the MODO theming layer.
4. **Pair semantic tokens correctly**: always use the matching `Bg` / `Text` / `Border` triplet
   for a given status (don't mix `Success Bg` with `Danger Text`, etc.).
5. **`@viax.io/uxm` ships no spacing-scale token** — there is no `--spacing` (or similar) CSS custom
   property anywhere in the library or its tokens.css. Never write `gap`/`padding`/`margin` as
   `calc(var(--spacing) * N)` — it silently resolves to nothing, `calc()` goes invalid, and the
   whole declaration drops to `0`/initial (rows and elements collapse together with no visible
   error). Use literal px values for spacing in app code instead.
