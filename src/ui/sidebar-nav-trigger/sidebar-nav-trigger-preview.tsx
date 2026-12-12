import { cn } from '@/helpers';
import { knobVars } from '@/previews/knob-vars';
import type { PreviewProps } from '@/previews/types';
import { Avatar, Icon } from '@/ui';

import { SidebarNavTrigger, type SidebarNavTriggerVariant } from './sidebar-nav-trigger';

import type { CSSProperties } from 'react';

type Styles = PreviewProps['styles'];

/**
 * Project every registry knob onto its CSS custom property. Names follow
 * `--uxm-sidebar-nav-trigger-{kebab(key)}`, which is exactly what generate-css's
 * kebab fallback produces — so no PER_COMPONENT_MAPPING entry is needed.
 */
function buildVars(styles: Styles): CSSProperties {
  return knobVars('sidebar-nav-trigger', styles, {
    raw: [
      'bg', 'hoverBg', 'outlinedBg', 'outlinedBorder', 'focusRing', 'fontWeight', 'valueColor',
      'captionFontWeight', 'captionTextTransform', 'captionColor', 'iconColor', 'trailingColor',
    ],
    px: [
      'paddingX', 'paddingY', 'gap', 'borderRadius', 'fontSize', 'captionFontSize', 'captionGap',
      'collapsedSize', 'iconSize',
    ],
    em: ['captionLetterSpacing'],
  });
}

/**
 * ONE specimen, driven entirely by the pickers.
 *
 * It used to be two rows — a switcher above an account row — to show that one
 * component serves both ends of the rail. But only the first row followed
 * `variant` and `state`, while the slot toggles moved both, so nothing told you
 * which picker reached which row. A showcase that is half-driven is worse than
 * one that shows less: the reader cannot trust what they are looking at.
 *
 * The account case is not lost, it moved into a picker. `mark` chooses `Icon`,
 * `Avatar` or nothing — and `Avatar` is the case worth keeping, since it proves
 * the slot paints no tile and does not squeeze a child that brings its own
 * size. The caption and value follow the mark, because an avatar beside a
 * workspace name would misrepresent what the atom is for.
 *
 * `open` and `disabled` are applied as the real `aria-expanded="true"` and
 * `disabled` attributes rather than classes — those ARE the atom's selectors for
 * those states, so the picker exercises the production mechanism instead of
 * imitating it. Only hover and focus need the atom's `--state-hover` /
 * `--state-focus` classes, since neither a pointer nor the tab ring can be
 * parked where the picker wants them; those share a declaration block with the
 * real pseudo-selectors, so a forced state cannot drift from the real one.
 */
export function SidebarNavTriggerPreview({ styles, variants }: PreviewProps & { componentId: string }) {
  const state = (variants.state as string) ?? 'default';
  const variant = ((variants.variant as string) ?? 'outlined') as SidebarNavTriggerVariant;
  const mark = (variants.mark as string) ?? 'icon';
  const withCaption = (variants.withCaption ?? 'yes') === 'yes';
  const captionPlacement = ((variants.captionPlacement as string) ?? 'above') as 'above' | 'below';
  const withTrailing = (variants.withTrailing ?? 'yes') === 'yes';
  const collapsed = (variants.collapsed ?? 'no') === 'yes';

  const isAccount = mark === 'avatar';
  const markNode = isAccount
    // `small` (32px) in the collapsed rail, inside the 46px tile — the tile is
    // a surface AROUND the mark, not a frame hugging it. Sizing the mark is the
    // consumer's call; the atom will not shrink one for them.
    ? <Avatar initials="DR" size={collapsed ? 'small' : 'medium'} />
    : mark === 'icon'
      ? <Icon glyph="product" size={18} />
      : undefined;

  const cssVars = buildVars(styles);

  const sectionLabel: CSSProperties = {
    fontSize: 11,
    color: 'var(--color-text-muted)',
    marginBottom: 12,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32, ...cssVars } as CSSProperties}>
      <div>
        <div style={sectionLabel}>
          {state} state · {variant}{collapsed ? ' · collapsed' : ''}
        </div>
        {/* A rail-width column: these rows are always full-bleed inside a
            sidebar, and reviewing one at page width would hide every
            truncation decision the atom makes. Collapsed drops to the 64px
            rail `app-sidebar` actually uses — reviewing that mode at 260px
            would hide the only thing it changes. */}
        <div style={{ width: collapsed ? 64 : 260 }}>
          <SidebarNavTrigger
            variant={variant}
            collapsed={collapsed}
            title={collapsed ? (isAccount ? 'dan@acme.com' : 'order-processing') : undefined}
            aria-expanded={state === 'open' ? true : undefined}
            disabled={state === 'disabled' || undefined}
            className={cn(
              state === 'hover' && 'uxm-sidebar-nav-trigger--state-hover',
              state === 'focus' && 'uxm-sidebar-nav-trigger--state-focus',
            )}
            icon={markNode}
            caption={withCaption ? (isAccount ? 'Tenant owner' : 'Workspace') : undefined}
            captionPlacement={captionPlacement}
            trailing={withTrailing ? <Icon glyph="chevron-down" size={16} /> : undefined}
          >
            {isAccount ? 'dan@acme.com' : 'order-processing'}
          </SidebarNavTrigger>
        </div>
      </div>
    </div>
  );
}
