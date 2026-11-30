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
