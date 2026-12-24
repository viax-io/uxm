import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ListItem, SearchDropdown } from '@/ui';

const LONG = 'A long description that runs on and on';

/** jsdom has no layout: give an element the box the browser would. */
function size(el: Element, scrollHeight: number) {
  for (const [key, value] of Object.entries({ scrollWidth: 200, clientWidth: 200, scrollHeight, clientHeight: 40 })) {
    Object.defineProperty(el, key, { value, configurable: true });
  }
}

function hover(el: Element) {
  fireEvent.mouseEnter(el);
  act(() => { vi.advanceTimersByTime(400); });
  return document.querySelector('.uxm-line-clamp__tooltip');
}

describe('line clamps on list rows (#298)', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('leaves a ListItem alone when unset', () => {
    render(<ListItem value={LONG}>Name</ListItem>);
    expect(screen.getByText(LONG).className).toBe('uxm-list-item__value');
    expect(screen.getByText('Name').className).toBe('uxm-list-item__title');
  });

  it('clamps a ListItem value, with a tooltip only when it is cut', () => {
    render(<ListItem interactive value={LONG} valueLines={2}>Name</ListItem>);
    const value = screen.getByText(LONG);
    expect(value).toHaveClass('uxm-list-item__value', 'uxm-line-clamp');
    expect(value.style.webkitLineClamp).toBe('2');
    size(value, 40);
    expect(hover(value)).toBeNull();
    fireEvent.mouseLeave(value);
    size(value, 80);
    expect(hover(value)).toHaveTextContent(LONG);
  });

  it('clamps a SearchDropdown option, not the trigger', () => {
    const { container } = render(
      <SearchDropdown
        aria-label="Product"
        value="a"
        onChange={() => {}}
        options={[{ value: 'a', label: 'Name', description: LONG }]}
        descriptionLines={2}
      />,
    );
    expect(container.querySelector('.uxm-search-dropdown__description')).not.toHaveClass('uxm-line-clamp');
    fireEvent.click(screen.getByRole('combobox'));
    const option = document.querySelector('[role="option"]') as HTMLElement;
    expect(option.querySelector('.uxm-search-dropdown__description')).toHaveClass('uxm-line-clamp');
    expect(option.querySelector('.uxm-search-dropdown__option-label')).not.toHaveClass('uxm-line-clamp');
  });

  it('clamps an option with a label alone, and only when asked', () => {
    const picker = (labelLines?: number) => (
      <SearchDropdown aria-label="Product" value="" onChange={() => {}} options={[{ value: 'a', label: LONG }]} labelLines={labelLines} />
    );
    const { rerender } = render(picker());
    fireEvent.click(screen.getByRole('combobox'));
    const label = () => document.querySelector('[role="option"] .uxm-search-dropdown__option-label');
    expect(label()).not.toHaveClass('uxm-line-clamp');
    rerender(picker(2));
    expect(label()).toHaveClass('uxm-line-clamp');
  });

  it('keeps the tooltip out of the way of a click on the row', () => {
    render(<ListItem interactive titleLines={1}>{LONG}</ListItem>);
    const title = screen.getByText(LONG);
    size(title, 80);
    expect(hover(title)?.closest<HTMLElement>('.uxm-hover-tooltip')?.style.pointerEvents).toBe('none');
  });
});
