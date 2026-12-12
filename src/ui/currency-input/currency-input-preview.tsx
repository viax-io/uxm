import { useState, type CSSProperties } from 'react';

import { cn } from '@/helpers';
import { knobVars } from '@/previews/knob-vars';
import type { PreviewProps } from '@/previews/types';
import { CurrencyInput, type CurrencyValue } from '@/ui';

type Styles = PreviewProps['styles'];

/**
 * Project every state knob as a `--uxm-currency-input-*` custom prop
 * on the wrapper. The wrapper IS the visible surface (border + bg on
 * `.uxm-currency-input` itself, with the picker button on the left).
 * The currency picker is the shared Listbox panel — themed via the
 * `listbox` registry entry, not currency-input vars — so there are no
 * popover knobs here. `:focus-within` lets the wrapper light up when the
 * inner amount input has focus.
 */
function buildVars(styles: Styles): CSSProperties {
  return knobVars('currency-input', styles, {
    raw: [
      'backgroundColor', 'borderColor', 'color', 'placeholderColor', 'dividerColor',
      'symbolColor', 'caretColor', 'hoverBg', 'hoverBorder', 'pickerHoverBg', 'focusBorder',
      'focusRing', 'disabledBg', 'disabledBorder', 'disabledColor', 'disabledOpacity', 'errorBg',
      'errorBorder', 'errorColor',
    ],
    px: ['borderRadius', 'paddingX', 'paddingY', 'fontSize', 'errorMessageSize'],
  });
}

export function CurrencyInputPreview({ styles, variants }: PreviewProps) {
  const state = (variants.state as string) ?? 'default';
  return <CurrencyInputDemo key={state} state={state} styles={styles} />;
}

// Keyed by state in the parent so changing the knob remounts and re-seeds
// `value` — no effect needed to sync.
function CurrencyInputDemo({ state, styles }: { state: string; styles: Styles }) {
  const isError = state === 'error';

  // Error state pre-fills an over-limit amount so the message reads true;
  // otherwise start empty. USD in the leading picker is the canonical layout.
  const [value, setValue] = useState<CurrencyValue>(
    isError ? { currency: 'USD', amount: '9999999' } : { currency: 'USD', amount: '' },
  );

  const cssVars = buildVars(styles);

  const forcedClass = cn(
    state === 'hover' && 'uxm-currency-input--state-hover',
    state === 'focus' && 'uxm-currency-input--state-focus',
    state === 'error' && 'uxm-currency-input--error',
  );

  return (
    <div style={{ width: 280, ...cssVars } as CSSProperties}>
      <CurrencyInput
        value={value}
        onChange={setValue}
        locale="en-US"
        max={1_000_000}
        disabled={state === 'disabled'}
        className={forcedClass || undefined}
      />
      {isError && (
        <p
          style={{
            fontSize: 'var(--uxm-currency-input-error-message-size, 12px)',
            color: styles.errorColor as string,
            marginTop: 4,
          }}
        >
          Amount exceeds the $1,000,000 limit.
        </p>
      )}
    </div>
  );
}
