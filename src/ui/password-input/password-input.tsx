'use client';

import { cn } from '@/helpers';

import { useControllableState } from '../../hooks/use-controllable-state';
import { Icon } from '../icon';

import type { InputHTMLAttributes } from 'react';

export interface PasswordInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /**
   * Render the trailing show/hide eye toggle. Defaults to true. Pass false
   * for a strict password field with no visibility affordance — used when
   * accessibility policy or kiosk-mode UX requires the value to stay masked.
   */
  toggle?: boolean;
  /** Accessible name for the eye toggle while the value is masked. Default `"Show password"`. */
  showLabel?: string;
  /** Accessible name for the eye toggle while the value is visible. Default `"Hide password"`. */
  hideLabel?: string;
  /** Initial visibility for uncontrolled toggle. */
  defaultVisible?: boolean;
  /**
   * Visibility (controlled). Pair with `onToggleVisible` to drive the eye
   * toggle externally (e.g. a form-level "show all" affordance toggling
   * many fields at once). If omitted, the component owns visibility state.
   */
  visible?: boolean;
  onToggleVisible?: (visible: boolean) => void;
}

export function PasswordInput({
  toggle = true,
  showLabel = 'Show password',
  hideLabel = 'Hide password',
  defaultVisible = false,
  visible,
  onToggleVisible,
  className,
  autoComplete = 'current-password',
  ...rest
}: PasswordInputProps) {
  const [current, setVisible] = useControllableState(visible, defaultVisible, onToggleVisible);

  const handleToggle = () => setVisible(!current);

  return (
    <div className={cn('uxm-password-input', className)}>
      <input
        type={current ? 'text' : 'password'}
        className="uxm-password-input__input"
        autoComplete={autoComplete}
        {...rest}
      />
      {toggle && (
        <button
          type="button"
          className="uxm-password-input__toggle"
          onClick={handleToggle}
          aria-label={current ? hideLabel : showLabel}
          aria-pressed={current}
        >
          <Icon glyph={current ? 'eye-slash' : 'eye'} />
        </button>
      )}
    </div>
  );
}
