import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { BrandConfig } from '@/studio/lib/types';
import { generateOverridesCss } from '@/studio/persistence/generate-css';
import { HoverTooltip } from '@/ui';

import { compiledCss } from './compiled-css';

const tooltipCss = compiledCss('src/ui/tooltip/tooltip.scss');
const tableCss = compiledCss('src/ui/data-table/data-table.scss');

describe('Tooltip width (#288)', () => {
  afterEach(() => vi.useRealTimers());

  it('keeps a tooltip on one line until --uxm-tooltip-max-width is set', () => {
    expect(tooltipCss).toMatch(/\.uxm-tooltip__body \{[^}]*max-width: var\(--uxm-tooltip-max-width, none\);/);
    expect(tooltipCss).not.toMatch(/\.uxm-tooltip__body \{[^}]*white-space: nowrap/);
  });

  it("wraps DataTable's clamp tooltip at 360px, letting the app's knob win", () => {
    expect(tableCss).toMatch(
      /\.uxm-data-table__clamp-tooltip > \.uxm-tooltip__body \{[^}]*max-width: var\(--uxm-tooltip-max-width, 360px\);/,
    );
  });

  it('saves Max Width as the var the stylesheet reads', () => {
    const out = generateOverridesCss({ tooltip: { maxWidth: '320px' } }, {} as BrandConfig);
    expect(out).toContain('--uxm-tooltip-max-width: 320px;');
  });

  it('puts tooltipClassName on the portalled tooltip', () => {
    vi.useFakeTimers();
    render(
      <HoverTooltip content="Whole value" truncatedOnly={false} tooltipClassName="my-tip">
        <button type="button">Anchor</button>
      </HoverTooltip>,
    );
    fireEvent.mouseEnter(screen.getByRole('button', { name: 'Anchor' }));
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(screen.getByRole('tooltip')).toHaveClass('uxm-tooltip', 'my-tip');
  });
});
