import { cn } from '@/helpers';

import { CardClickable } from './card-clickable';

import type { CSSProperties, HTMLAttributes } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  shadow?: boolean;
  /**
   * Inner padding of the card surface. Number → px (`24` → `24px`); string
   * passed through. Any value — no fixed scale. Sets `--uxm-card-padding`;
   * omitted, the CSS fallback (24px) applies.
   */
  padding?: number | string;
  /**
   * Vertical gap between the card's direct children — e.g. a header and the
   * content group below it. When set, the card lays its children out as a
   * column (the `uxm-card--gap` modifier) with this gap. Pass `true` to opt
   * into the column with the themed default gap (`--uxm-card-gap`, editable
   * in the workbench) instead of a per-instance value.
   *
   * The card does NOT own the arrangement *within* the content. If you want
   * rows, a horizontal cluster, or a grid, compose a `Stack`/`Cluster`/
   * `ResponsiveGrid` as a child — that layout applies to the content only and
   * leaves the header untouched.
   */
  gap?: number | string | boolean;
  /**
   * A card the user clicks: a hover look (`--uxm-card-hover-*`) and a focus
   * ring, through the `uxm-card--interactive` modifier. With `onClick` too,
   * the card becomes one button, with a pointer cursor (role, Tab stop, Enter /
   * Space; `aria-disabled="true"` turns it off). Alone, for a card whose
   * click target is a link inside it — the form to use when the card holds
   * controls of its own, since a button's content is presentational. Opt-in:
   * a card with `onClick` and no `interactive` renders as before.
   */
  interactive?: boolean;
}

const toLen = (v: number | string): string => (typeof v === 'number' ? `${v}px` : v);

/**
 * `Card` — a surface primitive (background, border, radius, padding, optional
 * shadow) with an optional vertical `gap` between its direct children. It is
 * deliberately unopinionated about content layout: arrange the content by
 * composing `Stack`/`Cluster`/`ResponsiveGrid` inside, so the arrangement
 * scopes to the content and a header stacked above it stays put.
 */
export function Card({
  className,
  shadow,
  padding,
  gap,
  interactive,
  style,
  ...rest
}: CardProps) {
  const mergedStyle: CSSProperties = {
    ...(padding != null ? { ['--uxm-card-padding' as string]: toLen(padding) } : null),
    // Explicit gap value → per-instance override of the `--uxm-card-gap` var
    // the `--gap` modifier reads. `gap={true}` sets no var, so the themed
    // default (workbench knob / stylesheet) owns the rhythm.
    ...(gap != null && typeof gap !== 'boolean'
      ? { ['--uxm-card-gap' as string]: toLen(gap) }
      : null),
    ...style,
  };

  // A clickable card needs its own key handlers, which only a client module
  // can build; `onClick` can only come from client code anyway.
  const Root = interactive && rest.onClick ? CardClickable : 'div';

  return (
    <Root
      className={cn(
        'uxm-card',
        shadow && 'uxm-card--shadow',
        interactive && 'uxm-card--interactive',
        // A vertical column only when a gap is requested — otherwise a plain
        // block, so existing cards are unaffected.
        gap != null && gap !== false && 'uxm-card--gap',
        className,
      )}
      style={mergedStyle}
      {...rest}
    />
  );
}
