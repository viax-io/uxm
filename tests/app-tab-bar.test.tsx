import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AppTabBar, AppTopBar, PageShell } from '@/ui';
import type { AppTabBarItem, AppTabBarProps } from '@/ui';

import type { AnchorHTMLAttributes } from 'react';

/**
 * AppTabBar, the phone app's bottom nav, plus the two shell props that place
 * it: PageShell `bottomBar` / `bottomBarAt` and AppTopBar `hideSearchAt`.
 */
const ITEMS: AppTabBarItem[] = [
  { key: 'home', label: 'Home', icon: 'home', href: '/' },
  { key: 'quotes', label: 'Quotes', icon: 'document-text', href: '/quotes', count: 2 },
  { key: 'orders', label: 'Orders', icon: 'business-interaction', href: '/orders' },
  { key: 'invoices', label: 'Invoices', icon: 'coins', href: '/invoices' },
];

/** A router's link: it navigates itself, so the document never does. */
function RouterLink({ href, onClick, children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      data-router=""
      href={href}
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
      }}
      {...rest}
    >
      {children}
    </a>
  );
}

const bar = (props: Partial<AppTabBarProps> = {}) => (
  <AppTabBar aria-label="Main" items={ITEMS} value="quotes" {...props} />
);

afterEach(() => vi.restoreAllMocks());

describe('AppTabBar', () => {
  it('is a nav of links named by aria-label, with only the current one marked', () => {
    render(bar());
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(screen.queryByRole('tablist')).toBeNull();
    const links = within(nav).getAllByRole('link');
    expect(links).toHaveLength(4);
    expect(screen.getByRole('link', { name: /^Quotes/ })).toHaveAttribute('aria-current', 'page');
    expect(links.filter((l) => l.hasAttribute('aria-current'))).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
  });

  it('renders links through linkAs, and a modified click skips onSelect', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(bar({ linkAs: RouterLink, items: ITEMS.map((i) => ({ ...i, onSelect: i.key === 'orders' ? onSelect : undefined })) }));
    const orders = screen.getByRole('link', { name: 'Orders' });
    expect(orders).toHaveAttribute('data-router');
    await user.click(orders);
    expect(onSelect).toHaveBeenCalledTimes(1);
    for (const modifier of [{ metaKey: true }, { ctrlKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }]) {
      fireEvent.click(orders, modifier);
    }
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('makes an item without href a button that runs onSelect, current as aria-current="true"', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(bar({ value: 'scan', items: [...ITEMS.slice(0, 3), { key: 'scan', label: 'Scan', icon: 'search', onSelect }] }));
    const scan = screen.getByRole('button', { name: 'Scan' });
    expect(scan).toHaveAttribute('aria-current', 'true');
    await user.click(scan);
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it('takes a disabled link out of reach: no href, aria-disabled', () => {
    render(bar({ items: ITEMS.map((i) => (i.key === 'orders' ? { ...i, disabled: true } : i)) }));
    const orders = screen.getByRole('link', { name: 'Orders' });
    expect(orders).not.toHaveAttribute('href');
    expect(orders).toHaveAttribute('aria-disabled', 'true');
  });

  it('disables a button item: no click reaches onSelect', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(bar({ items: [...ITEMS.slice(0, 3), { key: 'scan', label: 'Scan', icon: 'search', onSelect, disabled: true }] }));
    const scan = screen.getByRole('button', { name: 'Scan' });
    expect(scan).toBeDisabled();
    await user.click(scan);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('reads a count with its label, the badge hidden; caps it, and shows nothing for 0', () => {
    const { container, rerender } = render(bar());
    expect(screen.getByRole('link', { name: 'Quotes 2' })).toBeInTheDocument();
    expect(container.querySelector('.uxm-app-tab-bar__count')).toHaveAttribute('aria-hidden', 'true');
    rerender(bar({ items: ITEMS.map((i) => (i.key === 'quotes' ? { ...i, count: 150 } : i)) }));
    expect(screen.getByRole('link', { name: 'Quotes 99+' })).toBeInTheDocument();
    expect(container.querySelector('.uxm-app-tab-bar__count')).toHaveTextContent('99+');
    rerender(bar({ items: ITEMS.map((i) => (i.key === 'quotes' ? { ...i, count: 0 } : i)) }));
    expect(screen.getByRole('link', { name: 'Quotes' })).toBeInTheDocument();
    expect(container.querySelector('.uxm-app-tab-bar__count')).toBeNull();
  });

  it('opens More as a menu of its entries, and a pick runs it', async () => {
    const user = userEvent.setup();
    const onDeliveries = vi.fn();
    render(bar({ more: { items: [{ key: 'deliveries', label: 'Deliveries', onSelect: onDeliveries }, { key: 'rebates', label: 'Rebates' }] } }));
    const more = screen.getByRole('button', { name: 'More' });
    expect(more).toHaveAttribute('aria-haspopup', 'menu');
    expect(more).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('navigation')).toContainElement(more);
    await user.click(more);
    expect(more).toHaveAttribute('aria-expanded', 'true');
    const menu = screen.getByRole('menu', { name: 'More' });
    expect(within(menu).getAllByRole('menuitem').map((i) => i.textContent)).toEqual(['Deliveries', 'Rebates']);
    await user.click(screen.getByRole('menuitem', { name: 'Deliveries' }));
    expect(onDeliveries).toHaveBeenCalledOnce();
  });

  it('marks More as current when value is one of its keys, and takes its label and icon', () => {
    const { container, rerender } = render(bar({ more: { items: [{ key: 'rebates', label: 'Rebates' }] } }));
    const more = () => container.querySelector('.uxm-app-tab-bar__more .uxm-app-tab-bar__item');
    expect(more()).not.toHaveClass('uxm-app-tab-bar__item--active');
    rerender(bar({ value: 'rebates', more: { label: 'Mehr', icon: 'kebab', items: [{ key: 'rebates', label: 'Rebates' }] } }));
    expect(more()).toHaveClass('uxm-app-tab-bar__item--active');
    expect(screen.getByRole('button', { name: 'Mehr' })).toBe(more());
    // Not only the indicator: `true`, not `page`, since it opens a menu.
    expect(more()).toHaveAttribute('aria-current', 'true');
  });

  it('marks the matching entry current in the menu, past separators', async () => {
    const user = userEvent.setup();
    render(bar({ value: 'rebates', more: { items: [{ key: 'deliveries', label: 'Deliveries' }, { key: 'sep', separator: true }, { key: 'rebates', label: 'Rebates' }] } }));
    await user.click(screen.getByRole('button', { name: 'More' }));
    expect(screen.getByRole('menuitem', { name: /Rebates/ })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('menuitem', { name: 'Deliveries' })).not.toHaveAttribute('aria-current');
  });

  it('takes an entry the app marked current, unless a main item matches value', async () => {
    const user = userEvent.setup();
    const moreWith = { items: [{ key: 'rebates', label: 'Rebates', current: true }] };
    const { rerender } = render(bar({ value: undefined, more: moreWith }));
    expect(screen.getByRole('button', { name: 'More' })).toHaveAttribute('aria-current', 'true');
    // A main item is current: it wins, so two items are never active.
    rerender(bar({ value: 'quotes', more: moreWith }));
    const more = screen.getByRole('button', { name: 'More' });
    expect(more).not.toHaveAttribute('aria-current');
    expect(more).not.toHaveClass('uxm-app-tab-bar__item--active');
    await user.click(more);
    expect(screen.getByRole('menuitem', { name: 'Rebates' })).not.toHaveAttribute('aria-current');
  });

  it('checks one entry at most: a key matching value wins over a current the app left', async () => {
    const user = userEvent.setup();
    render(bar({ value: 'rebates', more: { items: [{ key: 'deliveries', label: 'Deliveries', current: true }, { key: 'rebates', label: 'Rebates' }] } }));
    await user.click(screen.getByRole('button', { name: 'More' }));
    expect(screen.getByRole('menuitem', { name: /Rebates/ })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('menuitem', { name: 'Deliveries' })).not.toHaveAttribute('aria-current');
  });

  it('switches to the line indicator', () => {
    render(bar({ indicator: 'line' }));
    expect(screen.getByRole('navigation')).toHaveClass('uxm-app-tab-bar--indicator-line');
  });

  it('warns above five items, More counted', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(bar({ more: { items: [{ key: 'x', label: 'X' }] } }));
    expect(warn).not.toHaveBeenCalled();
    render(bar({ items: [...ITEMS, { key: 'help', label: 'Help', icon: 'info' }], more: { items: [] } }));
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('6 items'));
  });

  it('has no axe violations', async () => {
    const { container } = render(
      bar({
        indicator: 'line',
        items: ITEMS.map((i) => (i.key === 'orders' ? { ...i, disabled: true } : i)),
        more: { items: [{ key: 'rebates', label: 'Rebates' }] },
      }),
    );
    const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });
});

