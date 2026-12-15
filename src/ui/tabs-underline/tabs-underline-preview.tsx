import { useState, type CSSProperties } from 'react';

import { DemoSection } from '@/previews/demo-section';
import { knobVars } from '@/previews/knob-vars';
import type { PreviewProps } from '@/previews/types';
import { Icon } from '@/ui';
import { TabsUnderline } from '@/ui';

type Styles = PreviewProps['styles'];

const INTERACTIVE_TABS = [
  { key: 'overview', label: 'Overview', glyph: 'list' },
  { key: 'activity', label: 'Activity', glyph: 'clock' },
  { key: 'settings', label: 'Settings', glyph: 'settings' },
];

// Enough tabs to overflow the narrow frame below, so the "+n more" fold shows.
const OVERFLOW_TABS = [
  'Overview', 'Lines', 'Pricing', 'Participants', 'Lifecycle', 'Documents',
  'History', 'Related', 'Integrations', 'Settings',
].map((label) => ({ value: label.toLowerCase(), label }));

/**
 * Project every registry knob as a `--uxm-tabs-underline-*` custom
 * property on the wrapper. Both views below read from the same vars —
 * the static showcase is inert (pointer-events: none + tabIndex={-1}),
 * while the interactive instance below exercises the production
 * `:hover` / `:focus-visible` / `:disabled` rules on real input.
 */
function buildVars(styles: Styles): CSSProperties {
  return {
    ...knobVars('tabs-underline', styles, {
      raw: [
        'trackBorderColor', 'inactiveText', 'hoverText', 'focusText', 'focusRing', 'activeText',
        'barColor', 'disabledText', 'disabledOpacity', 'fontWeight', 'textTransform',
      ],
      px: [
        'trackBorderWidth', 'gap', 'barHeight', 'barRadius', 'paddingX', 'paddingY', 'fontSize',
        'iconSize', 'iconGap',
      ],
      em: ['letterSpacing'],
    }),
    '--uxm-tabs-underline-white-space': styles.whiteSpace && styles.whiteSpace !== 'inherit' ? (styles.whiteSpace as string) : undefined,
  } as CSSProperties;
}

/**
 * Static showcase — ONE tab of the real `<TabsUnderline>`, with the forced
 * state mirroring the State dropdown through the option's `className` (the
 * `--state-hover` / `--state-focus` classes share the real pseudos' rules).
 * Inert, so a real hover or Tab press can't add a second state on top; that
 * also takes it out of the accessibility tree, deliberately: it is a picture
 * of a state, and the interactive instance below is the one to operate.
 */
function StaticShowcase({ state }: { state: string }) {
  // Suppress the track's bottom rule in the showcase. The track is
  // shared across all states (the State dropdown doesn't affect it),
  // so it doesn't belong in a per-state mock — and under a single tab
  // the short rule reads as ambiguous (easily mistaken for the active-
  // state underline bar). The interactive instance below shows the
  // full track context across three tabs.
  return (
    <div inert>
      <TabsUnderline
        style={{ borderBottom: 'none' }}
        value={state === 'active' ? 'overview' : ''}
        options={[{
          value: 'overview',
          label: 'Overview',
          icon: <Icon glyph="list" />,
          disabled: state === 'disabled',
          className: state === 'hover' || state === 'focus' ? `uxm-tabs-underline__tab--state-${state}` : undefined,
        }]}
      />
    </div>
  );
}

export function TabsUnderlinePreview({ styles, variants }: PreviewProps) {
  const state = (variants.state as string) ?? 'default';
  const [active, setActive] = useState(INTERACTIVE_TABS[0].key);
  const [overflowActive, setOverflowActive] = useState(OVERFLOW_TABS[0].value);
  const cssVars = buildVars(styles);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32, ...cssVars } as CSSProperties}>
      <DemoSection label={<>{state} state</>}>
        <StaticShowcase state={state} />
      </DemoSection>

      {/* Interactive instance — full <TabsUnderline> atom with three
          options. Real `:hover` / `:focus-visible` / selection toggles
          exercise the production CSS via the projected vars above. The
          State dropdown only carries through to `disabled` here; the
          remaining states are exercised by real pointer + keyboard. */}
      <DemoSection label="Interactive" divided>
        <TabsUnderline
          value={active}
          onChange={setActive}
          options={INTERACTIVE_TABS.map((t) => ({
            value: t.key,
            label: t.label,
            icon: <Icon glyph={t.glyph} />,
            disabled: state === 'disabled',
          }))}
        />
      </DemoSection>

      {/* overflow="menu" in a frame that can be dragged narrower or wider
          (bottom-right corner): the tabs that don't fit fold into "+n more",
          and the active one always stays in the row. */}
      <DemoSection label="Overflow menu" divided>
        <div style={{ width: 420, minWidth: 160, maxWidth: '100%', resize: 'horizontal', overflow: 'auto', paddingBottom: 4 }}>
          <TabsUnderline
            overflow="menu"
            aria-label="Record"
            value={overflowActive}
            onChange={setOverflowActive}
            options={OVERFLOW_TABS}
          />
        </div>
      </DemoSection>
    </div>
  );
}
