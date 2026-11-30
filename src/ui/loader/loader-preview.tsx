import type { PreviewProps } from '@/previews/types';
import { Loader } from '@/ui';
import type { LoaderLayout, LoaderVariant } from '@/ui';

import type { CSSProperties } from 'react';

/**
 * Renders the real `Loader` and projects each styling knob onto the
 * `--uxm-loader-*` variable a save writes, so the canvas runs loader.scss.
 * `message` and `messageInterval` are the component's props (preview-only
 * knobs: a save never writes them).
 */
export function LoaderPreview({ styles, variants }: PreviewProps) {
  const cssVars = {
    '--uxm-loader-size': `${styles.size}px`,
    '--uxm-loader-color': styles.color as string,
    '--uxm-loader-track-color': styles.trackColor as string,
    '--uxm-loader-bar-width': `${styles.barWidth}px`,
    '--uxm-loader-message-size': `${styles.messageSize}px`,
    '--uxm-loader-message-color': styles.messageColor as string,
    '--uxm-loader-gap': `${styles.gap}px`,
    '--uxm-loader-speed': `${styles.speed}ms`,
  } as CSSProperties;

  return (
    <Loader
      style={cssVars}
      variant={(variants.variant as LoaderVariant) ?? 'spinner'}
      layout={(variants.layout as LoaderLayout) ?? 'stacked'}
      message={(styles.message as string) || undefined}
      messageInterval={styles.messageInterval as number}
    />
  );
}
