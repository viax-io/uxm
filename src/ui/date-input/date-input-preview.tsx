import { useState, type CSSProperties } from 'react';

import { cn } from '@/helpers';
import { knobVars } from '@/previews/knob-vars';
import type { PreviewProps } from '@/previews/types';
import { DateInput, type DateInputFormat, type DateInputMode } from '@/ui';

type Styles = PreviewProps['styles'];

/**
 * Project every state knob as a `--uxm-date-input-*` custom prop on the
 * wrapper. The wrapper cascade reaches both the inner <input> (where the
 * field's :hover / :focus / :disabled rules apply) and the trailing
 * calendar button (which reads --uxm-date-input-icon-color in default,
 * --uxm-date-input-icon-hover-color on :hover, and re-tones via the
 * `--error` modifier on the wrapper).
 */
function buildVars(styles: Styles): CSSProperties {
  return knobVars('date-input', styles, {
    raw: [
      'backgroundColor', 'borderColor', 'color', 'placeholderColor', 'iconColor',
      'iconHoverColor', 'hoverBg', 'hoverBorder', 'focusBorder', 'focusRing', 'disabledBg',
      'disabledBorder', 'disabledColor', 'disabledOpacity', 'errorBg', 'errorBorder',
      'errorColor',
    ],
    px: ['borderRadius', 'paddingX', 'paddingY', 'fontSize', 'iconSize', 'iconOffset'],
  });
}

export function DateInputPreview({ styles, variants }: PreviewProps) {
  const format = ((variants.format as string) ?? 'mdy') as DateInputFormat;
  const mode = ((variants.mode as string) ?? 'single') as DateInputMode;
  const state = (variants.state as string) ?? 'default';
  return (
    <DateInputDemo
      key={`${state}-${format}-${mode}`}
      state={state}
      format={format}
      mode={mode}
      styles={styles}
    />
  );
}

// Keyed by state+format+mode in the parent so changing any knob remounts
// and re-seeds `value` — no effect needed to sync.
function DateInputDemo({
  state,
  format,
  mode,
  styles,
}: {
  state: string;
  format: DateInputFormat;
  mode: DateInputMode;
  styles: Styles;
}) {
  const isError = state === 'error';

  // Error: pre-fill with a date that violates the "future date" rule.
  // DateInput is run in controlled mode here because its internal
  // `useEffect(..., [mode])` resets internal state on mount, which
  // clobbers `defaultValue` — controlled mode side-steps that path
  // entirely (the value we pass in always wins).
  const errorPrefill = mode === 'range'
    ? (format === 'ymd' ? '2020-01-01 – 2020-01-15' : '01/01/2020 – 01/15/2020')
    : (format === 'ymd' ? '2020-01-01' : '01/01/2020');

  const [value, setValue] = useState(isError ? errorPrefill : '');

  const cssVars = buildVars(styles);
  const width = mode === 'range' ? 340 : 260;

  const forcedClass = cn(
    state === 'hover' && 'uxm-date-input--state-hover',
    state === 'focus' && 'uxm-date-input--state-focus',
    state === 'error' && 'uxm-date-input--error',
  );

  return (
    <div style={{ width, ...cssVars } as CSSProperties}>
      <DateInput
        mode={mode}
        format={format}
        value={value}
        onChange={setValue}
        disabled={state === 'disabled'}
        className={forcedClass || undefined}
      />
      {isError && (
        <p
          className="uxm-date-input__error-message"
          style={{
            '--uxm-date-input-error-message-size':
              styles.errorMessageSize != null ? `${styles.errorMessageSize}px` : '12px',
          } as CSSProperties}
        >
          Pick a date in the future.
        </p>
      )}
    </div>
  );
}
