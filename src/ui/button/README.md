# Button

A family of four button variants — `ButtonPrimary`, `ButtonSecondary`, `ButtonTertiary`, `ButtonGhost` — rendering a native `<button>` element with a shared visual contract and per-variant theming hooks.

Each variant is a thin wrapper around `<button>` with a single BEM-style class (`uxm-button-{variant}`). All native button attributes flow through — **including `ref`**, which is placed on the `<button>` — `type` defaults to `"button"` to avoid accidental form submission, and a consumer-supplied `className` is merged via the `cn` helper.

## Usage

```tsx
import { ButtonPrimary, ButtonSecondary, ButtonTertiary, ButtonGhost } from '@viax.io/uxm';

function Example() {
  return (
    <>
      <ButtonPrimary onClick={() => save()}>Save</ButtonPrimary>
      <ButtonSecondary onClick={() => cancel()}>Cancel</ButtonSecondary>
      <ButtonTertiary disabled>Disabled</ButtonTertiary>
      <ButtonGhost>Learn more</ButtonGhost>
    </>
  );
}
```

## Props

All five components share the same prop signature:

```ts
type ButtonProps = ComponentPropsWithRef<'button'>;
```

`ComponentPropsWithRef`, not `ButtonHTMLAttributes`: the latter does not declare `ref`, so
`<ButtonPrimary ref={…}>` was a type error even though React 19 delivered the ref to the element
at runtime. See [Refs](#refs).

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | Overridden default — set to `'submit'` explicitly when used inside a form. |
| `className` | `string` | – | Merged with the variant class via the `cn` helper. |
| `children` | `ReactNode` | – | Label content. Accepts text and icon nodes. |
| `disabled` | `boolean` | `false` | Native disabled state; styles dim via opacity transition. |
| `onClick` | `(e: MouseEvent) => void` | – | Standard click handler. |
| `ref` | `Ref<HTMLButtonElement>` | – | Placed on the underlying `<button>`. Makes the button a `HoverTooltip` / `Popover` anchor with no wrapper element. |
| _(any native button attribute)_ | – | – | Every native `<button>` attribute is spread onto the root `<button>`. |

The components emit no custom events — all event semantics come from the native `<button>` element.

## CSS variables

Each variant exposes a `--uxm-button-{variant}-gap` custom property for fine-tuning the gap between icon and label. Override per-instance with inline style, or globally via a stylesheet that scopes the rule to your application root.

| Variant | Custom prop | Default |
|---------|-------------|---------|
| `ButtonPrimary` | `--uxm-button-primary-gap` | `8px` |
| `ButtonSecondary` | `--uxm-button-secondary-gap` | `8px` |
| `ButtonTertiary` | `--uxm-button-tertiary-gap` | `8px` |
| `ButtonGhost` | `--uxm-button-ghost-gap` | `8px` |

Every variant also takes `--uxm-button-{variant}-text-transform` (default `none`; `none` \| `uppercase` \| `capitalize` \| `lowercase`) and `--uxm-button-{variant}-letter-spacing` (default `normal`; Studio saves it in `em`), for a brand whose buttons are set in capitals. The defaults are what a `<button>` already gets from the browser, so nothing changes until a theme sets them. Prefer this to writing labels in capitals: the case is presentation, and screen readers still get the words as written.

The focus ring: `--uxm-button-{variant}-focus-ring-width` (default `2px`) and `--uxm-button-{variant}-focus-ring-offset` (default `2px`; `0` sits flush, a negative value draws the ring inside the button), beside `-focus-ring-color`. `ButtonDanger` and `ButtonWithIcon` take the same two.

`ButtonPrimary` draws no border by default, and takes `--uxm-button-primary-border-width` (default `0px`) and `--uxm-button-primary-border-color` (default `transparent`), with `-hover-border-color` and `-active-border-color`, each falling back to the resting colour. Set them to outline the button in a shade of its own fill, as GitHub's Primer does (`1px` of `rgba(31, 35, 40, 0.15)`). A width above `0` makes the button that much larger, as Secondary's border does; take the same off `-padding-x` / `-padding-y` to keep its size. Studio saves a state's colour only when it differs from its `transparent` default, so once a resting colour is set, Studio can't make hover or active transparent again; set `--uxm-button-primary-hover-border-color: transparent` in CSS for that.

And `--uxm-button-{variant}-white-space` (`normal` \| `nowrap`; unset, it inherits): the label inherits its wrapping as before; `nowrap` keeps a squeezed label ("Sign out" beside a wide picker) on one line, so the button grows instead of growing a second line.

## Design tokens (MODO-configurable)

All non-structural visual aspects (background, foreground, border) read from the global design-token layer exported by `@viax.io/uxm/tokens`. These tokens are the customization surface exposed to MODO's brand-settings editor: changes saved there flow into `:root` as `--color-*` declarations and re-tint every consumer instantly. Component CSS vars (above) sit on top of this layer for per-instance fine-tuning.

| Variant | Background | Foreground / border | Hover |
|---------|------------|---------------------|-------|
| `ButtonPrimary` | `--color-accent-bold` (Accent / Accent Bold) | `--color-text-inverse` (Text / Text Inverse) | bg shades toward text (`color-mix(accent-bold 88%, text)`) |
| `ButtonSecondary` | `--color-card` (Surfaces / Card) | `--color-accent-bold` (border + text) | bg → `--color-accent-subtle` |
| `ButtonTertiary` | `transparent` | `--color-border` (border), `--color-text` (text) | bg → `--color-surface-alt` |
| `ButtonGhost` | `transparent` | `--color-accent-bold` (text) | bg → `--color-surface-alt` |

The token group / token name pairs map 1-to-1 to entries in `themeTokens` (`src/tokens/index.ts`) — that array is the canonical source for MODO's editor UI.

## States

| State | Trigger | Visual |
|-------|---------|--------|
| Default | – | Variant base palette. |
| Hover | `:hover`, or the `uxm-button-{variant}--state-hover` class | Distinct fill per variant (no opacity dim): Primary darkens its accent, Secondary → `--color-accent-subtle`, Tertiary / Ghost → `--color-surface-alt`. Each behind its `--uxm-button-{variant}-hover-background-color` var so studio overrides win. |
| Pressed | `:active`, or the `uxm-button-{variant}--state-active` class | The variant's `--uxm-button-{variant}-active-*` fill, border and text. |
| Disabled | `disabled` attribute | Native disabled cursor; rely on consumer-managed opacity if a dimmer state is desired. |
| Focus | `:focus-visible`, or the `uxm-button-{variant}--state-focus` class | An outline of `--uxm-button-{variant}-focus-ring-width` (2px) in `-focus-ring-color` at `-focus-ring-offset` (2px). |

### Forcing a state

Each `--state-<state>` class (`hover`, `active`, `focus`) sits in the same rule as its
pseudo-class, so it paints exactly what a pointer or keyboard would, with no interaction: a
still sample in a theme review, a design-system import comparing frames, Studio's own tiles.

```tsx
<ButtonPrimary className="uxm-button-primary--state-hover">Save</ButtonPrimary>
<ButtonDanger className="uxm-button-danger--state-active">Delete</ButtonDanger>
```

The class is written twice in the stylesheet (`.uxm-button-primary.uxm-button-primary--state-hover`),
so it has the pseudo's specificity and wins or loses exactly where `:hover` would. On
`ButtonDanger`, a forced hover or press still yields to `disabled`, as the real ones do; on the
other four, as with the real `:hover`, a disabled button still takes the hover and pressed fill
under its own dimming. Don't combine `--state-focus` with `disabled`: a disabled button never
takes real focus. These are for samples, not for live state: a forced hover never goes away on
its own.

## Refs

Takes a `ref`, placed on the underlying `<button>`. That makes it a first-class anchor for the
shipped floating layers — `HoverTooltip` and `Popover` both position against a ref on their
child — so no wrapper element is needed:

```tsx
<HoverTooltip content="Download model configuration">
  <IconButton aria-label="Download model" onClick={download}>
    <Icon glyph="arrow-down" size={16} />
  </IconButton>
</HoverTooltip>
```

There is no `forwardRef` here: on React 19 `ref` is an ordinary prop, so the atom destructures
it and places it on the element. The props type is `ComponentPropsWithRef<'button'>` — declaring
`ref` is what the type surface was missing.

## Accessibility

- Renders a native `<button>` — full keyboard activation (`Space` / `Enter`) and screen-reader semantics come for free.
- `type="button"` default prevents accidental form submission when used outside forms.
- For icon-only buttons, supply an `aria-label` (or use the dedicated `ButtonIcon` component, which forces this contract).
- Disabled state uses the native `disabled` attribute, which removes the button from the tab order and announces `"dimmed"` / `"unavailable"` to assistive tech. If you need a `disabled` look without removing it from the tab order, prefer `aria-disabled="true"` + visual styles.
- The opacity-based hover transition has a 0.15s duration — well within WCAG flicker thresholds.
