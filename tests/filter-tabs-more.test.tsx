import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { FilterTabs } from '@/ui';
import type { FilterTabsProps } from '@/ui';

/**
 * `more` gives a navigation bar a last pill opening a menu of the places that
 * don't fit. What needs pinning is the current state, which a `MenuButton`
 * beside the bar can't carry: the pill sits inside the `nav`, shows as current
 * (`aria-current="true"` and the active class) while the page is one of its
 * entries, checks that entry in the menu, and gives way to an option matching
 * `value`, so two pills are never current at once.
 */
const OPTIONS = [
  { value: 'home', label: 'Home', href: '/' },
  { value: 'subscriptions', label: 'Subscriptions', href: '/subscriptions' },
];
const ENTRIES = [
  { key: 'quotes', label: 'Quotes' },
  { key: 'reviews', label: 'Reviews' },
];

const bar = (props: Partial<FilterTabsProps> = {}) => (
  <FilterTabs aria-label="Main" options={OPTIONS} more={{ items: ENTRIES }} {...props} />
);

afterEach(() => {
  vi.restoreAllMocks();
});

describe('FilterTabs more', () => {
  it('renders More as a menu button inside the nav, styled as a tab', async () => {
    const user = userEvent.setup();
    render(bar({ value: 'home' }));
    const more = screen.getByRole('button', { name: 'More' });
    expect(screen.getByRole('navigation', { name: 'Main' })).toContainElement(more);
    expect(more).toHaveClass('uxm-filter-tabs__tab', 'uxm-filter-tabs__more-trigger');
    expect(more).toHaveAttribute('aria-haspopup', 'menu');
    expect(more).not.toHaveAttribute('aria-current');
    await user.click(more);
    const menu = screen.getByRole('menu', { name: 'More' });
    expect(within(menu).getAllByRole('menuitem').map((i) => i.textContent)).toEqual(['Quotes', 'Reviews']);
  });

  it('marks More current, and its entry in the menu, when value is one of its keys', async () => {
    const user = userEvent.setup();
    render(bar({ value: 'reviews', more: { label: 'Mehr', items: ENTRIES } }));
    const more = screen.getByRole('button', { name: 'Mehr' });
    expect(more).toHaveClass('uxm-filter-tabs__tab--active');
    // `true`, not `page`: it opens a menu rather than going somewhere.
    expect(more).toHaveAttribute('aria-current', 'true');
    for (const link of screen.getAllByRole('link')) expect(link).not.toHaveAttribute('aria-current');
    await user.click(more);
    expect(screen.getByRole('menuitem', { name: /Reviews/ })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('menuitem', { name: 'Quotes' })).not.toHaveAttribute('aria-current');
  });

  it('takes an entry the app marked current, unless an option matches value', async () => {
    const user = userEvent.setup();
    const marked = { items: [{ key: 'reviews', label: 'Reviews', current: true }] };
    const { rerender } = render(bar({ value: 'elsewhere', more: marked }));
    expect(screen.getByRole('button', { name: 'More' })).toHaveAttribute('aria-current', 'true');
    // An option is current: it wins, so two pills are never active.
    rerender(bar({ value: 'home', more: marked }));
    const more = screen.getByRole('button', { name: 'More' });
    expect(more).not.toHaveAttribute('aria-current');
    expect(more).not.toHaveClass('uxm-filter-tabs__tab--active');
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    await user.click(more);
    expect(screen.getByRole('menuitem', { name: 'Reviews' })).not.toHaveAttribute('aria-current');
  });

  it('runs a pick and reports it; uncontrolled, More then shows as current', async () => {
    const user = userEvent.setup();
    const onQuotes = vi.fn();
    const onChange = vi.fn();
    render(
      bar({
        defaultValue: 'home',
        onChange,
        more: { items: [{ key: 'quotes', label: 'Quotes', onSelect: onQuotes }, { key: 'sep', separator: true }, ENTRIES[1]] },
      }),
    );
    const more = screen.getByRole('button', { name: 'More' });
    await user.click(more);
    expect(screen.getByRole('separator')).toBeInTheDocument();
    await user.click(screen.getByRole('menuitem', { name: 'Quotes' }));
    expect(onQuotes).toHaveBeenCalledOnce();
    expect(onChange).toHaveBeenCalledWith('quotes');
    expect(more).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
  });

  it('checks one entry at most: a key matching value wins over a current the app left', async () => {
    const user = userEvent.setup();
    render(bar({ value: 'reviews', more: { items: [{ key: 'quotes', label: 'Quotes', current: true }, ENTRIES[1]] } }));
    await user.click(screen.getByRole('button', { name: 'More' }));
    expect(screen.getByRole('menuitem', { name: /Reviews/ })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('menuitem', { name: 'Quotes' })).not.toHaveAttribute('aria-current');
  });

  it('after an uncontrolled pick, a link click moves current back off More', async () => {
    const user = userEvent.setup();
    render(bar({ defaultValue: 'home' }));
    const more = screen.getByRole('button', { name: 'More' });
    await user.click(more);
    await user.click(screen.getByRole('menuitem', { name: 'Quotes' }));
    expect(more).toHaveAttribute('aria-current', 'true');
    // jsdom doesn't follow the href; the click still reports the pick.
    screen.getByRole('link', { name: 'Subscriptions' }).addEventListener('click', (e) => e.preventDefault());
    await user.click(screen.getByRole('link', { name: 'Subscriptions' }));
    expect(more).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('link', { name: 'Subscriptions' })).toHaveAttribute('aria-current', 'page');
  });

  it('controlled: a pick reports the key, and More waits for the new value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(bar({ value: 'home', onChange }));
    const more = screen.getByRole('button', { name: 'More' });
    await user.click(more);
    await user.click(screen.getByRole('menuitem', { name: 'Reviews' }));
    expect(onChange).toHaveBeenCalledWith('reviews');
    expect(more).not.toHaveAttribute('aria-current');
    rerender(bar({ value: 'reviews', onChange }));
    expect(more).toHaveAttribute('aria-current', 'true');
  });

  it('a disabled entry runs nothing and reports nothing', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onChange = vi.fn();
    render(bar({ value: 'home', onChange, more: { items: [{ key: 'quotes', label: 'Quotes', disabled: true, onSelect }] } }));
    await user.click(screen.getByRole('button', { name: 'More' }));
    await user.click(screen.getByRole('menuitem', { name: 'Quotes' }));
    expect(onSelect).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('opens from the keyboard, and Escape hands focus back to the pill', async () => {
    const user = userEvent.setup();
    render(bar({ value: 'home' }));
    const more = screen.getByRole('button', { name: 'More' });
    more.focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('menu', { name: 'More' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).toBeNull();
    expect(more).toHaveFocus();
  });

  it('is not rendered in tab mode, and says so outside production', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(
      <FilterTabs
        options={[
          { value: 'all', label: 'All' },
          { value: 'open', label: 'Open' },
        ]}
        more={{ items: ENTRIES }}
      />,
    );
    expect(screen.getByRole('tablist')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'More' })).toBeNull();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('navigation mode only'));
  });

  it('does not warn in navigation mode', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(bar({ value: 'home' }));
    expect(warn).not.toHaveBeenCalled();
  });

  it('has no axe violations with the menu open and More current', async () => {
    const user = userEvent.setup();
    render(bar({ value: 'reviews' }));
    await user.click(screen.getByRole('button', { name: 'More' }));
    // The panel is portaled, so the run covers the whole document.
    const results = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });
});
