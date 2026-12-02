import { useState } from 'react';

import type { PreviewProps } from '@/previews/types';
import { AppTabBar } from '@/ui';
import type { AppTabBarIndicator } from '@/ui';

import type { CSSProperties } from 'react';

const ITEMS = [
  { key: 'home', label: 'Home', icon: 'home' },
  { key: 'quotes', label: 'Quotes', icon: 'document-text', count: 2 },
  { key: 'orders', label: 'Orders', icon: 'business-interaction' },
  { key: 'invoices', label: 'Invoices', icon: 'coins' },
];

const MORE = [
  { key: 'deliveries', label: 'Deliveries' },
  { key: 'rebates', label: 'Rebates' },
  { key: 'company', label: 'Company' },
];

/**
 * A phone-width frame (375px) with a page above and the bar at its foot, as
 * `PageShell bottomBar` places it. Interactive: picking an item, or a page
 * under More, moves the current mark.
 */
export function AppTabBarPreview({ styles, variants }: PreviewProps) {
  const [value, setValue] = useState('quotes');
  const indicator = (variants.indicator as AppTabBarIndicator | undefined) ?? 'pill';
  const cssVars = {
    '--uxm-app-tab-bar-bg': styles.backgroundColor as string,
    '--uxm-app-tab-bar-border-color': styles.borderColor as string,
    '--uxm-app-tab-bar-item-color': styles.itemColor as string,
    '--uxm-app-tab-bar-item-active-color': styles.itemActiveColor as string,
    '--uxm-app-tab-bar-indicator-color': styles.indicatorColor as string,
    '--uxm-app-tab-bar-height': `${styles.height}px`,
    '--uxm-app-tab-bar-icon-size': `${styles.iconSize}px`,
    '--uxm-app-tab-bar-label-font-size': `${styles.labelFontSize}px`,
    '--uxm-app-tab-bar-label-font-weight': styles.labelFontWeight as string,
    '--uxm-app-tab-bar-label-text-transform': styles.labelTextTransform as string,
    '--uxm-app-tab-bar-count-bg': styles.countBg as string,
    '--uxm-app-tab-bar-count-text': styles.countText as string,
  } as CSSProperties;
  const label = [...ITEMS, ...MORE].find((i) => i.key === value)?.label ?? '';

  return (
    <div
      style={{
        border: '1px solid var(--color-border)',
        borderRadius: 16,
        display: 'flex',
        flexDirection: 'column',
        height: 360,
        overflow: 'hidden',
        width: 375,
        maxWidth: '100%',
        background: 'var(--color-surface)',
        ...cssVars,
      }}
    >
      <div style={{ flex: 1, padding: 16, color: 'var(--color-text)', fontSize: 15, fontWeight: 600 }}>{label}</div>
      <AppTabBar
        aria-label="Main"
        indicator={indicator}
        value={value}
        items={ITEMS.map((item) => ({ ...item, onSelect: () => setValue(item.key) }))}
        more={{ items: MORE.map((m) => ({ ...m, onSelect: () => setValue(m.key) })) }}
      />
    </div>
  );
}
