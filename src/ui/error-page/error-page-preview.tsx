import type { PreviewProps } from '@/previews/types';
import { ButtonPrimary, ButtonTertiary, ErrorPage, Icon } from '@/ui';

import type { CSSProperties } from 'react';

const COPY: Record<string, { code: string; title: string; message: string; primary: string; secondary?: string }> = {
  '404': {
    code: '404',
    title: 'Page not found',
    message: "We couldn't find what you were looking for. The link may be broken, or the page may have moved.",
    primary: 'Back to Dashboard',
  },
  '500': {
    code: '500',
    title: 'Something went wrong',
    message: 'We hit an unexpected error. Try again, or head back to the dashboard.',
    primary: 'Try again',
    secondary: 'Back to Dashboard',
  },
  empty: {
    code: '',
    title: 'Nothing here yet',
    message: 'Once you create your first item it will show up here.',
    primary: 'Create one',
  },
};

/**
 * Renders the real `ErrorPage` and projects each registry knob onto the
 * `--uxm-error-page-*` variable a save writes, so the canvas runs
 * error-page.scss, the brand heading chains included.
 */
export function ErrorPagePreview({ styles, variants }: PreviewProps) {
  const cfg = COPY[variants.variant as string] ?? COPY['404'];

  const cssVars = {
    '--uxm-error-page-code-size': `${styles.codeSize}px`,
    '--uxm-error-page-code-color': styles.codeColor as string,
    '--uxm-error-page-title-size': `${styles.titleSize}px`,
    '--uxm-error-page-title-color': styles.titleColor as string,
    '--uxm-error-page-message-size': `${styles.messageSize}px`,
    '--uxm-error-page-message-color': styles.messageColor as string,
    '--uxm-error-page-message-max-width': `${styles.messageMaxWidth}px`,
    '--uxm-error-page-icon-bg': styles.iconBg as string,
    '--uxm-error-page-icon-color': styles.iconColor as string,
    '--uxm-error-page-icon-size': `${styles.iconSize}px`,
    width: 620,
  } as CSSProperties;

  return (
    <ErrorPage
      style={cssVars}
      // The glyph is the app's own node, so its size doesn't follow the
      // Icon Tile Size knob; 28px is half the default tile.
      icon={<Icon glyph="question-mark-circle" size={28} strokeWidth={1.5} />}
      code={cfg.code || undefined}
      title={cfg.title}
      message={cfg.message}
      primaryAction={<ButtonPrimary>{cfg.primary}</ButtonPrimary>}
      secondaryAction={cfg.secondary ? <ButtonTertiary>{cfg.secondary}</ButtonTertiary> : undefined}
    />
  );
}
