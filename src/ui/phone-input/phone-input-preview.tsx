import { useState, type CSSProperties } from 'react';

import { cn } from '@/helpers';
import { knobVars } from '@/previews/knob-vars';
import type { PreviewProps } from '@/previews/types';
import { PhoneInput, type PhoneValue } from '@/ui';

type Styles = PreviewProps['styles'];

/**
 * Project every state knob as a `--uxm-phone-input-*` custom prop and hand
 * the bag to `PhoneInput` as its `style`. The wrapper IS the visible surface
 * here (border + bg live on `.uxm-phone-input` itself), unlike
 * date/time/password which put those on the inner input. The country picker
 * is the shared Listbox panel — its chrome is themed via the `listbox`
 * registry entry, not phone-input vars, so there are no popover knobs here.
 */
function buildVars(styles: Styles): CSSProperties {
  return knobVars('phone-input', styles, {
    raw: [
      'backgroundColor', 'borderColor', 'color', 'placeholderColor', 'dividerColor',
      'caretColor', 'hoverBg', 'hoverBorder', 'countryHoverBg', 'focusBorder', 'focusRing',
      'disabledBg', 'disabledBorder', 'disabledColor', 'disabledOpacity', 'errorBg',
      'errorBorder', 'errorColor',
    ],
    px: ['borderRadius', 'paddingX', 'paddingY', 'fontSize'],
  });
}

export function PhoneInputPreview({ styles, variants }: PreviewProps) {
  const state = (variants.state as string) ?? 'default';
  const isError = state === 'error';

  // Default state starts empty so the country-specific placeholder shape
  // is visible. Error mode pre-fills with too-short digits so the error
  // UX reads as realistic failure. State variant changes are wired
  // through a `key` on the inner host below — flipping state remounts
  // the host, which re-seeds via `useState`. This avoids a
  // `useEffect(setValue, [state])` reset that, with object-valued state,
  // races against typing under React 19 + StrictMode (a new object ref
  // each effect tick can synchronously re-revert the controlled value
  // mid-keystroke, eating the typed character).
  const seed: PhoneValue = isError
    ? { country: 'US', number: '555' }
    : { country: 'US', number: '' };

  const cssVars = buildVars(styles);

  const forcedClass = cn(
    state === 'hover' && 'uxm-phone-input--state-hover',
    state === 'focus' && 'uxm-phone-input--state-focus',
    state === 'error' && 'uxm-phone-input--error',
  );

  return (
    <div style={{ width: 320 }}>
      <PhoneInputHost
        key={state}
        seed={seed}
        disabled={state === 'disabled'}
        className={forcedClass || undefined}
        style={cssVars}
      />
      {isError && (
        <p
          className="uxm-phone-input__error-message"
          style={{
            '--uxm-phone-input-error-message-size':
              styles.errorMessageSize != null ? `${styles.errorMessageSize}px` : '12px',
          } as CSSProperties}
        >
          Enter a complete phone number.
        </p>
      )}
    </div>
  );
}

/**
 * Inner host owning the controlled value state. Keyed by the State
 * variant in the parent — flipping State unmounts and remounts this
 * host, which re-seeds `value` via `useState`. Avoids the
 * `useEffect(setValue, [state])` reset that bit phone-input under
 * React 19 + StrictMode: with an object-valued seed, the effect's
 * fresh object reference would race the controlled-input flow and
 * synchronously revert the DOM value mid-keystroke, eating typed
 * characters. Re-mounting on State change keeps the seeding logic
 * but never re-runs during typing.
 */
function PhoneInputHost({
  seed,
  disabled,
  className,
  style,
}: {
  seed: PhoneValue;
  disabled: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const [value, setValue] = useState<PhoneValue>(seed);
  return (
    <PhoneInput
      value={value}
      onChange={setValue}
      disabled={disabled}
      className={className}
      style={style}
    />
  );
}
