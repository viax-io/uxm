# Card

A surface primitive — a `<div>` with a card background, border, padding, and optional drop shadow — that can also arrange its own content via an opt-in layout.

`Card` exists so consumers stop hand-rolling `bg-white border rounded p-6` div soup; all visual axes (background, border, radius, padding) read from `--uxm-card-*` CSS variables which fall back to MODO design tokens. The `shadow` boolean toggles a `uxm-card--shadow` modifier whose `box-shadow` is composed from the tunable `--uxm-card-shadow-*` vars (it no longer paints the `--shadow-card` token — see the note under CSS variables).

The card's children are arbitrary — a heading, detail rows, a chart, buttons, anything. When `gap` is set, the card becomes a vertical column and spaces its direct children by that amount; the card doesn't care what they are.

`Card` is deliberately unopinionated about how the **content** is arranged. It does not have a `layout`/`stack`/`cluster` mode, because a mode on the card would also move a header stacked above the content. Instead, compose the content layout as a child — a `Stack`, `Cluster`, or `ResponsiveGrid` — so it scopes to the content and the header stays put. This also means `stack` and `cluster` are just independent choices a page author makes per usage, never a saved per-instance variant.

## Usage

Two independent gaps come from composition, not from two card props: the card's own `gap` spaces the header from the content group, and a nested `Stack`/`Cluster` gap spaces the rows.

```tsx
import { Card, FormField, Stack } from '@viax.io/uxm';

function Example() {
  return (
    <Card gap={20} padding={24} shadow>
      {/* optional header — just composed content */}
      <header>…</header>

      {/* content layout is composed; swap Stack → Cluster for a horizontal
          content row without touching the header. Want hairlines between
          rows? Compose the Divider atom between them — also not a Card
          concern. */}
      <Stack gap={12}>
        <FormField label="Name" labelPosition="side" labelTint="muted">…</FormField>
        <FormField label="Status" labelPosition="side" labelTint="muted">…</FormField>
      </Stack>
    </Card>
  );
}
```

## Props

