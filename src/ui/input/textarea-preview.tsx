import { useState, type CSSProperties } from 'react';

import { cn } from '@/helpers';
import { knobVars } from '@/previews/knob-vars';
import type { PreviewProps } from '@/previews/types';
import { Textarea } from '@/ui';

type Styles = PreviewProps['styles'];

/**
 * The preview shows the bare textarea atom — no label. Labels are owned
 * entirely by `<FormField>`; wrap with FormField when you want a label.
 */
function buildVars(styles: Styles): CSSProperties {
  return {
    ...knobVars('textarea', styles, {
      raw: [
        'borderColor', 'color', 'placeholderColor', 'hoverBg', 'hoverBorder', 'focusBorder',
        'focusRing', 'disabledBg', 'disabledBorder', 'disabledColor', 'disabledOpacity', 'errorBg',
        'errorBorder', 'errorColor',
      ],
      px: [
        'borderWidth', 'borderRadius', 'paddingX', 'paddingY', 'fontSize', 'minHeight',
        'focusRingWidth', 'focusRingOffset', 'errorMessageSize',
      ],
    }),
    '--uxm-textarea-bg': styles.backgroundColor as string,
    // The bottom edge falls back to the all-sides width and colour, so it's
    // projected only once set: a width above 0 (0 is the registry's "same as
    // Border Width"), a colour off its default.
    '--uxm-textarea-border-bottom-width': typeof styles.borderBottomWidth === 'number' && styles.borderBottomWidth > 0 ? `${styles.borderBottomWidth}px` : undefined,
    '--uxm-textarea-border-bottom-color': styles.borderBottomColor && styles.borderBottomColor !== 'var(--color-border)' ? (styles.borderBottomColor as string) : undefined,
  } as CSSProperties;
}

export function TextareaPreview({ styles, variants }: PreviewProps) {
  const state = (variants.state as string) ?? 'default';
  return <TextareaDemo key={state} state={state} styles={styles} />;
}

// Keyed by state in the parent so changing the State knob remounts this
// sub-component and `useState` re-seeds — no effect needed to sync.
function TextareaDemo({ state, styles }: { state: string; styles: Styles }) {
  const isError = state === 'error';

  // Error state pre-fills with a value the message can plausibly call out.
  const ERROR_VALUE = 'thanks for the great service!! actually nevermind it was terrible';
  const [value, setValue] = useState(isError ? ERROR_VALUE : '');

  const cssVars = buildVars(styles);

  const forcedClass = cn(
    state === 'hover' && 'uxm-textarea--state-hover',
    state === 'focus' && 'uxm-textarea--state-focus',
  );

  return (
    <div style={{ width: 320, ...cssVars } as CSSProperties}>
      {/* `--error` is driven by the real `error` prop (not a forced-state
          class), so the atom renders its production error message — icon
          + text via the shared FieldError — instead of a preview-only mock. */}
      <Textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        disabled={state === 'disabled'}
        className={forcedClass || undefined}
        placeholder="Write your message..."
        error={isError ? 'Message contradicts itself — please clarify.' : undefined}
      />
    </div>
  );
}
