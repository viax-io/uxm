import { useState, type CSSProperties } from 'react';

import { cn } from '@/helpers';
import { knobVars } from '@/previews/knob-vars';
import type { PreviewProps } from '@/previews/types';
import { TextInput } from '@/ui';

type Styles = PreviewProps['styles'];

/**
 * Project every state knob onto the wrapper as a `--uxm-input-text-*`
 * custom prop. The single <TextInput> below reads them through the
 * styles.css `:hover` / `:focus` / `:disabled` / `--error` rules — so
 * live edits paint immediately and real pointer / keyboard interaction
 * exercises the same production CSS that ships to consumers.
 *
 * The preview shows the bare input atom — no label. Labels are owned
 * entirely by `<FormField>`; consumers wrap with FormField when they
 * want a label. This keeps the input editor focused on input shape and
 * state, and routes all label theming questions to FormField.
 */
function buildVars(styles: Styles): CSSProperties {
  return {
    ...knobVars('input-text', styles, {
      raw: [
        'borderColor', 'color', 'placeholderColor', 'hoverBg', 'hoverBorder', 'focusBorder',
        'focusRing', 'disabledBg', 'disabledBorder', 'disabledColor', 'disabledOpacity', 'errorBg',
        'errorBorder', 'errorColor',
      ],
      px: [
        'borderWidth', 'borderRadius', 'paddingX', 'paddingY', 'fontSize', 'focusRingWidth',
        'focusRingOffset', 'errorMessageSize',
      ],
    }),
    '--uxm-input-text-bg': styles.backgroundColor as string,
    // The bottom edge falls back to the all-sides width and colour, so it's
    // projected only once set: a width above 0 (0 is the registry's "same as
    // Border Width"), a colour off its default.
    '--uxm-input-text-border-bottom-width': typeof styles.borderBottomWidth === 'number' && styles.borderBottomWidth > 0 ? `${styles.borderBottomWidth}px` : undefined,
    '--uxm-input-text-border-bottom-color': styles.borderBottomColor && styles.borderBottomColor !== 'var(--color-border)' ? (styles.borderBottomColor as string) : undefined,
  } as CSSProperties;
}

export function InputPreview({ styles, variants }: PreviewProps) {
  const state = (variants.state as string) ?? 'default';
  return <InputDemo key={state} state={state} styles={styles} />;
}

// Keyed by state in the parent so changing the State knob remounts this
// sub-component and `useState` re-seeds — no effect needed to sync.
function InputDemo({ state, styles }: { state: string; styles: Styles }) {
  const isError = state === 'error';

  // Error state pre-fills with visibly bad input so the full error UX
  // (red border + message) reads as a realistic failure, not just
  // "input with a red border."
  const [value, setValue] = useState(isError ? 'bad@' : '');

  const cssVars = buildVars(styles);

  // Forced-state modifier class. `--state-hover` and `--state-focus`
  // mirror the `:hover` / `:focus` pseudo styles via shared CSS selectors,
  // so the visual fires without needing real interaction. Disabled
  // engages via the HTML `disabled` attribute.
  const forcedClass = cn(
    state === 'hover' && 'uxm-input-text--state-hover',
    state === 'focus' && 'uxm-input-text--state-focus',
  );

  return (
    <div style={{ width: 300, ...cssVars } as CSSProperties}>
      {/* `--error` is driven by the real `error` prop (not a forced-state
          class), so the atom renders its production error message — icon
          + text via the shared FieldError — instead of a preview-only mock. */}
      <TextInput
        type="email"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        disabled={state === 'disabled'}
        className={forcedClass || undefined}
        placeholder="you@example.com"
        error={isError ? 'Please enter a valid email address.' : undefined}
      />
    </div>
  );
}
