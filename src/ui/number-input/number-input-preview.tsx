import { useState, type CSSProperties } from 'react';

import { cn } from '@/helpers';
import { knobVars } from '@/previews/knob-vars';
import type { PreviewProps } from '@/previews/types';
import { NumberInput } from '@/ui';

type Styles = PreviewProps['styles'];

/**
 * Project every state knob onto the input as a `--uxm-number-input-*`
 * custom prop. The single `<NumberInput>` below reads them through
 * styles.css's `:hover` / `:focus` / `:disabled` / `--error` rules,
 * so live edits paint immediately and real pointer / keyboard
 * interaction exercises the same production CSS that ships to
 * consumers.
 */
function buildVars(styles: Styles): CSSProperties {
  return {
    ...knobVars('number-input', styles, {
      raw: [
        'borderColor', 'color', 'placeholderColor', 'hoverBg', 'hoverBorder', 'focusBorder',
        'focusRing', 'disabledBg', 'disabledBorder', 'disabledColor', 'disabledOpacity', 'errorBg',
        'errorBorder', 'errorColor', 'textAlign',
      ],
      px: ['borderRadius', 'paddingX', 'paddingY', 'fontSize', 'errorMessageSize'],
    }),
    '--uxm-number-input-bg': styles.backgroundColor as string,
  } as CSSProperties;
}

export function NumberInputPreview({ styles, variants }: PreviewProps) {
  const state = (variants.state as string) ?? 'default';
  return <NumberInputDemo key={state} state={state} styles={styles} />;
}

// Keyed by state in the parent so changing the State knob remounts this
// sub-component and `useState` re-seeds — no effect needed to sync.
function NumberInputDemo({ state, styles }: { state: string; styles: Styles }) {
  const isError = state === 'error';

  // Default state stays empty so the placeholder shows. Error mode
  // pre-fills a value that would fail a hypothetical "positive" rule.
  const [value, setValue] = useState(isError ? '-5' : '');

  const cssVars = buildVars(styles);

  const forcedClass = cn(
    state === 'hover' && 'uxm-number-input--state-hover',
    state === 'focus' && 'uxm-number-input--state-focus',
    state === 'error' && 'uxm-number-input--error',
  );

  return (
    <div style={{ width: 240, ...cssVars } as CSSProperties}>
      <NumberInput
        allowNegative
        allowDecimal
        decimals={2}
        value={value}
        onChange={setValue}
        disabled={state === 'disabled'}
        className={forcedClass || undefined}
        placeholder="0"
      />
      {isError && (
        <p
          style={{
            fontSize: 'var(--uxm-number-input-error-message-size, 12px)',
            color: 'var(--uxm-number-input-error-color, var(--color-danger-text))',
            marginTop: 4,
          }}
        >
          Enter a positive number.
        </p>
      )}
    </div>
  );
}
