import type { PreviewProps } from '@/previews/types';
import { Tag, TimelineEntry } from '@/ui';

import type { CSSProperties } from 'react';

/** Must match `contentPadding` in the studio registry. */
const CONTENT_PADDING_DEFAULT = 10;

/**
 * Renders the real `TimelineEntry` and projects each registry knob onto the
 * `--uxm-timeline-entry-*` variable a save writes, so the canvas runs
 * timeline-entry.scss. The registry's `past` state is the component's `idle`.
 */
export function TimelineEntryPreview({ styles, variants }: PreviewProps) {
  const active = (variants.state ?? 'active') === 'active';

  const cssVars = {
    '--uxm-timeline-entry-dot-color': styles.dotColor as string,
    '--uxm-timeline-entry-dot-idle-color': styles.dotIdleColor as string,
    '--uxm-timeline-entry-dot-size': `${styles.dotSize}px`,
    '--uxm-timeline-entry-dot-ring-color': styles.dotRingColor as string,
    '--uxm-timeline-entry-line-color': styles.lineColor as string,
    '--uxm-timeline-entry-line-width': `${styles.lineWidth}px`,
    '--uxm-timeline-entry-content-bg': styles.contentBg as string,
    '--uxm-timeline-entry-content-border-color': styles.contentBorderColor as string,
    '--uxm-timeline-entry-content-radius': `${styles.contentRadius}px`,
    // Omitted at the default: the stylesheet's `6px 12px` has no single-number
    // equivalent, so the canvas runs the fallback an app gets.
    '--uxm-timeline-entry-content-padding':
      styles.contentPadding === CONTENT_PADDING_DEFAULT ? undefined : `${styles.contentPadding}px`,
    '--uxm-timeline-entry-gap': `${styles.gap}px`,
    '--uxm-timeline-entry-title-size': `${styles.titleSize}px`,
    '--uxm-timeline-entry-title-color': styles.titleColor as string,
    '--uxm-timeline-entry-meta-size': `${styles.metaSize}px`,
    '--uxm-timeline-entry-meta-color': styles.metaColor as string,
    width: 360,
  } as CSSProperties;

  return active ? (
    <TimelineEntry
      style={cssVars}
      state="active"
      title={
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          v0.7.0
          <Tag type="accent" size="small">Live</Tag>
        </span>
      }
      trailing="7n · 9t"
      meta="Today at 14:32 · Sarah Chen"
    />
  ) : (
    <TimelineEntry
      style={cssVars}
      state="idle"
      title="v0.6.2"
      trailing="6n · 8t"
      meta="Yesterday at 09:15 · Marcus Rivera"
    />
  );
}
