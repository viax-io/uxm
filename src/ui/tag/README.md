# Tag

A read-only status pill — six semantic palettes (`accent` / `success` / `warning` / `danger` / `info` / `neutral`) crossed with two size presets (`small` / `medium`), optionally prefixed by a leading icon. For labels with no status meaning (a plan, a region, a channel), `color` paints one of five categorical colours over the type.

`Tag` renders an `<span className="uxm-tag uxm-tag--{type} [uxm-tag--color-{color}] uxm-tag--{size}">` containing an optional icon span and a label span. Colour scheme is type-driven (background + border + text triplet per semantic group). Sizing is preset-driven: each size has its own padding / font / gap / icon-size knobs, and the modifier selector uses a double-class (`.uxm-tag.uxm-tag--small`) to keep specificity above any single-class `.uxm-tag` override. There is no interactive surface — `Tag` is purely presentational.

## Usage

```tsx
import { Tag } from '@viax.io/uxm';
import { Icon } from '@viax.io/uxm';

function Example() {
  return (
    <>
      <Tag type="success">Live</Tag>
      <Tag type="warning" size="small" iconLeft={<Icon glyph="alert-triangle" />}>
        Pending review
      </Tag>
      <Tag type="info">12 updates</Tag>
      <Tag color="purple">Enterprise</Tag>
    </>
  );
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | `ReactNode` | – | **Required.** Label content. |
| `type` | `'accent' \| 'success' \| 'warning' \| 'danger' \| 'info' \| 'neutral'` | `'neutral'` | Semantic palette. Each value flips the background/border/text trio. |
| `color` | `'purple' \| 'magenta' \| 'teal' \| 'cyan' \| 'orange'` | – | Categorical colour with no status meaning. Paints over `type`'s background, border and text; unset, `type` paints. Since 4.132.0 this replaces the native `color` attribute, which took any string: a `string` variable no longer type-checks, so narrow it to `TagColor`. |
| `size` | `'small' \| 'medium'` | `'medium'` | Preset density. `medium` is the standalone tag; `small` is the tighter preset for dense contexts (e.g. status pills inside a data-table row). |
| `iconLeft` | `ReactNode` | – | Optional leading icon. Rendered inside an `aria-hidden` span. |
| `className` | `string` | – | Merged with the root class via `cn`. |
| `style` | `CSSProperties` | – | Inline style on the rendered tag. Used by editor previews to project draft `--uxm-tag-*` overrides. |

The `TagType`, `TagColor` and `TagSize` unions are exported for consumer-side helpers.

## CSS variables

### Shared

| Variable | Fallback token | Default | Affects |
|----------|----------------|---------|---------|
| `--uxm-tag-border-radius` | – | `999px` | Pill radius (both sizes). |
| `--uxm-tag-font-weight` | `--font-weight-medium` | `500` | Label font weight (both sizes). |
| `--uxm-tag-text-transform` | – | `inherited` | Label case: `none` \| `uppercase` \| `capitalize` \| `lowercase`. Unset, it inherits, as before. Studio's default is `inherit`; `none` forces sentence case over an ancestor's. |
| `--uxm-tag-letter-spacing` | – | `inherited` | Label tracking (Studio saves `em`). Unset, it inherits, as before. |

### Per type

| Variable | Fallback token | Default | Affects |
|----------|----------------|---------|---------|
| `--uxm-tag-accent-bg` | `--color-accent-subtle` | – | `accent` background. |
| `--uxm-tag-accent-border` | `--color-accent-subtle` | – | `accent` border. |
| `--uxm-tag-accent-text` | `--color-accent-bold` | – | `accent` text. |
| `--uxm-tag-success-bg` | `--color-success-bg` | – | `success` background. |
| `--uxm-tag-success-border` | `--color-success-border` | – | `success` border. |
| `--uxm-tag-success-text` | `--color-success-text` | – | `success` text. |
| `--uxm-tag-warning-bg` | `--color-warning-bg` | – | `warning` background. |
| `--uxm-tag-warning-border` | `--color-warning-border` | – | `warning` border. |
| `--uxm-tag-warning-text` | `--color-warning-text` | – | `warning` text. |
| `--uxm-tag-danger-bg` | `--color-danger-bg` | – | `danger` background. |
| `--uxm-tag-danger-border` | `--color-danger-border` | – | `danger` border. |
| `--uxm-tag-danger-text` | `--color-danger-text` | – | `danger` text. |
| `--uxm-tag-info-bg` | `--color-info-bg` | – | `info` background. |
| `--uxm-tag-info-border` | `--color-info-border` | – | `info` border. |
| `--uxm-tag-info-text` | `--color-info-text` | – | `info` text. |
| `--uxm-tag-neutral-bg` | `--color-surface-alt` | – | `neutral` background. |
| `--uxm-tag-neutral-border` | `--color-border` | – | `neutral` border. |
| `--uxm-tag-neutral-text` | `--color-text-muted` | – | `neutral` text. |

### Per colour

Set only while `color` is; they win over the type's variables.

| Variable | Fallback token | Default | Affects |
|----------|----------------|---------|---------|
| `--uxm-tag-purple-bg` | `--color-purple-bg` | – | `color="purple"` background. |
| `--uxm-tag-purple-border` | `--color-purple-border` | – | `color="purple"` border. |
| `--uxm-tag-purple-text` | `--color-purple-text` | – | `color="purple"` text. |
| `--uxm-tag-magenta-bg` | `--color-magenta-bg` | – | `color="magenta"` background. |
| `--uxm-tag-magenta-border` | `--color-magenta-border` | – | `color="magenta"` border. |
| `--uxm-tag-magenta-text` | `--color-magenta-text` | – | `color="magenta"` text. |
| `--uxm-tag-teal-bg` | `--color-teal-bg` | – | `color="teal"` background. |
| `--uxm-tag-teal-border` | `--color-teal-border` | – | `color="teal"` border. |
| `--uxm-tag-teal-text` | `--color-teal-text` | – | `color="teal"` text. |
| `--uxm-tag-cyan-bg` | `--color-cyan-bg` | – | `color="cyan"` background. |
| `--uxm-tag-cyan-border` | `--color-cyan-border` | – | `color="cyan"` border. |
| `--uxm-tag-cyan-text` | `--color-cyan-text` | – | `color="cyan"` text. |
| `--uxm-tag-orange-bg` | `--color-orange-bg` | – | `color="orange"` background. |
| `--uxm-tag-orange-border` | `--color-orange-border` | – | `color="orange"` border. |
| `--uxm-tag-orange-text` | `--color-orange-text` | – | `color="orange"` text. |

### Per size

| Variable | Default | Affects |
|----------|---------|---------|
| `--uxm-tag-small-font-size` | `11px` | `small` font size. |
| `--uxm-tag-small-padding-x` | `8px` | `small` inline padding. |
| `--uxm-tag-small-padding-y` | `2px` | `small` block padding. |
| `--uxm-tag-small-gap` | `6px` | `small` icon/label gap. |
| `--uxm-tag-small-icon-size` | `12px` | `small` icon dimensions. |
| `--uxm-tag-medium-font-size` | `13px` | `medium` font size. |
| `--uxm-tag-medium-padding-x` | `12px` | `medium` inline padding. |
| `--uxm-tag-medium-padding-y` | `4px` | `medium` block padding. |
| `--uxm-tag-medium-gap` | `8px` | `medium` icon/label gap. |
| `--uxm-tag-medium-icon-size` | `16px` | `medium` icon dimensions. |

## Design tokens (MODO-configurable)

| Token | Group / name | Used for |
|-------|--------------|----------|
| `--color-accent-subtle` | Accent / Accent Subtle | `accent` background + border. |
| `--color-accent-bold` | Accent / Accent Bold | `accent` text. |
| `--color-success-bg` | Semantic / Success Bg | `success` background. |
| `--color-success-border` | Semantic / Success Border | `success` border. |
| `--color-success-text` | Semantic / Success Text | `success` text. |
| `--color-warning-bg` | Semantic / Warning Bg | `warning` background. |
| `--color-warning-border` | Semantic / Warning Border | `warning` border. |
| `--color-warning-text` | Semantic / Warning Text | `warning` text. |
| `--color-danger-bg` | Semantic / Danger Bg | `danger` background. |
| `--color-danger-border` | Semantic / Danger Border | `danger` border. |
| `--color-danger-text` | Semantic / Danger Text | `danger` text. |
| `--color-info-bg` | Semantic / Info Bg | `info` background. |
| `--color-info-border` | Semantic / Info Border | `info` border. |
| `--color-info-text` | Semantic / Info Text | `info` text. |
| `--color-surface-alt` | Surfaces / Surface Alt | `neutral` background. |
| `--color-border` | Borders / Border | `neutral` border. |
| `--color-text-muted` | Text / Text Muted | `neutral` text. |
| `--color-purple-bg` | Categorical / Purple Bg | `color="purple"` background. |
| `--color-purple-border` | Categorical / Purple Border | `color="purple"` border. |
| `--color-purple-text` | Categorical / Purple Text | `color="purple"` text. |
| `--color-magenta-bg` | Categorical / Magenta Bg | `color="magenta"` background. |
| `--color-magenta-border` | Categorical / Magenta Border | `color="magenta"` border. |
| `--color-magenta-text` | Categorical / Magenta Text | `color="magenta"` text. |
| `--color-teal-bg` | Categorical / Teal Bg | `color="teal"` background. |
| `--color-teal-border` | Categorical / Teal Border | `color="teal"` border. |
| `--color-teal-text` | Categorical / Teal Text | `color="teal"` text. |
| `--color-cyan-bg` | Categorical / Cyan Bg | `color="cyan"` background. |
| `--color-cyan-border` | Categorical / Cyan Border | `color="cyan"` border. |
| `--color-cyan-text` | Categorical / Cyan Text | `color="cyan"` text. |
| `--color-orange-bg` | Categorical / Orange Bg | `color="orange"` background. |
| `--color-orange-border` | Categorical / Orange Border | `color="orange"` border. |
| `--color-orange-text` | Categorical / Orange Text | `color="orange"` text. |

## States & variants

| State / variant | Trigger | Visual |
|-----------------|---------|--------|
| Type: `accent` | `type="accent"` | Subtle green background, accent-bold text. |
| Type: `success` | `type="success"` | Green semantic trio. |
| Type: `warning` | `type="warning"` | Amber semantic trio. |
| Type: `danger` | `type="danger"` | Red semantic trio. |
| Type: `info` | `type="info"` | Blue semantic trio. |
| Type: `neutral` | `type="neutral"` (default) | Muted surface + border. |
| Colour: `purple` … `orange` | `color="purple"` etc. | That colour's trio over any `type`. |
| Size: `small` | `size="small"` | Compact padding, 11px font, 12px icon. |
| Size: `medium` | `size="medium"` (default) | Standard padding, 13px font, 16px icon. |

## Accessibility

- Renders an `<span>` — `Tag` is non-interactive. Consumers needing a removable/clickable chip should compose `Tag` inside a `<button>` and supply their own affordance.
- `iconLeft` is wrapped in `aria-hidden="true"`; pair the icon with text so meaning isn't lost to assistive tech.
- Semantic types rely on colour — pair the `type` palette with text that names the state (e.g. `"Danger"`, `"Pending"`) so colour-blind users still get the signal. The categorical `color`s carry no meaning of their own: the label is the information.
- `user-select: none` is applied to the tag body so accidental selection doesn't disrupt copy/paste in dense rows. Consumers needing selectable label text should override this.
