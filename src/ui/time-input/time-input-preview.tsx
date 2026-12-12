import { useState, type CSSProperties } from 'react';

import { cn } from '@/helpers';
import { knobVars } from '@/previews/knob-vars';
import type { PreviewProps } from '@/previews/types';
import { TimeInput, type TimeInputFormat } from '@/ui';

type Styles = PreviewProps['styles'];

/**
 * Project every state knob as a `--uxm-time-input-*` custom prop on the
 * wrapper. The wrapper cascade reaches the inner <input> (where the
 * field's :hover / :focus / :disabled rules apply), the clock icon
 * (which reads --uxm-time-input-icon-color), and the AM/PM selector in
 * 12h mode (which reads --uxm-time-input-meridiem-* and re-tones via the
 * `--error` modifier on the wrapper).
 */
function buildVars(styles: Styles): CSSProperties {
  return knobVars('time-input', styles, {
    raw: [
      'backgroundColor', 'borderColor', 'color', 'placeholderColor', 'iconColor',
      'iconHoverColor', 'hoverBg', 'hoverBorder', 'focusBorder', 'focusRing', 'disabledBg',
      'disabledBorder', 'disabledColor', 'disabledOpacity', 'errorBg', 'errorBorder',
      'errorColor', 'meridiemColor', 'popoverBg', 'popoverBorder', 'popoverHeadBg',
      'popoverRowHoverBg', 'popoverRowSelectedBg', 'popoverRowSelectedColor',
    ],
    px: [
      'borderRadius', 'paddingX', 'paddingY', 'fontSize', 'iconSize', 'iconOffset',
      'errorMessageSize', 'popoverRadius',
    ],
  });
}

export function TimeInputPreview({ styles, variants }: PreviewProps) {
  const format = ((variants.format as string) ?? '24h') as TimeInputFormat;
  const state = (variants.state as string) ?? 'default';
  return (
    <TimeInputDemo key={`${state}-${format}`} state={state} format={format} styles={styles} />
  );
}

// Keyed by state+format in the parent so changing either knob remounts
// and re-seeds `value` — no effect needed to sync.
function TimeInputDemo({
  state,
  format,
  styles,
}: {
  state: string;
  format: TimeInputFormat;
  styles: Styles;
}) {
  const isError = state === 'error';

  // Default state starts empty so the `HH:MM` placeholder is visible —
  // that's the canonical "fresh field" look designers need to theme.
  // Error mode pre-fills with a value that violates a hypothetical
  // "business hours only" rule (03:00 is too early), so the error UX
  // reads as a realistic failure rather than just an empty red border.
  const buildSeed = (errored: boolean, fmt: TimeInputFormat): string => {
    if (!errored) return '';
    return fmt === '12h' ? '03:00 AM' : '03:00';
  };

  const [value, setValue] = useState(buildSeed(isError, format));

  const cssVars = buildVars(styles);
  const width = format === '12h' ? 260 : 200;

  const forcedClass = cn(
    state === 'hover' && 'uxm-time-input--state-hover',
    state === 'focus' && 'uxm-time-input--state-focus',
  );

  return (
    <div style={{ width, ...cssVars } as CSSProperties}>
      {/* `--error` is driven by the real `error` prop (not a forced-state
          class), so the atom renders its production error message — icon
          + text via the shared FieldError — instead of a preview-only mock. */}
      <TimeInput
        format={format}
        value={value}
        onChange={setValue}
        disabled={state === 'disabled'}
        className={forcedClass || undefined}
        error={isError ? 'Pick a time between 09:00 and 17:00.' : undefined}
      />
    </div>
  );
}
