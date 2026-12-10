'use client';

import { useRef } from 'react';

import type { HTMLAttributes, KeyboardEvent } from 'react';

/**
 * The root of an `interactive` Card given `onClick`: one button, reached by
 * Tab and activated like a native one — Enter on key down, Space on key up
 * (its key down only stops the page scrolling), a held key never repeats.
 * Like a native button, Space clicks only when its press began on the card
 * and focus stayed there: a key up that arrives on its own (focus returned
 * from a dialog that closed on key down) does nothing.
 *
 * The key clicks the element, so `onClick` gets the click event it always
 * gets. `aria-disabled="true"` turns the card off as `disabled` would a
 * button: neither a key nor a pointer calls `onClick`, and it stays a Tab
 * stop so the user can still find it. A `role` or `tabIndex` passed to the
 * card wins, and a consumer `onKeyDown` / `onKeyUp` runs first, where
 * `preventDefault()` skips the card's own handling. A key pressed on an
 * element inside the card is left alone — but a button's content is
 * presentational, so don't put controls inside one: use `interactive` alone
 * with a link instead. Kept in its own module so a static `Card` stays a
 * server component.
 */
export function CardClickable({
  role = 'button',
  tabIndex = 0,
  onClick,
  onKeyDown,
  onKeyUp,
  onBlur,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  // A Space press that began on the card, still waiting for its key up.
  const spacePressed = useRef(false);
  const disabled = rest['aria-disabled'] === true || rest['aria-disabled'] === 'true';
  const own = (event: KeyboardEvent<HTMLDivElement>) =>
    !event.defaultPrevented && event.target === event.currentTarget;
  return (
    <div
      role={role}
      tabIndex={tabIndex}
      onClick={disabled ? undefined : onClick}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!own(event)) return;
        if (event.key === ' ') {
          event.preventDefault();
          if (!event.repeat) spacePressed.current = true;
        }
        if (event.key === 'Enter' && !event.repeat && !disabled) {
          event.preventDefault();
          event.currentTarget.click();
        }
      }}
      onKeyUp={(event) => {
        onKeyUp?.(event);
        if (event.key !== ' ') return;
        const pressed = spacePressed.current;
        spacePressed.current = false;
        if (own(event) && pressed && !disabled) {
          event.preventDefault();
          event.currentTarget.click();
        }
      }}
      onBlur={(event) => {
        // A native button drops a held Space when focus leaves.
        spacePressed.current = false;
        onBlur?.(event);
      }}
      {...rest}
    />
  );
}
