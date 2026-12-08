'use client';

import type { HTMLAttributes, KeyboardEvent } from 'react';

/**
 * The root of an `interactive` Card given `onClick`: one button, reached by
 * Tab and activated like a native one — Enter on key down, Space on key up
 * (its key down only stops the page scrolling), a held key never repeats.
 * The key clicks the element, so `onClick` gets the click event it always
 * gets. A `role` or `tabIndex` passed to the card wins; a key pressed on a
 * control inside the card (a ⋮ menu, a link) stays that control's; and a
 * consumer `onKeyDown` / `onKeyUp` runs first, where `preventDefault()` skips
 * the card's own handling. Kept in its own module so a static `Card` stays a
 * server component.
 */
export function CardClickable({
  role = 'button',
  tabIndex = 0,
  onKeyDown,
  onKeyUp,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  const own = (event: KeyboardEvent<HTMLDivElement>) =>
    !event.defaultPrevented && event.target === event.currentTarget;
  return (
    <div
      role={role}
      tabIndex={tabIndex}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!own(event)) return;
        if (event.key === ' ') event.preventDefault();
        if (event.key === 'Enter' && !event.repeat) {
          event.preventDefault();
          event.currentTarget.click();
        }
      }}
      onKeyUp={(event) => {
        onKeyUp?.(event);
        if (own(event) && event.key === ' ') {
          event.preventDefault();
          event.currentTarget.click();
        }
      }}
      {...rest}
    />
  );
}
