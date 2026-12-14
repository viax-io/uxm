import { useState, type CSSProperties } from 'react';

import { cn } from '@/helpers';
import { knobVars } from '@/previews/knob-vars';
import type { PreviewProps } from '@/previews/types';
import { Icon } from '@/ui';
import { InputWithIcon } from '@/ui';

type Styles = PreviewProps['styles'];

function buildVars(styles: Styles): CSSProperties {
  return {
    ...knobVars('input-with-icon', styles, {
      raw: [
        'borderColor', 'color', 'placeholderColor', 'iconColor',
        'hoverBg', 'hoverBorder', 'focusBorder', 'focusRing',
        'disabledBg', 'disabledBorder', 'disabledColor', 'disabledOpacity',
        'errorBg', 'errorBorder', 'errorColor',
      ],
      px: ['paddingX', 'paddingY', 'fontSize', 'iconSize', 'iconOffset', 'errorMessageSize'],
    }),
    ...(styles.backgroundColor != null && { '--uxm-input-with-icon-bg': styles.backgroundColor }),
    ...(styles.borderRadius != null && { '--uxm-input-with-icon-radius': `${styles.borderRadius}px` }),
    width: 320,
  } as CSSProperties;
}

export function InputWithIconPreview({ styles, variants }: PreviewProps) {
  const state = (variants.state as string) ?? 'default';
  return <InputWithIconDemo key={state} state={state} styles={styles} />;
}

// Keyed by state in the parent so changing the State knob remounts this
// sub-component and `useState` re-seeds — no effect needed to sync.
function InputWithIconDemo({ state, styles }: { state: string; styles: Styles }) {
  const isError = state === 'error';

  // Error: pre-fill with a query that has no matches so the message reads true.
  const [value, setValue] = useState(isError ? 'macroFoo ' : '');

  const cssVars = buildVars(styles);

  // Forced state classes live on the wrapper. The inner `__input`
  // receives the visual via descendant selectors in styles.css. The error
  // state is NOT forced here — it goes through the real `error` prop so the
  // preview exercises the component's own error path (class + message).
  const forcedClass = cn(
    state === 'hover' && 'uxm-input-with-icon--state-hover',
    state === 'focus' && 'uxm-input-with-icon--state-focus',
  );

  return (
    <div style={cssVars}>
      <InputWithIcon
        type="search"
        placeholder="Search…"
        // No `size`: the Icon Size knob reaches the glyph through the atom's
        // own CSS (`--uxm-input-with-icon-icon-size`), as it does in an app.
        icon={<Icon glyph="search" strokeWidth={1.5} />}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onClear={() => setValue('')}
        disabled={state === 'disabled'}
        error={isError ? 'No matching models.' : undefined}
        className={forcedClass || undefined}
      />
    </div>
  );
}
