'use client';

import type { HTMLAttributes } from 'react';

/**
 * The root of a `Card` given `onClick`: one button, reached by Tab and
 * activated by Enter or Space, the way apps had been wiring it by hand. A
 * `role` or `tabIndex` passed to the card wins. A key pressed on a control
 * inside the card (a ⋮ menu, a link) stays that control's, and a consumer
 * `onKeyDown` runs first: calling `preventDefault()` there skips the card's.
 * The key clicks the element, so `onClick` gets the event it always gets.
 * Kept in its own module so a static `Card` stays a server component.
 */
export function CardClickable({ role = 'button', tabIndex = 0, onKeyDown, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role={role}
      tabIndex={tabIndex}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.target !== event.currentTarget) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          event.currentTarget.click();
        }
      }}
      {...rest}
    />
  );
}