describe('PageShell bottomBar', () => {
  it('puts the bar after <main> in the column beside the sidebar', () => {
    const { container } = render(
      <PageShell sidebar={<aside />} topBar={<header />} bottomBar={<nav aria-label="Main" />} bottomBarAt={640}>
        page
      </PageShell>,
    );
    const root = container.firstElementChild!;
    expect(root).toHaveClass('uxm-page-shell--bottom-bar-640');
    const body = root.querySelector('.uxm-page-shell__body')!;
    expect(body.lastElementChild).toHaveClass('uxm-page-shell__bottom-bar');
    expect(body.lastElementChild!.previousElementSibling!.tagName).toBe('MAIN');
  });

  it('spans the full width under the sidebar and content with the top bar above', () => {
    const { container } = render(
      <PageShell topBarPlacement="above" sidebar={<aside />} topBar={<header />} bottomBar={<nav aria-label="Main" />}>
        page
      </PageShell>,
    );
    const root = container.firstElementChild!;
    expect(root.lastElementChild).toHaveClass('uxm-page-shell__bottom-bar');
    expect(root.lastElementChild!.previousElementSibling).toHaveClass('uxm-page-shell__body');
    // Unset `bottomBarAt`: shown at every width, no breakpoint class.
    expect(root.className).not.toMatch(/bottom-bar-/);
  });

  it('renders no slot and no class without a bar', () => {
    const { container } = render(<PageShell bottomBarAt={640}>page</PageShell>);
    expect(container.querySelector('.uxm-page-shell__bottom-bar')).toBeNull();
    expect(container.firstElementChild!.className).not.toMatch(/bottom-bar-/);
  });
});

describe('AppTopBar hideSearchAt', () => {
  it('adds the breakpoint class beside collapseAt', () => {
    render(<AppTopBar search={<input aria-label="Search" />} collapseAt={960} hideSearchAt={640} />);
    const header = screen.getByRole('banner');
    expect(header).toHaveClass('uxm-app-top-bar--collapse-960', 'uxm-app-top-bar--hide-search-640');
  });
});
