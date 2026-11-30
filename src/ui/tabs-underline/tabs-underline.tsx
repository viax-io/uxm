'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { cn } from '@/helpers';

import { useRovingTabIndex } from '../../hooks/use-roving-tab-index';
import { Icon } from '../icon';
import { Menu } from '../menu';

import type { MenuEntry } from '../menu';
import type { HTMLAttributes, ReactNode } from 'react';

export interface TabsUnderlineOption {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  /** Disabled tabs are inert and paint the disabled styling (opacity +
   *  disabled text color). Selecting one is a no-op. */
  disabled?: boolean;
}

/** What happens to tabs that don't fit: nothing (`'none'`), or they fold into a "+n more" menu. */
export type TabsUnderlineOverflow = 'none' | 'menu';

export interface TabsUnderlineProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  options: TabsUnderlineOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /**
   * `'menu'` makes the strip fill its container's width and fold the tabs
   * that don't fit into a menu at the end of the row, instead of running past
   * the edge (or behind a horizontal scroll nobody notices). The active tab
   * always stays in the row. Default `'none'`: the strip is as wide as its
   * tabs, as it always was.
   */
  overflow?: TabsUnderlineOverflow;
  /** The menu trigger's text for `count` folded tabs. Default `+${count} more`. */
  moreLabel?: (count: number) => ReactNode;
  /** The folded tabs menu's accessible name. Default `'More tabs'`. */
  moreAriaLabel?: string;
}

const defaultMoreLabel = (count: number) => `+${count} more`;

interface Measure {
  /** Each tab's width, measured in its (bold) active weight. */
  widths: number[];
  /** The trigger's width at its widest count. */
  more: number;
  gap: number;
  available: number;
}

function sameMeasure(a: Measure | null, b: Measure) {
  return (
    a !== null &&
    a.more === b.more &&
    a.gap === b.gap &&
    a.available === b.available &&
    a.widths.length === b.widths.length &&
    a.widths.every((w, i) => w === b.widths[i])
  );
}

/**
 * Which tabs stay in the row, in display order, or `null` when they all fit.
 * Tabs go in order while they fit beside the trigger. The active one is
 * always kept: when it would fold it takes the last slot, dropping as many
 * tabs before it as its width needs.
 */
function fitTabs(m: Measure | null, activeIndex: number): number[] | null {
  if (!m || m.widths.length === 0) return null;
  const span = (indices: number[]) =>
    indices.reduce((sum, i) => sum + m.widths[i], 0) + m.gap * Math.max(0, indices.length - 1);
  const all = m.widths.map((_, i) => i);
  // Half a pixel of slack: widths come back fractional, and a strip that fits
  // exactly must not fold its last tab over a rounding error.
  if (span(all) <= m.available + 0.5) return null;
  const room = m.available - m.more - m.gap + 0.5;
  const visible: number[] = [];
  for (const i of all) {
    if (span([...visible, i]) > room) break;
    visible.push(i);
  }
  if (activeIndex >= 0 && !visible.includes(activeIndex)) {
    while (visible.length > 0 && span([...visible, activeIndex]) > room) visible.pop();
    visible.push(activeIndex);
  }
  return visible;
}

/**
 * Page-nav tab strip with a bar under the active tab. With
 * `overflow="menu"` it measures its tabs in a hidden row (every tab bold, so
 * none jumps when it becomes active) and folds the ones that don't fit into
 * the shipped `Menu`. The trigger sits beside the tablist, not in it: a
 * tablist may only own tabs.
 */
