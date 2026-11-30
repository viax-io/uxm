import type { PreviewProps } from '@/previews/types';
import { ButtonSecondary, Tooltip } from '@/ui';

import type { CSSProperties } from 'react';

/**
 * Renders the real `Tooltip` above a stand-in trigger and projects each
 * registry knob onto the `--uxm-tooltip-*` variable a save writes, so the
 * canvas runs tooltip.scss. `showArrow` is the component's prop.
 */
export function TooltipPreview({ styles }: PreviewProps) {
  const cssVars = {
    '--uxm-tooltip-background-color': styles.backgroundColor as string,
    '--uxm-tooltip-color': styles.color as string,
    '--uxm-tooltip-border-radius': `${styles.borderRadius}px`,
    '--uxm-tooltip-padding-x': `${styles.paddingX}px`,
    '--uxm-tooltip-padding-y': `${styles.paddingY}px`,
    '--uxm-tooltip-font-size': `${styles.fontSize}px`,
  } as CSSProperties;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <Tooltip style={cssVars} placement="top" showArrow={styles.showArrow !== false}>
        Copy to clipboard
      </Tooltip>
      <ButtonSecondary>Hover target</ButtonSecondary>
    </div>
  );
}
