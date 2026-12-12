import { useState, type CSSProperties } from 'react';

import { cn } from '@/helpers';
import { knobVars } from '@/previews/knob-vars';
import type { PreviewProps } from '@/previews/types';
import { Icon } from '@/ui';
import { SidebarNavItem } from '@/ui';

type Styles = PreviewProps['styles'];

const INTERACTIVE_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', glyph: 'grid' },
  { key: 'motions', label: 'Revenue Motions', glyph: 'sparkle' },
  { key: 'history', label: 'Business Interactions', glyph: 'history' },
];

/**
 * Project every registry knob as a `--uxm-sidebar-nav-item-*` custom
 * property on the wrapper. Both the static showcase and the interactive
 * list below read from the same vars; the showcase is inert so the
 * forced state isn't overridden by real input, and the interactive
 * list exercises `:hover` / `:focus-visible` / `:disabled` / `--active`
 * on real pointer + keyboard.
 */
function buildVars(styles: Styles): CSSProperties {
  return knobVars('sidebar-nav-item', styles, {
    raw: [
      'inactiveBg', 'inactiveText', 'hoverBg', 'hoverText', 'focusText', 'focusRing', 'activeBg',
      'activeText', 'disabledBg', 'disabledText', 'disabledOpacity', 'fontWeight', 'iconBg',
      'iconColor', 'iconCountBg', 'iconCountText',
    ],
    px: [
      'borderRadius', 'paddingX', 'paddingY', 'gap', 'fontSize', 'iconBoxSize', 'iconRadius',
      'iconSize',
    ],
  });
}

/**
 * Static showcase — ONE nav item rendered with the forced-state class
 * matching the State dropdown. Inert: `pointer-events: none` blocks
 * `:hover` from firing on mouse-over and `tabIndex={-1}` keeps the
 * anchor out of the focus order so `:focus-visible` can't fire from
 * real keyboard input. Hand-rendered (not the real `<SidebarNavItem>`
 * atom) because the atom doesn't expose a way to set the showcase-only
 * `--state-*` modifier class.
 */
function StaticShowcase({ state }: { state: string }) {
  const isActive = state === 'active';
  const isDisabled = state === 'disabled';
  return (
    <a
      href="#preview"
      onClick={(e) => e.preventDefault()}
      tabIndex={-1}
      aria-current={isActive ? 'page' : undefined}
      {...(isDisabled ? { 'aria-disabled': true } : {})}
      className={cn(
        'uxm-sidebar-nav-item',
        isActive && 'uxm-sidebar-nav-item--active',
        state === 'hover' && 'uxm-sidebar-nav-item--state-hover',
        state === 'focus' && 'uxm-sidebar-nav-item--state-focus',
      )}
      style={{ pointerEvents: 'none' }}
    >
      <span className="uxm-sidebar-nav-item__icon">
        <Icon glyph="grid" />
      </span>
      <span className="uxm-sidebar-nav-item__label">Dashboard</span>
    </a>
  );
}

export function SidebarNavItemPreview({ styles, variants }: PreviewProps) {
  const state = (variants.state as string) ?? 'default';
  const badgeVariant = (variants.badge as string) ?? 'off';
  const [activeKey, setActiveKey] = useState(INTERACTIVE_ITEMS[0].key);
  const cssVars = buildVars(styles);

  // Sample content for the persistent `badge` slot, driven by the Badge knob.
  // A checkmark (status marker) or a small count pill — both render inline via
  // `currentColor`, so the `--uxm-sidebar-nav-item-badge-color` default shows.
  const badgeFor = (i: number) => {
    if (badgeVariant === 'check') return <Icon glyph="check" size={14} />;
    if (badgeVariant === 'count') {
      return (
        <span style={{ fontSize: 11, fontVariantNumeric: 'tabular-nums' }}>{[3, 1, 8][i] ?? 0}</span>
      );
    }
    return undefined;
  };

  const sectionLabel = {
    fontSize: 11,
    color: 'var(--color-text-muted)',
    marginBottom: 12,
    letterSpacing: 0.5,
    textTransform: 'uppercase' as const,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32, minWidth: 260, ...cssVars } as CSSProperties}>
      <div>
        <div style={sectionLabel}>{state} state</div>
        <StaticShowcase state={state} />
      </div>

      {/* Interactive instance — three real <SidebarNavItem> atoms in a
          vertical list. Real `:hover` / `:focus-visible` and the
          aria-current="page" active styling exercise the production
          CSS via the projected vars above. Clicking a row makes it the
          active item. The State dropdown only carries through to
          `disabled` here (applied to the second item so the disabled
          styling reads alongside enabled rows); the rest are exercised
          by real pointer + keyboard. */}
      <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 16 }}>
        <div style={sectionLabel}>Interactive</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {INTERACTIVE_ITEMS.map((it, i) => (
            <SidebarNavItem
              key={it.key}
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setActiveKey(it.key);
              }}
              active={it.key === activeKey}
              disabled={state === 'disabled' && i === 1}
              icon={<Icon glyph={it.glyph} />}
              badge={badgeFor(i)}
              // "Count on Icon": the number a collapsed AppSidebar rail puts on
              // the tile corner (`statusCount`). 120 shows the 99+ cap.
              statusCount={badgeVariant === 'tile-count' ? [3, 12, 120][i] : undefined}
            >
              {it.label}
            </SidebarNavItem>
          ))}
        </div>
      </div>
    </div>
  );
}