export function TabsUnderline({
  options,
  value,
  defaultValue,
  onChange,
  overflow = 'none',
  moreLabel = defaultMoreLabel,
  moreAriaLabel = 'More tabs',
  className,
  ...rest
}: TabsUnderlineProps) {
  const isControlled = value !== undefined;
  const [internal, setInternal] = useState<string>(defaultValue ?? options[0]?.value ?? '');
  const active = isControlled ? value : internal;

  const select = (next: string) => {
    if (!isControlled) setInternal(next);
    onChange?.(next);
  };

  const folds = overflow === 'menu';
  const rootRef = useRef<HTMLDivElement>(null);
  const rulerRef = useRef<HTMLDivElement>(null);
  const [measure, setMeasure] = useState<Measure | null>(null);

  // Measured before paint, and again whenever the strip or the hidden row
  // changes size (a resize, a new label, a font that finished loading). The
  // equality guard keeps a render from re-setting the same numbers.
  useLayoutEffect(() => {
    if (!folds) return;
    const root = rootRef.current;
    const ruler = rulerRef.current;
    if (!root || !ruler) return;
    const read = () => {
      const row = ruler.firstElementChild as HTMLElement | null;
      if (!row) return;
      const tabs = row.querySelectorAll<HTMLElement>('[data-measure="tab"]');
      const more = row.querySelector<HTMLElement>('[data-measure="more"]');
      const next: Measure = {
        widths: Array.from(tabs, (el) => el.getBoundingClientRect().width),
        more: more?.getBoundingClientRect().width ?? 0,
        gap: parseFloat(getComputedStyle(row).columnGap) || 0,
        available: root.getBoundingClientRect().width,
      };
      setMeasure((prev) => (sameMeasure(prev, next) ? prev : next));
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(root);
    if (ruler.firstElementChild) observer.observe(ruler.firstElementChild);
    return () => observer.disconnect();
  }, [folds, options, moreLabel]);

  const activeOption = Math.max(0, options.findIndex((opt) => opt.value === active));
  const fitted = folds ? fitTabs(measure, activeOption) : null;
  const visible = fitted ?? options.map((_, i) => i);
  const hidden = fitted ? options.map((_, i) => i).filter((i) => !fitted.includes(i)) : [];

  // Roving tabindex over the tabs in the row: only the active tab is a Tab
  // stop; ArrowLeft/Right + Home/End move (and select) within the group,
  // matching the ARIA tabs pattern's "automatic activation" model — the same
  // thing a click does.
  const activeIndex = Math.max(0, visible.indexOf(activeOption));
  const { getItemRef, onItemKeyDown } = useRovingTabIndex({
    count: visible.length,
    activeIndex,
    isDisabled: (k) => !!options[visible[k]]?.disabled,
    onNavigate: (k) => select(options[visible[k]].value),
  });

  // A tab picked from the menu comes into the row; focus follows it there
  // rather than staying on the trigger. Deferred a tick so it lands after the
  // menu hands focus back to its trigger on close.
  const tabEls = useRef(new Map<string, HTMLButtonElement>());
  const focusAfterPick = useRef<string | null>(null);
  useEffect(() => {
    const picked = focusAfterPick.current;
    if (picked === null || picked !== active) return;
    focusAfterPick.current = null;
    const t = setTimeout(() => tabEls.current.get(picked)?.focus(), 0);
    return () => clearTimeout(t);
  }, [active]);

  const tabs = visible.map((i, k) => {
    const opt = options[i];
    const isActive = opt.value === active;
    const itemRef = getItemRef(k);
    return (
      <button
        key={opt.value}
        ref={(el) => {
          itemRef(el);
          if (el) tabEls.current.set(opt.value, el);
          else tabEls.current.delete(opt.value);
        }}
        type="button"
        role="tab"
        aria-selected={isActive}
        tabIndex={k === activeIndex ? 0 : -1}
        disabled={opt.disabled}
        className={cn('uxm-tabs-underline__tab', isActive && 'uxm-tabs-underline__tab--active')}
        onClick={() => select(opt.value)}
        onKeyDown={(e) => onItemKeyDown(e, k)}
      >
        {opt.icon && <span className="uxm-tabs-underline__icon">{opt.icon}</span>}
        <span className="uxm-tabs-underline__label">{opt.label}</span>
      </button>
    );
  });

  if (!folds) {
    return (
      <div role="tablist" className={cn('uxm-tabs-underline', className)} {...rest}>
        {tabs}
      </div>
    );
  }

  // The tablist is what these name; the root is only the frame around it.
  const {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    ...frame
  } = rest;

  const menuItems: MenuEntry[] = hidden.map((i) => {
    const opt = options[i];
    return {
      key: opt.value,
      label: opt.label,
      disabled: opt.disabled,
      onSelect: () => {
        focusAfterPick.current = opt.value;
        select(opt.value);
      },
    };
  });

  const moreContent = (count: number) => (
    <>
      <span className="uxm-tabs-underline__label">{moreLabel(count)}</span>
      <Icon glyph="chevron-down" size={12} className="uxm-tabs-underline__more-icon" aria-hidden="true" />
    </>
  );

  return (
    <div
      ref={rootRef}
      className={cn('uxm-tabs-underline', 'uxm-tabs-underline--overflow-menu', className)}
      {...frame}
    >
      <div
        role="tablist"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        className="uxm-tabs-underline__list"
      >
        {tabs}
      </div>
      {hidden.length > 0 && (
        <Menu
          items={menuItems}
          aria-label={moreAriaLabel}
          className="uxm-tabs-underline__menu"
          renderTrigger={({ triggerProps }) => (
            <button
              {...triggerProps}
              type="button"
              className="uxm-tabs-underline__tab uxm-tabs-underline__more"
            >
              {moreContent(hidden.length)}
            </button>
          )}
        />
      )}
      {/* Every tab in its active weight, and the trigger at its widest count:
          what the fit is worked out from. Out of sight, out of the
          accessibility tree, and inside a zero-size box so it never widens a
          scrolling ancestor. */}
      <div ref={rulerRef} className="uxm-tabs-underline__ruler" aria-hidden="true" inert>
        <div className="uxm-tabs-underline__ruler-row">
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              tabIndex={-1}
              data-measure="tab"
              className="uxm-tabs-underline__tab uxm-tabs-underline__tab--active"
            >
              {opt.icon && <span className="uxm-tabs-underline__icon">{opt.icon}</span>}
              <span className="uxm-tabs-underline__label">{opt.label}</span>
            </button>
          ))}
          <button type="button" tabIndex={-1} data-measure="more" className="uxm-tabs-underline__tab uxm-tabs-underline__more">
            {moreContent(options.length)}
          </button>
        </div>
      </div>
    </div>
  );
}
