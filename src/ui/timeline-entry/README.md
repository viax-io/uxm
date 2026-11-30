# TimelineEntry

A single row in a vertical activity timeline — a status dot on a rail to the left, a bordered content card on the right.

`TimelineEntry` renders a `<div className="uxm-timeline-entry uxm-timeline-entry--{state}">` with two children: a `rail` column carrying optional `before`/`after` connector lines plus a status `dot`, and a `content` column carrying a title row (`title` + optional `trailing`), an optional `meta` line (a `div`, so a `MetaRow` fits), and an optional free-form `children` body. The component is a one-row primitive — composing a list of entries into a timeline is the consumer's responsibility (typically a stack with `lineBefore` off on the first entry and `lineAfter` off on the last).

## Usage

```tsx
import { TimelineEntry } from '@viax.io/uxm';

function Example() {
  return (
    <>
      <TimelineEntry
        title="Account created"
        meta="Mar 12, 09:42"
        trailing="3 days ago"
        state="active"
        lineBefore={false}
      />
      <TimelineEntry
        title="Onboarding completed"
        meta="Mar 13, 14:08"
        state="idle"
        lineAfter={false}
      >
        Synced 14 records from CRM.
      </TimelineEntry>
    </>
  );
}
```

## Props

Extends `Omit<HTMLAttributes<HTMLDivElement>, 'title'>` — `title` is reclaimed as a `ReactNode` content prop; all other native div attributes are spread to the root.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `title` | `ReactNode` | – | **Required.** Bold title text in the content card. |
| `meta` | `ReactNode` | – | Optional muted caption rendered below the title. |
| `trailing` | `ReactNode` | – | Optional right-aligned element in the title row (e.g. timestamp, badge). |
| `state` | `'active' \| 'idle'` | `'active'` | Dot tint. `active` uses accent; `idle` uses subtle text colour. |
| `lineBefore` | `boolean` | `true` | Render the rail connector above the dot. Turn off for the first entry. |
| `lineAfter` | `boolean` | `true` | Render the rail connector below the dot. Turn off for the last entry. |
| `children` | `ReactNode` | – | Optional free-form body content rendered below `meta`. |
| `className` | `string` | – | Merged with the root class via `cn`. |
| _(any native div attribute)_ | – | – | Spread onto the root `<div>`. |

The `TimelineDotState` union (`'active' \| 'idle'`) is exported.

## CSS variables

| Variable | Fallback token | Default | Affects |
|----------|----------------|---------|---------|
| `--uxm-timeline-entry-gap` | – | 12px | Space between the rail and the content column. |
| `--uxm-timeline-entry-line-color` | `--color-border` | – | Rail connector lines. |
| `--uxm-timeline-entry-line-width` | – | 2px | Rail connector thickness. |
| `--uxm-timeline-entry-dot-color` | `--color-accent` | – | Active dot fill. |
| `--uxm-timeline-entry-dot-idle-color` | `--color-text-subtle` | – | Idle dot fill (non-text, so the 3:1 token is correct here). |
| `--uxm-timeline-entry-dot-ring-color` | `--color-card` | – | The halo separating the dot from the line behind it. |
| `--uxm-timeline-entry-dot-size` | – | 12px | Dot diameter. The rail is as wide as the dot, so the connector lines stay centred on it at any size. |
| `--uxm-timeline-entry-content-bg` | `--color-card` | – | Content card background. |
| `--uxm-timeline-entry-content-border-color` | `--color-border` | – | Content card border. |
| `--uxm-timeline-entry-content-padding` | – | `6px 12px` | Content card padding. |
| `--uxm-timeline-entry-content-radius` | – | 6px | Content card radius. |
| `--uxm-timeline-entry-title-color` | `--color-text` | – | Title text. |
| `--uxm-timeline-entry-title-size` | – | `13px` | Title font size. |
| `--uxm-timeline-entry-meta-color` | `--color-text-muted` | – | Meta caption. |
| `--uxm-timeline-entry-meta-size` | – | 11px | Meta caption font size. |
| `--uxm-timeline-entry-trailing-color` | `--color-text-subtle` | – | Trailing element text. The default is a **3:1** token on 11px text, which misses WCAG 1.4.3 (3.66:1 light, 3.41:1 dark); set this to `var(--color-text-muted)` to clear AA without moving the idle dot, which shares the token and is non-text. |

> The defaults above are the stylesheet's own fallbacks. The studio registry's
> preview defaults differ for several of them (gap 10 vs 12, dot size 8 vs 12, among others) — the
> registry drives the workbench preview, the fallbacks are what a bare consumer gets.

## Design tokens (MODO-configurable)

| Token | Group / name | Used for |
|-------|--------------|----------|
| `--color-border` | Borders / Border | Rail connector lines + content card border. |
| `--color-card` | Surfaces / Card | Content card background + dot halo (the 2px `box-shadow` ring around the dot). |
| `--color-accent` | Accent / Accent | Active dot fill. |
| `--color-text-subtle` | Text / Text Subtle | Idle dot fill + trailing element text. |
| `--color-text` | Text / Text | Title text. |
| `--color-text-muted` | Text / Text Muted | Meta caption + body text. |

## States & variants

| State / variant | Trigger | Visual |
|-----------------|---------|--------|
| Dot: `active` | `state="active"` (default) | Dot painted with `--color-accent`. |
| Dot: `idle` | `state="idle"` | Dot painted with `--color-text-subtle`. |
| Line above | `lineBefore` true | 2px vertical bar drawn from the top of the rail down to the dot. |
| Line below | `lineAfter` true | 2px vertical bar drawn from just below the dot to the bottom of the rail. |
| Trailing | `trailing` set | Right-aligned element in the title row (`margin-left: auto`). |
| Meta | `meta` set | Small muted line under the title row. |
| Body | `children` set | Larger muted text below meta. |

## Accessibility

- The rail (dot + connector lines) is wrapped in `aria-hidden="true"` — assistive tech reads only the textual content.
- Renders `<span>` / `<div>` text — title, meta, trailing, and body surface in DOM order.
- The dot colour is the only visual cue for `state`; pair `idle` entries with a textual marker (e.g. `meta="pending"` or a `trailing` badge) so the state is conveyed without colour.
- The dot is the brand accent by design, and does not clear the 3:1 non-text floor in light: default `--color-accent` measures 2.06:1 on `--color-card`, against the `idle` dot's `--color-text-subtle` at 3.66:1 — so the live dot is the *quieter* of the two and is told apart by hue, not luminance. Dark is the other way round (9.71:1 against 3.41:1). Set `--uxm-timeline-entry-dot-color: var(--color-accent-bold)` (5.94:1) where the dot is the only signal of state. Note the studio's knob default is `accent-bold`, so the editor shows a darker dot than a bare consumer render.
- The component is non-interactive; clickable entries should wrap the whole component in an `<a>` or `<button>` and supply an accessible label.
- No ARIA list semantics are imposed — wrap a series of entries in your preferred semantic container (`<ol>`, `<ul>`, `role="list"`, etc.) if list semantics matter for your context.
