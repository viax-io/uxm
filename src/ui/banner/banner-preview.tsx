import type { PreviewProps } from '@/previews/types';
import { Banner } from '@/ui';
import type { BannerVariant } from '@/ui';

import type { CSSProperties } from 'react';

const VARIANTS: BannerVariant[] = ['success', 'info', 'warning', 'error'];

const LABEL: Record<BannerVariant, string> = {
  success: 'Success',
  info: 'Info',
  warning: 'Warning',
  error: 'Error',
};

/**
 * Renders the real `Banner` and projects the knobs onto the variables a save
 * writes, so the canvas runs banner.scss. Colour knobs are variant-scoped
 * (`successBg` → `--uxm-banner-success-bg`); the registry passes all twelve,
 * since `showWhen` only filters the Properties panel, so each is projected
 * and only the current variant's class reads its three.
 */
export function BannerPreview({ styles, variants }: PreviewProps) {
  const requested = variants.variant as BannerVariant;
  const variant = VARIANTS.includes(requested) ? requested : 'success';

  const cssVars: Record<string, string> = {
    '--uxm-banner-border-radius': `${styles.borderRadius}px`,
    '--uxm-banner-border-width': `${styles.borderWidth}px`,
    '--uxm-banner-padding-x': `${styles.paddingX}px`,
    '--uxm-banner-padding-y': `${styles.paddingY}px`,
    '--uxm-banner-font-size': `${styles.fontSize}px`,
  };
  // The start width falls back to Border Width, so it's projected only once
  // moved off its 1px default, as Card's edge widths are; otherwise a 0 or 3px
  // Border Width would preview with a 1px leading edge a save never writes.
  // The cost: a start saved at exactly 1px (an imported theme) previews as
  // following Border Width, while an app draws it at 1px.
  if (styles.borderStartWidth !== undefined && styles.borderStartWidth !== 1) {
    cssVars['--uxm-banner-border-start-width'] = `${styles.borderStartWidth as number}px`;
  }
  for (const v of VARIANTS) {
    cssVars[`--uxm-banner-${v}-bg`] = styles[`${v}Bg`] as string;
    cssVars[`--uxm-banner-${v}-text`] = styles[`${v}Text`] as string;
    cssVars[`--uxm-banner-${v}-border`] = styles[`${v}Border`] as string;
  }

  return (
    <Banner
      variant={variant}
      style={{ ...cssVars, width: 380 } as CSSProperties}
      title={`${LABEL[variant]} banner`}
      // A no-op handler, so the canvas shows the dismiss button as part of
      // the atom's surface.
      onDismiss={() => {}}
    >
      This is an example {variant} banner — persistent until the user dismisses it or the
      consumer removes it from state.
    </Banner>
  );
}
