/**
 * NumberInput drops its ✕ when the field is too narrow to keep the value
 * readable beside it (#281). In a 76px table column the reserve for the ✕
 * left the value −54px of room, so a quantity rendered as an empty box with a
 * ✕ in it. jsdom has no layout: the wrapper's width is stubbed, and the
 * field's padding and border are set inline so getComputedStyle sees them.
 */
import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { NumberInput } from '../src/ui';

const CHROME = { padding: '10px 12px', border: '1px solid' };

let width = 0;
const observers: ResizeObserverCallback[] = [];

function stubLayout() {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    () => ({ width, height: 39, top: 0, left: 0, right: width, bottom: 39, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect,
  );
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
      constructor(callback: ResizeObserverCallback) {
        observers.push(callback);
      }
    },
  );
}

function field(value = '12') {
  return render(<NumberInput aria-label="Quantity" value={value} onChange={() => {}} style={CHROME} />);
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  observers.length = 0;
  width = 0;
});

describe('NumberInput clear button and the room it needs', () => {
  it('drops the ✕ and its reserved room in a field too narrow for both', () => {
    stubLayout();
    width = 52; // a 76px column minus 12px cell padding each side
    field();
    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Quantity' })).not.toHaveClass('uxm-number-input--clearable');
    expect(screen.getByRole('textbox', { name: 'Quantity' })).toHaveValue('12');
  });

  it('keeps the ✕ in a field wide enough for it', () => {
    stubLayout();
    width = 160;
    field();
    expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Quantity' })).toHaveClass('uxm-number-input--clearable');
  });

  it('re-decides when the field is resized', () => {
    stubLayout();
    width = 160;
    field();
    expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();

    width = 52;
    act(() => observers.at(-1)!([], {} as ResizeObserver));
    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();

    width = 160;
    act(() => observers.at(-1)!([], {} as ResizeObserver));
    expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
  });

  it('keeps the ✕ while the field is not laid out (zero width)', () => {
    stubLayout();
    width = 0;
    field();
    expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
  });

  it('does not measure when clearable is off', () => {
    stubLayout();
    width = 52;
    render(<NumberInput aria-label="Quantity" value="12" onChange={() => {}} clearable={false} />);
    expect(observers).toHaveLength(0);
    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
  });
});
