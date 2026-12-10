'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

import { cn } from '@/helpers';

import { useRovingTabIndex } from '../../hooks/use-roving-tab-index';
import { Icon } from '../icon';
import { Menu } from '../menu';

import type { MenuEntry, MenuItem } from '../menu';
import type { PopoverPlacement } from '../popover';
import type { ElementType, HTMLAttributes, MouseEvent } from 'react';

export interface FilterTabsOption {
  value: string;
  label: string;
  /** Disabled tabs are inert and paint the disabled styling (opacity +
   *  disabled text color). Selecting one is a no-op. */
  disabled?: boolean;
  /**
   * Where the option navigates. Setting it on any option makes the bar
   * navigation: a `<nav>` of links with `aria-current="page"` on the active
   * one, instead of a `tablist`. Pass `value` as the current route.
   */
  href?: string;
}

/** A last pill opening a menu of the destinations that don't fit (navigation mode only). */
export interface FilterTabsMore {
  /** The pill's label, and the menu's accessible name. Default `'More'`. */
  label?: string;
  /**
   * `Menu`'s own entries: separators, `current` and subtitles work as there.
   * They are actions, not links: navigate in `onSelect`.
   */
  items: MenuEntry[];
  /** Where the menu opens. Default `'bottom-end'`. */
  placement?: PopoverPlacement;
}

export interface FilterTabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  options: FilterTabsOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /**
   * The router's link component for options with an `href` (`next/link`, or
   * an `href` → `to` adapter for React Router), so a click navigates on the
   * client instead of reloading the document. Default `'a'`. Same prop as
   * `Link`, `BackLink`, `Breadcrumb` and `AppSidebar`.
   */
  linkAs?: ElementType;
  /**
   * Navigation mode only: a last pill, inside the `nav`, opening a `Menu` of
   * the destinations that don't fit. When the current value is one of its
   * keys, the pill shows as current (`aria-current="true"`) and the entry is
   * checked in the menu. Ignored, with a dev warning, in tab mode.
   */
  more?: FilterTabsMore;
}

const isMenuItem = (entry: MenuEntry): entry is MenuItem =>
  !('separator' in entry) && !('control' in entry);

