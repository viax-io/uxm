'use client';

import { cn } from '@/helpers';

import { useControllableState } from '../../hooks/use-controllable-state';

import type { HTMLAttributes } from 'react';

export interface ButtonGroupOption {
  value: string;
  label: string;
  /** Disabled items are inert and paint the disabled styling (opacity +
   *  disabled bg/text). Selecting one is a no-op. */
  disabled?: boolean;
}

export interface ButtonGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  options: ButtonGroupOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
}

export function ButtonGroup({
  options,
  value,
  defaultValue,
  onChange,
  className,
  ...rest
}: ButtonGroupProps) {
  const [current, select] = useControllableState(value, defaultValue ?? options[0]?.value ?? '', onChange);
  // Derived on render (no effect): if the uncontrolled value no longer
  // exists in `options` (e.g. the seeded/selected option was removed),
  // fall back to the first option instead of pointing at a stale value.
  const active =
    value !== undefined || options.some((opt) => opt.value === current) ? current : (options[0]?.value ?? '');

  return (
    <div role="group" className={cn('uxm-button-group', className)} {...rest}>
      {options.map((opt) => {
        const isActive = opt.value === active;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={isActive}
            disabled={opt.disabled}
            className={cn(
              'uxm-button-group__item',
              isActive && 'uxm-button-group__item--active',
            )}
            onClick={() => select(opt.value)}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
