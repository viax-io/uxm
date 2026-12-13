import { useState, type CSSProperties } from 'react';

import { cn } from '@/helpers';
import { knobVars } from '@/previews/knob-vars';
import type { PreviewProps } from '@/previews/types';
import { PasswordInput } from '@/ui';

type Styles = PreviewProps['styles'];

/**
 * Project every state knob as a `--uxm-password-input-*` custom prop on
 * the wrapper. The wrapper cascade reaches both the inner <input> (where
 * the field's :hover / :focus / :disabled rules apply) and the trailing
 * eye toggle (which reads --uxm-password-input-icon-color in default,
 * --uxm-password-input-icon-hover-color on :hover, and re-tones via the
 * `--error` modifier on the wrapper).
 */
function buildVars(styles: Styles): CSSProperties {
  return knobVars('password-input', styles, {
    raw: [
      'backgroundColor', 'borderColor', 'color', 'placeholderColor', 'iconColor',
      'iconHoverColor', 'hoverBg', 'hoverBorder', 'focusBorder', 'focusRing', 'disabledBg',
      'disabledBorder', 'disabledColor', 'disabledOpacity', 'errorBg', 'errorBorder',
      'errorColor',
    ],
    px: ['borderRadius', 'paddingX', 'paddingY', 'fontSize', 'iconSize', 'iconOffset'],
  });
}

export function PasswordInputPreview({ styles, variants }: PreviewProps) {
  const state = (variants.state as string) ?? 'default';
  return <PasswordInputDemo key={state} state={state} styles={styles} />;
}

// Keyed by state in the parent so changing the State knob remounts this
// sub-component and `useState` re-seeds — no effect needed to sync.
function PasswordInputDemo({ state, styles }: { state: string; styles: Styles }) {
  const isError = state === 'error';

  // Error: pre-fill with a value short enough to fail a typical "min 8 chars"
  // rule. Controlled mode so the value sticks across state flips without
  // wrestling the component's internal toggle state.
  const [value, setValue] = useState(isError ? 'weak' : 'hunter2!');

  const cssVars = buildVars(styles);

  const forcedClass = cn(
    state === 'hover' && 'uxm-password-input--state-hover',
    state === 'focus' && 'uxm-password-input--state-focus',
    state === 'error' && 'uxm-password-input--error',
  );

  return (
    <div style={{ width: 280, ...cssVars } as CSSProperties}>
      <PasswordInput
        value={value}
        onChange={(e) => setValue(e.target.value)}
        disabled={state === 'disabled'}
        className={forcedClass || undefined}
        placeholder="Enter your password"
      />
      {isError && (
        <p
          className="uxm-password-input__error-message"
          style={{
            '--uxm-password-input-error-message-size':
              styles.errorMessageSize != null ? `${styles.errorMessageSize}px` : '12px',
          } as CSSProperties}
        >
          Password must be at least 8 characters.
        </p>
      )}
    </div>
  );
}
