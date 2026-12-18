# Tooltip

Two complementary tooltip surfaces — `Tooltip` for short, dark-bubble hints with a directional arrow, and `ContentTooltip` for larger, card-like popovers carrying rich content.

Both components are **render-only**: they paint a `role="tooltip"` surface and nothing else. Positioning, anchoring to a trigger, open/close timing, focus management, and dismiss semantics are the consumer's responsibility (typically a Floating UI / Popper integration at the call site). This keeps the primitives composable across portal strategies and animation libraries.

## Usage

```tsx
import { Tooltip, ContentTooltip } from '@viax.io/uxm';

// Short hint with arrow
<Tooltip placement="top">Save changes</Tooltip>

// Rich card with body content
<ContentTooltip shadow>
  <strong>Pro tip</strong>
  <p>Press ⌘S anywhere in the editor to save.</p>
</ContentTooltip>
```

## Props

### `TooltipProps`

Extends `HTMLAttributes<HTMLDivElement>` — all native div attributes are forwarded to the root surface (including `style` for positioning).

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | `ReactNode` | – | **Required.** Body content. Rendered inside `.uxm-tooltip__body`. |
| `placement` | `'top' \| 'bottom' \| 'left' \| 'right'` | `'top'` | Which side the arrow sits on, via the `uxm-tooltip--{placement}` modifier. Does NOT position the surface itself. |
| `showArrow` | `boolean` | `true` | Render the directional arrow. |
| `className` | `string` | – | Merged with the root class via `cn`. |
| _(any native div attribute)_ | – | – | Spread onto the root `<div role="tooltip">`. |

The `TooltipPlacement` union is exported.

### `ContentTooltipProps`

Extends `HTMLAttributes<HTMLDivElement>` — all native div attributes are forwarded.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | `ReactNode` | – | **Required.** Body content. Free-form. |
| `shadow` | `boolean` | – | Adds `uxm-content-tooltip--shadow` modifier → `--shadow-md` drop shadow. |
| `className` | `string` | – | Merged with the root class via `cn`. |
| _(any native div attribute)_ | – | – | Spread onto the root `<div role="tooltip">`. |

## Design tokens (MODO-configurable)

`Tooltip` reads `--uxm-tooltip-background-color`, `--uxm-tooltip-color`, `--uxm-tooltip-font-size`, `--uxm-tooltip-padding-x`, `--uxm-tooltip-padding-y` and `--uxm-tooltip-border-radius`, each falling back to the global token below. `--uxm-tooltip-max-width` (unset by default) lets a long value wrap: unset, the body stays on one line as wide as its text; set it, and text longer than that width wraps at it, breaking a long word if it has to. `ContentTooltip` has its own `--uxm-content-tooltip-*` set. Note `--uxm-tooltip-border-radius` is not purely cosmetic: the arrow keeps itself clear of the corner it rounds. The arrow takes `--uxm-tooltip-background-color` too, so it always matches the body.

| Token | Group / name | Used for |
|-------|--------------|----------|
| `--color-text` | Text / Text | `Tooltip` body + arrow background (dark surface). |
| `--color-text-inverse` | Text / Text Inverse | `Tooltip` text colour. |
| `--color-card` | Surfaces / Card | `ContentTooltip` background. |
| `--color-border` | Borders / Border | `ContentTooltip` border. |

## States & variants

| State / variant | Trigger | Visual |
|-----------------|---------|--------|
| `Tooltip` placement: `top` | `placement="top"` (default) | Arrow drawn at bottom-centre, rotated 45°. |
| `Tooltip` placement: `bottom` | `placement="bottom"` | Arrow drawn at top-centre. |
| `Tooltip` placement: `left` | `placement="left"` | Arrow drawn at right-centre. |
| `Tooltip` placement: `right` | `placement="right"` | Arrow drawn at left-centre. |
| `Tooltip` no arrow | `showArrow={false}` | Arrow `<span>` omitted; just the body bubble. |
| `Tooltip` arrow tracking | the **direct child** of a `Popover` panel (what `HoverTooltip` renders) | A `top` / `bottom` arrow slides along the bubble to sit over the anchor's centre. Kept clear of the rounded corners, and collapsing back to the centre when the bubble is too narrow to offset within. Anywhere else — standalone, or nested deeper inside some other panel — it stays at 50%, unchanged. |
| `Tooltip` body | – | Dark `--color-text` background, `--color-text-inverse` text, 12px, one line as wide as its text. |
| `Tooltip` wrapped | `--uxm-tooltip-max-width` set | Text longer than the width wraps at it. |
| `ContentTooltip` default | – | Card-coloured background, 1px border, 8px radius, 12px padding, 320px max width. |
| `ContentTooltip` shadow | `shadow={true}` | Adds `--shadow-md` drop shadow. |

## Accessibility

- Both components carry `role="tooltip"` on the surface — assistive tech recognises them as tooltip content.
- The arrow span is `aria-hidden="true"` and decorative.
- **If you position a `Tooltip` yourself**, a `top` / `bottom` arrow sits at 50% of the bubble — correct only when the bubble is exactly as wide as the thing it points at. Rendering it through `HoverTooltip` (or as the direct child of a `Popover`) is what makes the arrow track the anchor instead; there is no supported way to drive the offset by hand.
- **The components do not implement WAI-ARIA tooltip behaviour end-to-end.** Consumers must:
  - link the trigger to the tooltip via `aria-describedby` (matching the tooltip's `id`),
  - manage show/hide on `mouseenter` / `mouseleave` and `focusin` / `focusout` of the trigger,
  - dismiss on `Escape`,
  - keep the trigger focusable and avoid trapping focus inside the tooltip.
- `Tooltip`'s `nowrap` body is appropriate only for short strings; long strings will overflow horizontally. Use `ContentTooltip` for multi-line or rich content.
- Because `Tooltip` relies on a dark surface for contrast against the body, ensure `--color-text` and `--color-text-inverse` retain WCAG AA contrast in any custom theme.
