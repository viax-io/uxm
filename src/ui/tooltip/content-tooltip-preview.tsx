import type { PreviewProps } from '@/previews/types';
import { ContentTooltip, Icon, InlineAction, Stack } from '@/ui';

import type { CSSProperties } from 'react';

/**
 * Renders the real `ContentTooltip` and projects each styling knob onto the
 * `--uxm-content-tooltip-*` variable a save writes, so the canvas runs
 * tooltip.scss. `shadow` is the component's prop.
 *
 * The body is the app's own content, so it uses library atoms with their
 * defaults. `titleSize` reaches nothing: ContentTooltip has no title element,
 * so an app never sees the knob either (whether to drop it is open).
 */
export function ContentTooltipPreview({ styles }: PreviewProps) {
  const cssVars = {
    '--uxm-content-tooltip-background-color': styles.backgroundColor as string,
    '--uxm-content-tooltip-border-color': styles.borderColor as string,
    '--uxm-content-tooltip-border-radius': `${styles.borderRadius}px`,
    '--uxm-content-tooltip-padding': `${styles.padding}px`,
    '--uxm-content-tooltip-max-width': `${styles.maxWidth}px`,
  } as CSSProperties;

  return (
    <ContentTooltip style={cssVars} shadow={!!styles.shadow}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        <span style={{ color: 'var(--color-accent-bold)', display: 'inline-flex', flexShrink: 0 }}>
          <Icon glyph="sparkle" size={18} strokeWidth={1.5} />
        </span>
        <Stack gap={4}>
          <strong style={{ color: 'var(--color-text)', fontSize: 14 }}>Quick Actions</strong>
          <span style={{ color: 'var(--color-text-muted)', fontSize: 12, lineHeight: 1.5 }}>
            Use keyboard shortcuts to speed up your workflow. Press ? to see them all.
          </span>
          <InlineAction>Learn more</InlineAction>
        </Stack>
      </div>
    </ContentTooltip>
  );
}