`CardProps` extends `HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `shadow` | `boolean` | `false` | Adds `uxm-card--shadow`. The shadow itself is built from the `--uxm-card-shadow-*` vars (colour / blur / vertical offset) — tune it rather than accepting a fixed elevation. |
| `padding` | `number \| string` | – (CSS `24px`) | Inner padding. Number → px, string passthrough. Any value — no fixed scale. Sets `--uxm-card-padding` as an inline style, which beats any stylesheet rule — including a saved theme override for this instance. Omit the prop (it stays unset) to inherit the theme. |
| `gap` | `number \| string \| boolean` | – | Vertical gap between the card's direct children. When set, adds the `uxm-card--gap` modifier (flex column). A number/string sets `--uxm-card-gap` per instance as an inline style, which likewise overrides a saved theme for this instance; `true` opts into the column while leaving the var unset, so the themed default (workbench-editable) applies instead. Number → px. |
| `interactive` | `boolean` | `false` | Adds `uxm-card--interactive`: the hover look and a focus ring. With `onClick` too, the card becomes one button and takes a pointer cursor. See [Interactive cards](#interactive-cards). |
| `className` | `string` | – | Merged with `uxm-card` via `cn`. |
| `children` | `ReactNode` | – | Card content — arbitrary. |
| _(any native div attribute)_ | – | – | Spread onto the root `<div className="uxm-card">`. |

## CSS variables

| Variable | Fallback token | Default | Affects |
|----------|----------------|---------|---------|
| `--uxm-card-bg` | `--color-card` | – | Card background colour. |
| `--uxm-card-background` | `--uxm-card-bg` | – | Any `background` value — a gradient, or an image with its position, size and repeat — painted instead of the colour knob. Unset by default. A gradient or an opaque image covers the colour; for a transparent pattern put the colour in the value's last layer (`url(/grid.svg) 0 0 / 30px 30px, var(--color-card)`). A Studio save keeps only `https://` and root-relative (`/…`) `url()`s; any other url (`data:`, `./…`) drops the whole value, and the colour knob paints. So does `image-set()` / `image()`, a backslash, a `/*` comment, or an unclosed bracket or quote (`linear-gradient(135deg, red`), which would otherwise swallow the rest of the stylesheet. |
| `--uxm-card-border-color` | `--color-border` | – | Card border colour (all four sides). |
| `--uxm-card-border-width` | – | `1px` | Border width on every side. `0` draws a borderless tile (its edge a fill change or the shadow), `2px` a heavier frame. The top and bottom widths below win over it. |
| `--uxm-card-border-top-width` | `--uxm-card-border-width` | `1px` | Top edge width — e.g. a 4px accent along the top. With a top edge thicker than the sides, keep the radius small: a large radius tapers the corner where the widths meet. |
| `--uxm-card-border-top-color` | `--uxm-card-border-color` | – | Top edge colour; unset, it follows the border colour. |
| `--uxm-card-border-bottom-width` | `--uxm-card-border-width` | `1px` | Bottom edge width. In Studio an edge left at 1px follows Border Width, since Studio never saves a knob's default; for a 1px edge beside thicker sides, set the variable in CSS. |
| `--uxm-card-border-bottom-color` | `--uxm-card-border-color` | – | Bottom edge colour; unset, it follows the border colour. |
| `--uxm-card-radius` | – | `4px` | Card border-radius. |
| `--uxm-card-padding` | – | `24px` | Card inner padding. |
| `--uxm-card-gap` | – | `16px` | Column gap between direct children (only applies with the `uxm-card--gap` modifier / `gap` prop). |
| `--uxm-card-shadow-color` | – | theme-aware | Shadow colour (when `shadow` is on). Default `rgba(0,0,0,0.12)` light / `rgba(0,0,0,0.3)` dark; an explicit value wins in both themes. |
| `--uxm-card-shadow-blur` | – | `20px` | Shadow blur radius. |
| `--uxm-card-shadow-offset-y` | – | `6px` | Shadow vertical offset. |
| `--uxm-card-shadow` | – | – | A whole `box-shadow` for `shadow` (layers, X offset, spread, `inset`). Wins over the three parts above when set. |
| `--uxm-card-base-shadow` | – | `none` | A `box-shadow` on **every** card, `shadow` or not: a resting elevation for a theme whose cards are never flat. `shadow`'s own shadow replaces it. |
| `--uxm-card-hover-background-color` | `--uxm-card-background` → `--uxm-card-bg` | – | An interactive card's fill on hover. Unset, the resting fill (a gradient included) stays. |
| `--uxm-card-hover-border-color` | `--color-text-muted` | – | An interactive card's border on hover, on all four sides (top and bottom edge colours included). |
| `--uxm-card-hover-shadow` | the resting shadow | – | A whole `box-shadow` on hover. Unset, the card keeps its resting shadow (`shadow`'s, or the base shadow). Set at low specificity, like the base shadow, so a consumer's own `box-shadow` still wins. |
| `--uxm-card-focus-ring-color` | `--color-accent` | – | An interactive card's 2px focus ring, offset 2px. |

Where three parts aren't enough (two layers, a sideways offset, a spread), set `--uxm-card-shadow` to the whole value. Studio offers both as **Box Shadow** (Raised) and **Base Shadow** (Resting) under the card's **Elevation** variant. Like every custom property they inherit, so a value set on one card's `style` also reaches the cards nested inside it; set them on a theme selector, or on the inner cards too, when that isn't wanted.

The `shadow` modifier composes its `box-shadow` from the three `--uxm-card-shadow-*` vars, so elevation is tunable (colour / blur / offset) instead of a fixed token. The default colour is theme-aware: the internal `--uxm-card-shadow-default` reads the `--shadow-card-color` token (`rgba(0,0,0,.12)` light, `.30` dark), so a card inside a `data-theme` panel takes that panel's shadow.

> **The shadow got stronger.** `shadow` previously painted the `--shadow-card` token — a very subtle two-layer shadow (`0 1px 2px rgba(0,0,0,.04), 0 4px 12px rgba(0,0,0,.04)` in light). It now uses the 6/20 geometry `Calendar` uses for floating surfaces (the `--shadow-lg` step) at roughly 3× the alpha, so **existing `<Card shadow>` instances read more lifted than before**. To get close to the old, flatter look, set the vars per instance or in your theme: `--uxm-card-shadow-offset-y: 4px; --uxm-card-shadow-blur: 12px; --uxm-card-shadow-color: rgba(0,0,0,0.04)`. That reproduces the token's dominant layer only — the composition is single-layer by design, so the token's tight `0 1px 2px` contact shadow can't be expressed through these vars. If you need it exactly, paint `box-shadow: var(--shadow-card)` yourself via `className`/`style` and leave `shadow` off.
>
> `--shadow-card` is still exported in the token layer as a public elevation alias — Card just no longer reads it, and it can't be the default here: this composition needs a *colour*, and the token is a whole `box-shadow`. Note also that an explicit `--uxm-card-shadow-color` wins in **both** themes, so a colour tuned for light will also apply on dark.

## Design tokens (MODO-configurable)

| Token | Group / name | Used for |
|-------|--------------|----------|
| `--color-card` | Surfaces / Card | Card background (via `--uxm-card-bg` fallback). |
| `--color-border` | Borders / Border | Card border (via `--uxm-card-border-color` fallback). |

The token group / name pairs map 1-to-1 to entries in `themeTokens` (`src/tokens/index.ts`) — that array is the canonical source for MODO's editor UI.

## States & variants

| State / variant | Trigger | Visual |
|-----------------|---------|--------|
| Default | – | `--color-card` bg, `--color-border` outline, no shadow. |
| Shadow | `shadow` prop | Adds a drop shadow composed from `--uxm-card-shadow-*` (colour / blur / offset). |
| Hover | `:hover` on an interactive card, or the `uxm-card--state-hover` class | `--uxm-card-hover-*` fill, border and shadow. |
| Focus | `:focus-visible` on an interactive card, or the `uxm-card--state-focus` class | A 2px `--uxm-card-focus-ring-color` ring, offset 2px. |

A static card (no `interactive`, no `onClick`) has no hover or focus look.

## Interactive cards

`interactive` is opt-in: a card with `onClick` and no `interactive` renders exactly as it always
did, so a clickable card wired by hand keeps working.

Pass `interactive` and `onClick` for a card the user opens as a whole — a tile in a Cards ⇄ Table
listing. The card becomes one button: `role="button"`, a Tab stop, Enter clicks it on key down and
Space on key up (Space's key down only stops the page scrolling), and a held key doesn't repeat.
The key clicks the element, so `onClick` gets a click event either way. Like a native button,
Space clicks only when its press began on the card: a key up that arrives on its own (focus
returned from a dialog that closed on key down) does nothing. Anything you pass yourself wins: a
`role`, a `tabIndex`, and an `onKeyDown` / `onKeyUp` that runs first, where `preventDefault()`
skips the card's own handling. Moving a hand-wired card over, drop its own Enter / Space handler
(or keep it and call `preventDefault()`): one that handles the key without it opens the card
twice.

```tsx
<Card interactive onClick={() => open(order.id)}>…</Card>
```

`aria-disabled="true"` turns such a card off, as `disabled` does a button: neither a key nor a
pointer calls `onClick`, the cursor shows `not-allowed`, and the card stays a Tab stop so a screen
reader user still finds it and hears that it is unavailable.

Don't put a control (a ⋮ menu, a link, a checkbox) inside a card that is a button: a button's
content is presentational, so assistive tech doesn't expose the inner control, and axe reports
`nested-interactive`. A card with controls of its own takes the next form.

Pass `interactive` alone for a card whose click target is a link inside it: the card takes the
hover look, the link keeps its own semantics and focus ring, and the card's other controls stay
reachable.

```tsx
<Card interactive>
  <a href={`/orders/${order.id}`}>{order.name}</a>
</Card>
```

The hover fill and border are written at the specificity of `.uxm-card--interactive:hover`, so on
an interactive card they win over a single-class rule of your own (a selected card's border, say),
and the border covers all four sides, top and bottom edge colours included. Change the hover look
through the `--uxm-card-hover-*` variables.

### Forcing a state

`uxm-card--state-hover` and `uxm-card--state-focus` sit in the same rules as `:hover` and
`:focus-visible`, at the same specificity, so they paint exactly what a pointer or keyboard would
on a still sample — a theme review, a design-system import comparing frames, Studio's tile. They
only apply to an interactive card.

```tsx
<Card interactive className="uxm-card--state-hover">…</Card>
```

## Accessibility

- Renders a plain `<div>` with no implicit role. With `interactive` and `onClick` it is a `role="button"` Tab stop activated by Enter or Space; a button's content is its accessible name, so keep a clickable card's text short or pass `aria-label`. Don't nest controls inside that button (axe `nested-interactive`): a card holding controls of its own is `interactive` with a link inside. `aria-disabled="true"` disables a clickable card and keeps it focusable.
- Card text colour is inherited from the parent; ensure sufficient contrast against `--color-card` (`#FFFFFF` light / `#1B1A18` dark) for content that overrides text colour locally.
- The `shadow` modifier is decorative only — do not rely on it to convey hierarchy without an accompanying semantic structure.
