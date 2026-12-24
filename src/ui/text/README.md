# Text

A run of text with a meaning (`tone`) and a step of the type scale (`size`): the secondary line under a name, a note, an inline status.

Both props are optional and inherit when unset, so `<Text tone="muted">` recolours and changes nothing else. Without this atom an app reaches for a bare `<small>`, whose one size and colour a theme can't tell apart from any other.

## Usage

```tsx
import { Text } from '@viax.io/uxm';

<Text tone="muted" size="sm">Configured price, each</Text>
<Text as="p" tone="danger">We couldn't read the options</Text>

// Two lines, then an ellipsis; the rest is in a tooltip
<Text as="p" tone="muted" lines={2}>{product.description}</Text>
```

`lines` also fits a row you draw yourself, such as a `Listbox` option:

```tsx
<Listbox
  renderItem={(p) => (
    <Stack gap={2}>
      <Text>{p.name}</Text>
      <Text tone="muted" size="xs" lines={2}>{p.description}</Text>
    </Stack>
  )}
  …
/>
```

For a page or section title use `PageHeader` or `SectionHeader`; for a long description that opens in place, `ExpandableText`; for a status that should stand out as a pill, `Tag`.

## Props

Extends `HTMLAttributes<HTMLElement>`: any standard attribute (id, style, title, data-*, aria-*) is forwarded to the element.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `tone` | `'default' \| 'muted' \| 'subtle' \| 'accent' \| 'success' \| 'warning' \| 'danger'` | – | What the text means, as a colour. Unset, it takes the colour around it; `default` sets `--color-text` whatever is around. |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | – | 12 / 13 / 14 / 16px. Unset, it takes the size around it. |
| `as` | `'span' \| 'p' \| 'small' \| 'div'` | `'span'` | The element. `p` loses the browser's margin and `small` its smaller size, so `as` picks an element, not a look. |
| `lines` | `number` | – | Hold the text to this many lines, then an ellipsis, with the whole text in a tooltip that opens only when something is cut. The text becomes a block, so it needs a width to wrap in. |
| `children` | `ReactNode` | – | The text. |
| `className` | `string` | – | Merged with the root class via `cn`. |
| _(any native attribute)_ | – | – | Spread onto the element. |

## CSS variables

| Variable | Fallback token | Default | Affects |
|----------|----------------|---------|---------|
| `--uxm-text-default-color` | `--color-text` | – | `tone="default"`. |
| `--uxm-text-muted-color` | `--color-text-muted` | – | `tone="muted"`. |
| `--uxm-text-subtle-color` | `--color-text-subtle` | – | `tone="subtle"`. |
| `--uxm-text-accent-color` | `--color-accent-bold` | – | `tone="accent"`. |
| `--uxm-text-success-color` | `--color-success-text` | – | `tone="success"`. |
| `--uxm-text-warning-color` | `--color-warning-text` | – | `tone="warning"`. |
| `--uxm-text-danger-color` | `--color-danger-text` | – | `tone="danger"`. |
| `--uxm-text-xs-size` | – | `12px` | `size="xs"` (× `--type-scale`, like every size here). |
| `--uxm-text-sm-size` | – | `13px` | `size="sm"`. |
| `--uxm-text-md-size` | – | `14px` | `size="md"`. |
| `--uxm-text-lg-size` | – | `16px` | `size="lg"`. |

## Design tokens (MODO-configurable)

| Token | Group / name | Used for |
|-------|--------------|----------|
| `--color-text`, `--color-text-muted`, `--color-text-subtle` | Text | The neutral tones. |
| `--color-accent-bold` | Accent / Accent Bold | The accent tone. |
| `--color-success-text`, `--color-warning-text`, `--color-danger-text` | Status | The status tones. |
| `--type-scale` | Typography | Global size multiplier. |

## Accessibility

- **`subtle` is for text nobody has to read.** Its colour is about 3:1 on the page (a little under on `--color-surface-alt` in dark), where text needs 4.5:1, so keep it to decoration and placeholders of absence ("–"). Use `muted` for a real secondary line.
- **A tone is a colour, and a colour alone says nothing to some readers.** Let the words carry the status ("Payment failed", not "Payment" in red).
- `Text` adds no role. An error that appears while the page is open needs `role="alert"` (or a `Banner`); pass it through.
- With `lines` the whole text stays in the document, so assistive technology reads all of it. The tooltip opens on hover only, unless the text or something in it can take focus; for text that people must be able to open, use `ExpandableText`. That also holds for text that switches between cut and whole: adding or removing `lines` renders a new element.

## Server components

`Text` renders in a React Server Component. With `lines` it renders a small client component for the tooltip.
