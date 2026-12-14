import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ButtonGroup, FilterTabs, Tabs, TabsUnderline, ViewSwitcher } from '@/ui';

import { useControllableState } from '../src/hooks/use-controllable-state';

import type { ComponentType } from 'react';

/**
 * `useControllableState` is the controlled / uncontrolled bridge the tabs family
 * shares. Pinned: the hook's own contract, then each atom's two modes through a
 * click — uncontrolled moves the selection itself, controlled only reports and
 * waits for the parent — so a regression in the hook shows up per atom.
 */
describe('useControllableState', () => {
  it('uncontrolled: seeds from the default, updates itself and reports', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControllableState<string>(undefined, 'a', onChange));
    expect(result.current[0]).toBe('a');
    act(() => result.current[1]('b'));
    expect(result.current[0]).toBe('b');
    expect(onChange).toHaveBeenCalledWith('b');
  });

  it('controlled: follows the value, only reports', () => {
    const onChange = vi.fn();
    const { result, rerender } = renderHook(({ value }) => useControllableState<string>(value, 'a', onChange), {
      initialProps: { value: 'x' },
    });
    act(() => result.current[1]('y'));
    expect(result.current[0]).toBe('x');
    expect(onChange).toHaveBeenCalledWith('y');
    rerender({ value: 'y' });
    expect(result.current[0]).toBe('y');
  });

  it('ignores a later default and reports an unchanged value too', () => {
    const onChange = vi.fn();
    const { result, rerender } = renderHook(({ d }) => useControllableState<string>(undefined, d, onChange), {
      initialProps: { d: 'a' },
    });
    rerender({ d: 'b' });
    expect(result.current[0]).toBe('a');
    act(() => result.current[1]('a'));
    expect(onChange).toHaveBeenCalledWith('a');
  });
});

// `icon` is ViewSwitcher's (it is icon-only; the label becomes the name).
const OPTIONS = [
  { value: 'one', label: 'One', icon: null },
  { value: 'two', label: 'Two', icon: null },
];

type Atom = ComponentType<{
  options: typeof OPTIONS;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
}>;
const ATOMS: Array<[string, Atom, string]> = [
  ['Tabs', Tabs, 'aria-selected'],
  ['TabsUnderline', TabsUnderline, 'aria-selected'],
  ['FilterTabs', FilterTabs, 'aria-selected'],
  ['ViewSwitcher', ViewSwitcher, 'aria-pressed'],
  ['ButtonGroup', ButtonGroup, 'aria-pressed'],
];

const item = (name: string, attr: string) => screen.getByRole(attr === 'aria-selected' ? 'tab' : 'button', { name });
const isOn = (name: string, attr: string) => item(name, attr).getAttribute(attr) === 'true';

describe.each(ATOMS)('%s value / defaultValue', (_name, Atom, attr) => {
  it('uncontrolled: a click moves the selection and reports it', () => {
    const onChange = vi.fn();
    render(<Atom options={OPTIONS} onChange={onChange} />);
    expect(isOn('One', attr)).toBe(true);
    fireEvent.click(item('Two', attr));
    expect(isOn('Two', attr)).toBe(true);
    expect(onChange).toHaveBeenCalledWith('two');
  });

  it('controlled: a click only reports; the parent moves the selection', () => {
    const onChange = vi.fn();
    const { rerender } = render(<Atom options={OPTIONS} value="one" onChange={onChange} />);
    fireEvent.click(item('Two', attr));
    expect(onChange).toHaveBeenCalledWith('two');
    expect(isOn('One', attr)).toBe(true);
    rerender(<Atom options={OPTIONS} value="two" onChange={onChange} />);
    expect(isOn('Two', attr)).toBe(true);
  });
});

describe('ButtonGroup uncontrolled fallback', () => {
  it('falls back to the first option when the selected one is removed', () => {
    const { rerender } = render(<ButtonGroup options={OPTIONS} defaultValue="two" />);
    expect(isOn('Two', 'aria-pressed')).toBe(true);
    rerender(<ButtonGroup options={[OPTIONS[0], { value: 'three', label: 'Three' }]} />);
    expect(isOn('One', 'aria-pressed')).toBe(true);
  });
});