export function FilterTabs({
  options,
  value,
  defaultValue,
  onChange,
  linkAs: LinkComponent = 'a',
  more,
  className,
  ...rest
}: FilterTabsProps) {
  const isControlled = value !== undefined;
  const isNav = options.some((opt) => opt.href !== undefined);
  // A tablist always has a selected tab, so it falls back to the first. A nav
  // doesn't: without `value` or `defaultValue` it can't know the current route,
  // and marking the first link `aria-current="page"` would announce a page the
  // user isn't on. Nothing is current until they pick one.
  const [internal, setInternal] = useState<string>(defaultValue ?? (isNav ? '' : (options[0]?.value ?? '')));
  const active = isControlled ? value : internal;

  const select = (next: string) => {
    if (!isControlled) setInternal(next);
    onChange?.(next);
  };

  // Roving tabindex: only the active tab is a Tab stop; ArrowLeft/Right +
  // Home/End move (and select) within the group, matching the ARIA tabs
  // pattern's "automatic activation" model — the same thing a click does.
  const activeIndex = Math.max(0, options.findIndex((opt) => opt.value === active));
  // Runs in navigation mode too, unused there: hooks run unconditionally.
  const { getItemRef, onItemKeyDown } = useRovingTabIndex({
    count: options.length,
    activeIndex,
    isDisabled: (i) => !!options[i]?.disabled,
    onNavigate: (i) => select(options[i].value),
  });

  const hasMore = !!more;
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' && hasMore && !isNav) {
      console.warn(
        'FilterTabs: `more` works in navigation mode only (options with an `href`); a menu button is not a tab, so it is not rendered. To fold filters, use TabsUnderline with overflow="menu".',
      );
    }
  }, [hasMore, isNav]);

  // `more` (navigation mode). One place is current at most:
  // - an option matching the active value wins, so nothing under More is
  //   current, even an entry the app marked `current`;
  // - else an entry whose key matches the value is the one current entry,
  //   whatever `current` the app left on the others;
  // - else the entries the app marked `current` stand.
  // The current entry is checked in the menu, and More then shows as current.
  // A pick runs the entry's own `onSelect`, then reports it like a link does,
  // through the latest `select` (a ref, so the memoized entries don't go stale).
  const selectRef = useRef(select);
  useEffect(() => {
    selectRef.current = select;
  });
  const optionCurrent = options.some((opt) => opt.value === active);
  const moreSource = more?.items;
  const moreItems = useMemo(() => {
    if (!moreSource) return undefined;
    const keyed = !optionCurrent && moreSource.some((entry) => isMenuItem(entry) && entry.key === active);
    return moreSource.map((entry) => {
      if (!isMenuItem(entry)) return entry;
      const current = optionCurrent ? false : keyed ? entry.key === active : !!entry.current;
      return {
        ...entry,
        current,
        onSelect: () => {
          entry.onSelect?.();
          selectRef.current(entry.key);
        },
      };
    });
  }, [moreSource, optionCurrent, active]);
  const moreCurrent = !!moreItems?.some((entry) => isMenuItem(entry) && entry.current);

  // Navigation: links, not tabs. A `tablist` of links is an ARIA error (a tab
  // shows a panel; a link goes somewhere), so the bar is a `<nav>`, the active
  // option carries `aria-current="page"`, and every link is its own Tab stop
  // as in any nav. Name it with `aria-label`.
  if (isNav) {
    const moreLabel = more?.label ?? 'More';

    return (
      <nav className={cn('uxm-filter-tabs', className)} {...rest}>
        {options.map((opt) => {
          const isActive = opt.value === active;
          const cls = cn('uxm-filter-tabs__tab', isActive && 'uxm-filter-tabs__tab--active');
          if (opt.href === undefined) {
            return (
              <button
                key={opt.value}
                type="button"
                disabled={opt.disabled}
                // Not a page, so `true` rather than `page`: the pick is otherwise
                // conveyed by the active styling alone.
                aria-current={isActive ? 'true' : undefined}
                className={cls}
                onClick={() => select(opt.value)}
              >
                {opt.label}
              </button>
            );
          }
          // A disabled destination isn't a link anyone can follow: no `href`,
          // out of the Tab order, announced as a dimmed link, and
          // `aria-disabled` paints the disabled styling.
          return opt.disabled ? (
            <span key={opt.value} role="link" aria-disabled="true" className={cls}>
              {opt.label}
            </span>
          ) : (
            <LinkComponent
              key={opt.value}
              href={opt.href}
              aria-current={isActive ? 'page' : undefined}
              className={cls}
              onClick={(e: MouseEvent) => {
                // A modified click opens the link elsewhere; this page stays put.
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                select(opt.value);
              }}
            >
              {opt.label}
            </LinkComponent>
          );
        })}
        {more && (
          <Menu
            items={moreItems ?? []}
            placement={more.placement}
            aria-label={moreLabel}
            className="uxm-filter-tabs__more"
            renderTrigger={({ open, triggerProps }) => (
              <button
                {...triggerProps}
                type="button"
                // The current page is behind it: said to assistive tech too, not
                // only by the active look. `true`, not `page`: it opens a menu.
                aria-current={moreCurrent ? 'true' : undefined}
                className={cn(
                  'uxm-filter-tabs__tab',
                  'uxm-filter-tabs__more-trigger',
                  moreCurrent && 'uxm-filter-tabs__tab--active',
                )}
              >
                {moreLabel}
                {/* The stylesheet sizes it at 1em, so it follows the label;
                    `size` only holds until the CSS loads. */}
                <Icon
                  glyph="chevron-down"
                  size={12}
                  className={cn(
                    'uxm-filter-tabs__more-chevron',
                    open && 'uxm-filter-tabs__more-chevron--open',
                  )}
                />
              </button>
            )}
          />
        )}
      </nav>
    );
  }

  return (
    <div role="tablist" className={cn('uxm-filter-tabs', className)} {...rest}>
      {options.map((opt, i) => {
        const isActive = opt.value === active;
        return (
          <button
            key={opt.value}
            ref={getItemRef(i)}
            type="button"
            role="tab"
            aria-selected={isActive}
            tabIndex={i === activeIndex ? 0 : -1}
            disabled={opt.disabled}
            className={cn(
              'uxm-filter-tabs__tab',
              isActive && 'uxm-filter-tabs__tab--active',
            )}
            onClick={() => select(opt.value)}
            onKeyDown={(e) => onItemKeyDown(e, i)}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
