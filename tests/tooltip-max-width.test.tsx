import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { BrandConfig } from '@/studio/lib/types';
import { generateOverridesCss } from '@/studio/persistence/generate-css';
import { DataTable, HoverTooltip } from '@/ui';

import { compiledCss } from './compiled-css';

const tooltipCss = compiledCss('src/ui/tooltip/tooltip.scss');
const tableCss = compiledCss('src/ui/data-table/data-table.scss');
const sidebarCss = compiledCss('src/ui/app-sidebar/app-sidebar.scss');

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

  it("gives the clamp's tooltip its class, so the 360px rule reaches it", () => {
    vi.useFakeTimers();
    const { container } = render(
      <DataTable
        columns={[{ key: 'description', header: 'Description', maxWidth: 120 }]}
        rows={[{ id: '1', description: 'A long description' }]}
        rowKey={(r) => r.id}
      />,
    );
    const clamp = container.querySelector('.uxm-data-table__clamp') as HTMLElement;
    // jsdom has no layout, so make the clamp read as cut.
    Object.defineProperty(clamp, 'scrollWidth', { value: 400 });
    Object.defineProperty(clamp, 'clientWidth', { value: 120 });
    fireEvent.mouseEnter(clamp);
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(screen.getByRole('tooltip')).toHaveClass('uxm-data-table__clamp-tooltip');
  });

  it('gives a clampLines cell the same tooltip class', () => {
    vi.useFakeTimers();
    const { container } = render(
      <DataTable
        columns={[{ key: 'description', header: 'Description', clampLines: 2 }]}
        rows={[{ id: '1', description: 'A long description' }]}
        rowKey={(r) => r.id}
      />,
    );
    const clamp = container.querySelector('.uxm-data-table__clamp') as HTMLElement;
    // Cut downwards: two lines shown, more below.
    Object.defineProperty(clamp, 'scrollHeight', { value: 80 });
    Object.defineProperty(clamp, 'clientHeight', { value: 40 });
    fireEvent.mouseEnter(clamp);
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(screen.getByRole('tooltip')).toHaveClass('uxm-data-table__clamp-tooltip');
  });

  it("keeps the collapsed rail's flyout on one line", () => {
    expect(sidebarCss).toMatch(
      /\.uxm-app-sidebar__flyout \.uxm-tooltip__body \{[^}]*max-width: none;[^}]*white-space: nowrap;/,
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
