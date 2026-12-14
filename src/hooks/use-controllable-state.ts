import { useCallback, useState } from 'react';

/**
 * The controlled / uncontrolled bridge an atom with a `value` / `defaultValue`
 * / `onChange` trio repeats: while `value` is defined the parent owns the state
 * and the hook only reports changes; otherwise it keeps its own, seeded once
 * from `defaultValue` (later changes to `defaultValue` are ignored, as React's
 * own inputs do).
 *
 * Returns the current value and a setter that updates the internal state when
 * uncontrolled and calls `onChange` either way, also when the value is
 * unchanged (re-clicking the active tab still notifies, as before).
 *
 * Internal: atoms import it by path; it is not part of `@viax.io/uxm/hooks`.
 */
export function useControllableState<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): [T, (next: T) => void] {
  const isControlled = value !== undefined;
  const [internal, setInternal] = useState<T>(defaultValue);
  // Stable while control mode and `onChange` are, so atoms can list it in
  // their own `useCallback` deps.
  const set = useCallback(
    (next: T) => {
      if (!isControlled) setInternal(next);
      onChange?.(next);
    },
    [isControlled, onChange],
  );
  return [isControlled ? value : internal, set];
}
