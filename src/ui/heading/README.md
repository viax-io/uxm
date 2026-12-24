# Heading

A heading in the brand's type: a hero's headline, or the title of a block that no other atom titles.

`level` sets the element, for the page's outline. `size` sets the look. They are apart, so an `h2` can be the largest text on the page and an `h1` can be small.

## Usage

```tsx
import { Heading } from '@viax.io/uxm';

<Heading level={1} size="display">Built to carry the day.</Heading>
<Heading level={2}>Choose your frame</Heading>
```

A page's own title with an icon, a meta line and actions is `PageHeader`; the title of a bordered section is `DetailSection`'s `title`; the small caps label over a group of fields is `SectionHeader`.

## Props

Extends `HTMLAttributes<HTMLHeadingElement>`: any standard attribute is forwarded to the heading.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `level` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | – | **Required.** The place in the page's outline: `1` renders an `h1`, and so on. |
| `size` | `'display' \| 'xl' \| 'lg' \| 'md' \| 'sm'` | from `level` | 48 / 32 / 22 / 18 / 15px. Unset, `1` is `xl`, `2` is `lg`, `3` is `md` and the rest `sm`. |
| `children` | `ReactNode` | – | The heading. |
| `className` | `string` | – | Merged with the root class via `cn`. |
| _(any native attribute)_ | – | – | Spread onto the heading. |

## DOM

```html
<h1 class="uxm-heading uxm-heading--display">Built to carry the day.</h1>
```

The element follows `level`, the `--{size}` modifier `size`.

## Type roles

Each size follows one of the brand's type roles, so Brand Settings → Typography reaches it:

| Size | Role | Weight when the brand sets none |
|------|------|------|
| `display` | `--type-display-*` | 700 |
| `xl`, `lg` | `--type-page-title-*` | 600 |
| `md`, `sm` | `--type-section-title-*` | 600 |

A knob wins over the role, and the role over the brand's heading type (`--brand-heading-font`, `-weight`). The brand's heading case and letter spacing reach every size.

## CSS variables

`{size}` is `display`, `xl`, `lg`, `md` or `sm`.

| Variable | Fallback | Default | Affects |
|----------|----------|---------|---------|
| `--uxm-heading-color` | `--color-text` | – | Text colour. |
| `--uxm-heading-font` | the size's role → `--brand-heading-font` | `inherit` | Typeface, every size. |
| `--uxm-heading-{size}-size` | – | `48px` / `32px` / `22px` / `18px` / `15px` | Font size, × the role's scale × `--type-scale`. |
| `--uxm-heading-{size}-weight` | the size's role → `--brand-heading-weight` | `700` / `600` | Font weight. |
| `--uxm-heading-{size}-line-height` | – | `1.1` / `1.2` / `1.25` / `1.3` / `1.4` | Line height. A theme's body line height doesn't reach it. |
| `--uxm-heading-{size}-letter-spacing` | `--brand-heading-letter-spacing` | inherited | Letter spacing. |
| `--uxm-heading-text-transform` | `--brand-heading-text-transform` | inherited | Case, every size. |

The size doesn't change with the screen. For a smaller hero on a phone, set the knob on the heading itself, in a media query and under a more specific selector than the theme's own `.uxm-heading`:

```css
@media (max-width: 640px) {
  .hero .uxm-heading { --uxm-heading-display-size: 36px; }
}
```

## Accessibility

- One `level={1}` per page, and no skipped levels under it: that is what screen-reader users navigate by. Pick the level first, then the `size` for the look.
- `Heading` adds no spacing (its margin is 0); space it with `Stack`.
