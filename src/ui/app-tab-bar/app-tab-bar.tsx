'use client';

import { useEffect } from 'react';

import { cn } from '@/helpers';

import { Badge } from '../badge';
import { Icon } from '../icon';
import { Menu } from '../menu';

import type { MenuEntry, MenuItem } from '../menu';
import type { ElementType, HTMLAttributes, MouseEvent } from 'react';

export interface AppTabBarItem {
  /** Stable identity, matched against `value`. */
  key: string;
  /** Always shown under the icon: a tab bar has no icon-only items. */
  label: string;
  /** A glyph id, as `Icon` takes. */
  icon: string;
  /** Where the item goes. Rendered through `linkAs`. */
  href?: string;
  /** Called on a pick. Without `href`, the item is a button that runs it. */
  onSelect?: () => void;
  /** A count on the icon (shown only when positive), read with the label. */
  count?: number;
  /** Cap for `count`: above it the badge reads `<max>+`. Default `99`. */
  countMax?: number;
  disabled?: boolean;
}

/** How the current item is marked: a pill behind its icon, or a line along the bar's top edge. */
export type AppTabBarIndicator = 'pill' | 'line';

export interface AppTabBarMore {
  /** The trigger's label. Default `'More'`. */
  label?: string;
  /** The trigger's glyph. Default `'ellipsis-horizontal'`. */
  icon?: string;
  /** `Menu`'s own entries: separators, `current` and subtitles work as there. */
  items: MenuEntry[];
}

export interface AppTabBarProps extends HTMLAttributes<HTMLElement> {
  /** Three to five destinations. Above five (More counted as one) a dev warning fires. */
  items: AppTabBarItem[];
  /** The current item's key. A key from `more.items` marks More as current. */
  value?: string;
  /**
   * The router's link component for items with an `href` (`next/link`, or an
   * `href` → `to` adapter for React Router). Default `'a'`. Same prop as
   * `FilterTabs` and `AppSidebar`.
   */
  linkAs?: ElementType;
  /** A last item opening a menu of the destinations that don't fit. */
  more?: AppTabBarMore;
  /** Default `'pill'`. */
  indicator?: AppTabBarIndicator;
  /** Names the `nav` landmark. Required: a page may have several navs. */
  'aria-label': string;
}

const MAX_ITEMS = 5;

const isMenuItem = (entry: MenuEntry): entry is MenuItem =>
  !('separator' in entry) && !('control' in entry);

/**
 * A phone app's bottom navigation: three to five destinations, icon over
 * label, the current one marked, with an optional More menu for the rest.
 * Destinations, not tabs over one panel, so it's a `nav` of links with
 * `aria-current="page"`, never a `tablist`. Put it in `PageShell`'s
 * `bottomBar`, which pins it under the content at phone widths.
 */
export function AppTabBar({
  items,
  value,
  linkAs: LinkComponent = 'a',
  more,
  indicator = 'pill',
  className,
  ...rest
}: AppTabBarProps) {
  const total = items.length + (more ? 1 : 0);
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' && total > MAX_ITEMS) {
      console.warn(
        `AppTabBar: ${total} items. A tab bar holds ${MAX_ITEMS} at most; move the rest under \`more\`.`,
      );
    }
  }, [total]);

  // One place is current at most:
  // - a main item matching `value` wins, so nothing under More is current,
  //   even an entry the app marked `current`;
  // - else an entry whose key matches `value` is the one current entry,
  //   whatever `current` the app left on the others;
  // - else the entries the app marked `current` stand.
  // The current entry is checked in the menu (its row shows the check and
  // `aria-current`), and More itself shows as current.
  const mainCurrent = value !== undefined && items.some((item) => item.key === value);
  const keyed =
    !mainCurrent && value !== undefined && !!more?.items.some((entry) => isMenuItem(entry) && entry.key === value);
  const moreItems = more?.items.map((entry) => {
    if (!isMenuItem(entry)) return entry;
    const current = mainCurrent ? false : keyed ? entry.key === value : !!entry.current;
    return current === !!entry.current ? entry : { ...entry, current };
  });
  const moreCurrent = !!moreItems?.some((entry) => isMenuItem(entry) && entry.current);

  const body = (glyph: string, label: string, count?: number, countMax = 99) => {
    const hasCount = typeof count === 'number' && count > 0;
    return (
      <>
        <span className="uxm-app-tab-bar__icon">
          <Icon glyph={glyph} />
          {hasCount && (
            <Badge
              mode="count"
              type="accent"
              count={count}
              max={countMax}
              aria-hidden
              className="uxm-app-tab-bar__count"
            />
          )}
        </span>
        <span className="uxm-app-tab-bar__label">{label}</span>
        {/* The badge is the sighted stand-in; this reads it with the label
            ("Quotes 2"). The space is the item's own text node, outside the
            hidden span, so a name computation that trims each element keeps
            it; a flex container doesn't render whitespace-only text. */}
        {hasCount && (
          <>
            {' '}
            <span className="uxm-app-tab-bar__sr">{count > countMax ? `${countMax}+` : count}</span>
          </>
        )}
      </>
    );
  };

  return (
    <nav
      className={cn('uxm-app-tab-bar', indicator === 'line' && 'uxm-app-tab-bar--indicator-line', className)}
      {...rest}
    >
      {items.map((item) => {
        const isCurrent = value !== undefined && item.key === value;
        const cls = cn(
          'uxm-app-tab-bar__item',
          isCurrent && 'uxm-app-tab-bar__item--active',
          item.disabled && 'uxm-app-tab-bar__item--disabled',
        );
        const content = body(item.icon, item.label, item.count, item.countMax);
        if (item.href === undefined) {
          return (
            <button
              key={item.key}
              type="button"
              disabled={item.disabled}
              // Not a page, so `true` rather than `page`.
              aria-current={isCurrent ? 'true' : undefined}
              className={cls}
              onClick={item.onSelect}
            >
              {content}
            </button>
          );
        }
        // A disabled destination isn't a link anyone can follow: no `href`,
        // out of the Tab order, announced as a dimmed link.
        if (item.disabled) {
          return (
            <span key={item.key} role="link" aria-disabled="true" className={cls}>
              {content}
            </span>
          );
        }
        return (
          <LinkComponent
            key={item.key}
            href={item.href}
            aria-current={isCurrent ? 'page' : undefined}
            className={cls}
            onClick={(e: MouseEvent) => {
              // A modified click opens the link elsewhere; this page stays put.
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              item.onSelect?.();
            }}
          >
            {content}
          </LinkComponent>
        );
      })}
      {more && (
        <Menu
          items={moreItems ?? []}
          placement="top-end"
          aria-label={more.label ?? 'More'}
          className="uxm-app-tab-bar__more"
          renderTrigger={({ triggerProps }) => (
            <button
              {...triggerProps}
              type="button"
              // The current page is behind it: said to assistive tech too, not
              // only by the indicator. `true`, not `page`: it opens a menu.
              aria-current={moreCurrent ? 'true' : undefined}
              className={cn('uxm-app-tab-bar__item', moreCurrent && 'uxm-app-tab-bar__item--active')}
            >
              {body(more.icon ?? 'ellipsis-horizontal', more.label ?? 'More')}
            </button>
          )}
        />
      )}
    </nav>
  );
}
