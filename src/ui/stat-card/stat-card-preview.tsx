import type { PreviewProps } from '@/previews/types';
import { StatCard } from '@/ui';

import type { CSSProperties } from 'react';

const stats = [
  { label: 'Total Revenue', value: '$48.2K', trend: '+12.5%', up: true },
  { label: 'Active Users', value: '2,847', trend: '+8.2%', up: true },
  { label: 'Churn Rate', value: '3.1%', trend: '+0.4%', up: false },
];

/** Must match `padding` in the studio registry. */
const PADDING_DEFAULT = 24;

/**
 * Renders the real `StatCard` and projects each registry knob onto the
 * `--uxm-stat-card-*` variable a save writes, so the canvas runs stat-card.scss.
 *
 * Case and tracking: projected only once set. The stylesheet has no fallback
 * for them (unset = inherit), so projecting the registry default would show
 * `none` / `0em` where production inherits.
 */
export function StatCardPreview({ styles }: PreviewProps) {
  const cssVars = {
    '--uxm-stat-card-background-color': styles.backgroundColor as string,
    '--uxm-stat-card-background': (styles.background as string) || undefined,
    '--uxm-stat-card-border-color': styles.borderColor as string,
    '--uxm-stat-card-border-radius': `${styles.borderRadius}px`,
    // Omitted at the default: the stylesheet's `16px 20px` has no single-number
    // equivalent, so the canvas runs the fallback an app gets.
    '--uxm-stat-card-padding': styles.padding === PADDING_DEFAULT ? undefined : `${styles.padding}px`,
    '--uxm-stat-card-value-size': `${styles.valueSize}px`,
    '--uxm-stat-card-label-size': `${styles.labelSize}px`,
    '--uxm-stat-card-label-text-transform':
      styles.labelTextTransform !== 'inherit' ? (styles.labelTextTransform as string) : undefined,
    '--uxm-stat-card-label-letter-spacing': styles.labelLetterSpacing ? `${styles.labelLetterSpacing}em` : undefined,
    '--uxm-stat-card-trend-up-color': styles.trendUpColor as string,
    '--uxm-stat-card-trend-down-color': styles.trendDownColor as string,
  } as CSSProperties;

  return (
    <div style={{ display: 'flex', gap: 16 }}>
      {stats.map((stat) => (
        <StatCard
          key={stat.label}
          style={cssVars}
          label={stat.label}
          value={stat.value}
          trend={stat.trend}
          trendDirection={stat.up ? 'up' : 'down'}
        />
      ))}
    </div>
  );
}
