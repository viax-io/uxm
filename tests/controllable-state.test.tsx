import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import {
  ButtonGroup,
  ColorInputPopover,
  CurrencyInput,
  FilterTabs,
  NumberInput,
  PasswordInput,
  PhoneInput,
  PillSelect,
  Tabs,
  TabsUnderline,
  ViewSwitcher,
} from '@/ui';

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

/**
 * The input atoms on the same hook. One case each for the two modes, through
 * the control a user touches: typing, the eye toggle, a chip's ×, the swatch.
 */
describe('input atoms value / defaultValue', () => {
  it('NumberInput: uncontrolled keeps the masked text; controlled only reports', () => {
    const onChange = vi.fn();
    const { rerender } = render(<NumberInput aria-label="n" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('n'), { target: { value: '12a' } });
    expect(onChange).toHaveBeenLastCalledWith('12');
    expect(screen.getByLabelText('n')).toHaveProperty('value', '12');
    rerender(<NumberInput aria-label="n" value="5" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('n'), { target: { value: '7' } });
    expect(onChange).toHaveBeenLastCalledWith('7');
    expect(screen.getByLabelText('n')).toHaveProperty('value', '5');
  });

  it('NumberInput: blur clamps an uncontrolled value and reports it', () => {
    const onChange = vi.fn();
    render(<NumberInput aria-label="n" defaultValue="50" max={10} onChange={onChange} />);
    fireEvent.blur(screen.getByLabelText('n'));
    expect(onChange).toHaveBeenLastCalledWith('10');
    expect(screen.getByLabelText('n')).toHaveProperty('value', '10');
  });

  it('PasswordInput: the eye toggles uncontrolled, only reports when controlled', () => {
    const onToggle = vi.fn();
    const { rerender } = render(<PasswordInput aria-label="p" onToggleVisible={onToggle} />);
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(onToggle).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole('button', { name: 'Hide password' })).toBeTruthy();
    rerender(<PasswordInput aria-label="p" visible={false} onToggleVisible={onToggle} />);
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(onToggle).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole('button', { name: 'Show password' })).toBeTruthy();
  });

  it('PhoneInput: typing updates an uncontrolled number; controlled only reports', () => {
    const onChange = vi.fn();
    const { rerender } = render(<PhoneInput aria-label="ph" defaultValue={{ country: 'US', number: '' }} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('ph'), { target: { value: '555' } });
    expect(onChange).toHaveBeenLastCalledWith({ country: 'US', number: '555' });
    expect((screen.getByLabelText('ph') as HTMLInputElement).value).toContain('555');
    rerender(<PhoneInput aria-label="ph" value={{ country: 'US', number: '1' }} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('ph'), { target: { value: '19' } });
    expect(onChange).toHaveBeenLastCalledWith({ country: 'US', number: '19' });
    expect((screen.getByLabelText('ph') as HTMLInputElement).value).not.toContain('19');
  });

  it('CurrencyInput: typing updates an uncontrolled amount; controlled only reports', () => {
    const onChange = vi.fn();
    const { rerender } = render(<CurrencyInput aria-label="c" defaultValue={{ currency: 'USD', amount: '' }} onChange={onChange} />);
    // Focused, the field shows the raw amount rather than the formatted one.
    fireEvent.focus(screen.getByLabelText('c'));
    fireEvent.change(screen.getByLabelText('c'), { target: { value: '42' } });
    expect(onChange).toHaveBeenLastCalledWith({ currency: 'USD', amount: '42' });
    expect(screen.getByLabelText('c')).toHaveProperty('value', '42');
    rerender(<CurrencyInput aria-label="c" value={{ currency: 'USD', amount: '1' }} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('c'), { target: { value: '19' } });
    expect(onChange).toHaveBeenLastCalledWith({ currency: 'USD', amount: '19' });
    expect(screen.getByLabelText('c')).toHaveProperty('value', '1');
  });

  it('PillSelect: removing a chip updates uncontrolled; controlled only reports', () => {
    const onChange = vi.fn();
    const opts = ['Red', 'Green'];
    const removes = () => screen.getAllByRole('button', { name: 'Remove' });
    const { rerender } = render(<PillSelect options={opts} defaultValue={['Red', 'Green']} onChange={onChange} />);
    fireEvent.click(removes()[0]);
    expect(onChange).toHaveBeenLastCalledWith(['Green']);
    expect(removes()).toHaveLength(1);
    rerender(<PillSelect options={opts} value={['Red', 'Green']} onChange={onChange} />);
    fireEvent.click(removes()[0]);
    expect(onChange).toHaveBeenLastCalledWith(['Green']);
    expect(removes()).toHaveLength(2);
  });

  it('ColorInputPopover: the swatch opens uncontrolled; controlled only reports', () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(<ColorInputPopover defaultValue="#ff0000" onOpenChange={onOpenChange} />);
    const trigger = () => screen.getByRole('button', { name: /choose color/i });
    fireEvent.click(trigger());
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    rerender(<ColorInputPopover defaultValue="#ff0000" open={false} onOpenChange={onOpenChange} />);
    fireEvent.click(trigger());
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
  });
});
