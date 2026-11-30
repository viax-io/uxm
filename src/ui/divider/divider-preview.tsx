import type { PreviewProps } from '@/previews/types';
import { Divider } from '@/ui';

import type { CSSProperties } from 'react';

/**
 * Renders the real `Divider` and projects each registry knob onto the
 * `--uxm-divider-*` variable a save writes, so the canvas runs divider.scss.
 * `showLabel` is a canvas control: it picks the labelled form.
 */
export function DividerPreview({ styles }: PreviewProps) {
  const cssVars = {
    '--uxm-divider-color': styles.color as string,
    '--uxm-divider-thickness': `${styles.thickness}px`,
    '--uxm-divider-label-color': styles.labelColor as string,
    '--uxm-divider-label-size': `${styles.labelSize}px`,
    '--uxm-divider-gap': `${styles.gap}px`,
    width: 380,
  } as CSSProperties;

  return <Divider style={cssVars} label={styles.showLabel ? 'Section' : undefined} />;
}
