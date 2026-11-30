import type { PreviewProps } from '@/previews/types';
import { Toast } from '@/ui';
import type { ToastVariant } from '@/ui';

import type { CSSProperties } from 'react';

const VARIANTS: ToastVariant[] = ['success', 'info', 'warning', 'error'];

const SAMPLE: Record<ToastVariant, string> = {
  success: 'Email copied',
  info: 'Sync started',
  warning: 'Working offline — changes queued',
  error: 'Import failed',
};

/**
 * Renders the real `Toast` and projects each registry knob onto the
 * `--uxm-toast-*` variable a save writes, so the canvas runs toast.scss. The
 * per-variant icon colours (`successAccent` → `--uxm-toast-success-accent`)
 * are all projected; only the current variant's class reads its own.
 *
 * The toast sits top-right on a surface standing in for a page, where the
 * Toaster docks it by default.
 */
export function ToastPreview({ styles, variants }: PreviewProps) {
  const requested = variants.variant as ToastVariant;
  const variant = VARIANTS.includes(requested) ? requested : 'success';

  const cssVars: Record<string, string> = {
    '--uxm-toast-background-color': styles.backgroundColor as string,
    '--uxm-toast-color': styles.color as string,
    '--uxm-toast-border-color': styles.borderColor as string,
    '--uxm-toast-border-radius': `${styles.borderRadius}px`,
    '--uxm-toast-padding-x': `${styles.paddingX}px`,
    '--uxm-toast-padding-y': `${styles.paddingY}px`,
    '--uxm-toast-font-size': `${styles.fontSize}px`,
    '--uxm-toast-icon-size': `${styles.iconSize}px`,
  };
  for (const v of VARIANTS) cssVars[`--uxm-toast-${v}-accent`] = styles[`${v}Accent`] as string;

  return (
    <div
      style={{
        width: '100%',
        minHeight: 240,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'flex-end',
        padding: 24,
        backgroundColor: 'var(--color-surface-alt)',
        borderRadius: 8,
        overflow: 'hidden',
      }}
    >
      <div style={{ width: 380, maxWidth: '100%' }}>
        <Toast
          style={cssVars as CSSProperties}
          variant={variant}
          message={SAMPLE[variant]}
          // The error sample shows the optional action, so the canvas covers
          // that slot too. No-op handlers: the preview is static.
          action={variant === 'error' ? { label: 'Retry', onClick: () => {} } : undefined}
          onDismiss={() => {}}
        />
      </div>
    </div>
  );
}
