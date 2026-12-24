import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Text } from '@/ui';

describe('Text', () => {
  it('adds no tone or size of its own, so both inherit', () => {
    render(<Text>Plain</Text>);
    const el = screen.getByText('Plain');
    expect(el.tagName).toBe('SPAN');
    expect(el.className).toBe('uxm-text');
  });

  it('takes tone, size, element and native attributes', () => {
    render(<Text as="p" tone="danger" size="sm" role="alert" className="mine">Failed</Text>);
    const el = screen.getByRole('alert');
    expect(el.tagName).toBe('P');
    expect(el).toHaveClass('uxm-text', 'uxm-text--danger', 'uxm-text--sm', 'mine');
  });
});

describe('Text lines', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  const size = (el: HTMLElement, scrollHeight: number) => {
    for (const [key, value] of Object.entries({ scrollWidth: 200, clientWidth: 200, scrollHeight, clientHeight: 40 })) {
      Object.defineProperty(el, key, { configurable: true, value });
    }
  };
  const hover = (el: HTMLElement) => {
    fireEvent.mouseEnter(el);
    act(() => { vi.advanceTimersByTime(400); });
    return document.querySelector('.uxm-text__tooltip');
  };

  it('clamps, keeping the caller\'s own style', () => {
    render(<Text lines={2} style={{ maxWidth: 100 }}>Long text</Text>);
    const el = screen.getByText('Long text');
    expect(el).toHaveClass('uxm-text--clamped');
    expect(el.style.maxWidth).toBe('100px');
    expect(el.style.webkitLineClamp).toBe('2');
  });

  it('takes a usable count from an odd one', () => {
    render(<><Text lines={0}>zero</Text><Text lines={2.7}>part</Text><Text lines={NaN}>none</Text></>);
    expect(screen.getByText('zero').style.webkitLineClamp).toBe('1');
    expect(screen.getByText('part').style.webkitLineClamp).toBe('2');
    expect(screen.getByText('none').style.webkitLineClamp).toBe('1');
  });

  it('still calls the caller\'s own hover handler', () => {
    const onMouseEnter = vi.fn();
    render(<Text lines={2} onMouseEnter={onMouseEnter}>Long text</Text>);
    fireEvent.mouseEnter(screen.getByText('Long text'));
    expect(onMouseEnter).toHaveBeenCalledOnce();
  });

  it('opens the whole text in a tooltip only when the clamp cuts it', () => {
    render(<Text lines={2}>Long text</Text>);
    const el = screen.getByText('Long text');
    size(el, 40);
    expect(hover(el)).toBeNull();
    fireEvent.mouseLeave(el);
    size(el, 80);
    expect(hover(el)).toHaveTextContent('Long text');
  });
});
