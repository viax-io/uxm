import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { TabsUnderline } from '@/ui';
import type { TabsUnderlineProps } from '@/ui';

/**
 * TabsUnderline's `overflow="menu"`: tabs that don't fit fold into a "+n more"
 * menu beside the tablist, and the active tab always stays in the row.
 *
 * jsdom has no layout, so widths are stubbed: every tab is 80px wide, the
 * trigger 90px, the gap 0 (no stylesheet), and the strip `stripWidth`. At
 * 300px that leaves 210px beside the trigger: two tabs.
 */
const OPTIONS = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'].map((label) => ({
  value: label.toLowerCase(),
  label,
}));

let stripWidth = 300;
const proto = Element.prototype;
const originalRect = proto.getBoundingClientRect;

beforeEach(() => {
  stripWidth = 300;
  proto.getBoundingClientRect = function (this: Element) {
    const el = this as HTMLElement;
    let width = 0;
    if (el.classList.contains('uxm-tabs-underline--overflow-menu')) width = stripWidth;
    else if (el.dataset.measure === 'tab') width = 80;
    else if (el.dataset.measure === 'more') width = 90;
    return { x: 0, y: 0, top: 0, left: 0, right: width, bottom: 0, width, height: 0, toJSON() {} } as DOMRect;
  };
});

afterEach(() => {
  proto.getBoundingClientRect = originalRect;
});

const strip = (props: Partial<TabsUnderlineProps> = {}) => (
  <TabsUnderline overflow="menu" aria-label="Record" options={OPTIONS} {...props} />
);
const tabNames = () => screen.getAllByRole('tab').map((t) => t.textContent);
const trigger = () => screen.queryByRole('button', { name: /more/ });

describe('TabsUnderline overflow="menu"', () => {
  it('leaves the default strip as it was: the root is the tablist', () => {
    const { container } = render(<TabsUnderline aria-label="Record" options={OPTIONS} />);
    expect(container.firstElementChild).toHaveAttribute('role', 'tablist');
    expect(container.querySelector('.uxm-tabs-underline__ruler')).toBeNull();
    expect(tabNames()).toHaveLength(5);
  });

  it('shows every tab and no trigger when they all fit', () => {
    stripWidth = 1000;
    render(strip());
    expect(tabNames()).toEqual(['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo']);
    expect(trigger()).toBeNull();
  });

  it('folds what doesn’t fit into "+n more", outside the tablist', async () => {
    const user = userEvent.setup();
    render(strip());
    expect(tabNames()).toEqual(['Alpha', 'Bravo']);
    const more = trigger();
    expect(more).toHaveTextContent('+3 more');
    expect(screen.getByRole('tablist', { name: 'Record' })).not.toContainElement(more);
    await user.click(more!);
    const menu = screen.getByRole('menu', { name: 'More tabs' });
    expect(within(menu).getAllByRole('menuitem').map((i) => i.textContent)).toEqual(['Charlie', 'Delta', 'Echo']);
  });

  it('keeps a folded active tab in the row, in the last slot', () => {
    render(strip({ defaultValue: 'echo' }));
    expect(tabNames()).toEqual(['Alpha', 'Echo']);
    expect(screen.getByRole('tab', { name: 'Echo' })).toHaveAttribute('aria-selected', 'true');
    expect(trigger()).toHaveTextContent('+3 more');
  });

  it('brings a tab picked from the menu into the row and focuses it', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(strip({ onChange }));
    await user.click(trigger()!);
    await user.click(screen.getByRole('menuitem', { name: 'Delta' }));
    expect(onChange).toHaveBeenCalledWith('delta');
    expect(tabNames()).toEqual(['Alpha', 'Delta']);
    await waitFor(() => expect(screen.getByRole('tab', { name: 'Delta' })).toHaveFocus());
  });

  it('moves with the arrow keys between the tabs in the row only', async () => {
    const user = userEvent.setup();
    render(strip());
    act(() => screen.getByRole('tab', { name: 'Alpha' }).focus());
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Bravo' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    // The row ends at Bravo: the folded tabs are reached through the menu,
    // the next Tab stop.
    expect(screen.getByRole('tab', { name: 'Bravo' })).toHaveFocus();
    expect(tabNames()).toEqual(['Alpha', 'Bravo']);
    await user.tab();
    expect(trigger()).toHaveFocus();
  });

  it('names the tablist, not the frame, with aria-label', () => {
    const { container } = render(strip());
    const root = container.firstElementChild as HTMLElement;
    expect(root).not.toHaveAttribute('role');
    expect(root).not.toHaveAttribute('aria-label');
    expect(screen.getByRole('tablist')).toHaveAttribute('aria-label', 'Record');
  });

  it('keeps the measuring row out of the accessibility tree', () => {
    const { container } = render(strip());
    const ruler = container.querySelector('.uxm-tabs-underline__ruler');
    expect(ruler).toHaveAttribute('aria-hidden', 'true');
    expect(ruler).toHaveAttribute('inert');
    // Only the five measured tabs plus the trigger copy are in it, none a tab.
    expect(within(ruler as HTMLElement).queryAllByRole('tab', { hidden: true })).toHaveLength(0);
  });

  it('has no axe violations', async () => {
    const { container } = render(strip({ defaultValue: 'echo' }));
    const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });
});

const mk = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ value: `t${i}`, label: `Tab ${i}` }));

describe('TabsUnderline overflow="menu" — changes and edges', () => {
  it('refits when the strip resizes', () => {
    const observers: Array<() => void> = [];
    const Original = globalThis.ResizeObserver;
    globalThis.ResizeObserver = class {
      constructor(private cb: () => void) {
        observers.push(() => this.cb());
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
    try {
      render(strip());
      expect(tabNames()).toEqual(['Alpha', 'Bravo']);
      stripWidth = 1000;
      act(() => observers.forEach((fire) => fire()));
      expect(tabNames()).toHaveLength(5);
      expect(trigger()).toBeNull();
      stripWidth = 300;
      act(() => observers.forEach((fire) => fire()));
      expect(tabNames()).toEqual(['Alpha', 'Bravo']);
    } finally {
      globalThis.ResizeObserver = Original;
    }
  });

  it('survives a shorter list while folded, and folds the new tabs of a longer one', () => {
    // Three tabs in the row (380px leaves 290 beside the trigger), then a
    // two-tab list: the old measurements still say five, and the row's third
    // index is past the new list until they're re-read.
    stripWidth = 380;
    const { rerender } = render(strip());
    expect(tabNames()).toEqual(['Alpha', 'Bravo', 'Charlie']);
    rerender(strip({ options: OPTIONS.slice(0, 2) }));
    expect(tabNames()).toEqual(['Alpha', 'Bravo']);
    expect(trigger()).toBeNull();
    stripWidth = 300;
    rerender(strip({ options: mk(7) }));
    expect(tabNames()).toEqual(['Tab 0', 'Tab 1']);
    expect(trigger()).toHaveTextContent('+5 more');
  });

  it('works without a ResizeObserver', () => {
    const Original = globalThis.ResizeObserver;
    // @ts-expect-error -- an engine (or a consumer's jsdom) without it
    delete globalThis.ResizeObserver;
    try {
      render(strip());
      expect(tabNames()).toEqual(['Alpha', 'Bravo']);
    } finally {
      globalThis.ResizeObserver = Original;
    }
  });

  it('does not count the strip’s own padding as room', () => {
    // 380px with 40px each side leaves 300px: two tabs, as without padding.
    stripWidth = 380;
    render(strip({ style: { paddingLeft: 40, paddingRight: 40 } }));
    expect(tabNames()).toEqual(['Alpha', 'Bravo']);
  });

  it('keeps a disabled tab disabled in the menu', async () => {
    const user = userEvent.setup();
    render(strip({ options: OPTIONS.map((o) => (o.value === 'delta' ? { ...o, disabled: true } : o)) }));
    await user.click(trigger()!);
    expect(screen.getByRole('menuitem', { name: 'Delta' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('falls back to the first tab when value matches none, and handles empty and single lists', () => {
    const { rerender } = render(strip({ value: 'zulu' }));
    expect(screen.getByRole('tab', { name: 'Alpha' })).toHaveAttribute('tabindex', '0');
    rerender(strip({ options: [] }));
    expect(screen.queryAllByRole('tab')).toHaveLength(0);
    expect(trigger()).toBeNull();
    rerender(strip({ options: OPTIONS.slice(0, 1), value: undefined }));
    expect(tabNames()).toEqual(['Alpha']);
    expect(trigger()).toBeNull();
  });

  it('does not pull focus later to a pick the app turned down', async () => {
    const user = userEvent.setup();
    const { rerender } = render(strip({ value: 'alpha', onChange: () => {} }));
    await user.click(trigger()!);
    await user.click(screen.getByRole('menuitem', { name: 'Delta' }));
    expect(tabNames()).toEqual(['Alpha', 'Bravo']);
    await new Promise((r) => setTimeout(r, 0));
    // Later, and for its own reasons, the app selects Delta.
    act(() => (document.activeElement as HTMLElement | null)?.blur());
    rerender(strip({ value: 'delta', onChange: () => {} }));
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.getByRole('tab', { name: 'Delta' })).not.toHaveFocus();
  });
});
