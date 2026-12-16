/**
 * DateInput's calendar and the studio ColorPicker dropdown dismiss through the
 * shared `useDismiss`: an outside mousedown or Escape closes them, a press
 * inside does not, and Escape belongs to the innermost layer only — one press
 * inside a Dialog closes the picker, not the dialog under it.
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ColorPicker } from '@/studio/editors/color-picker';

import { DateInput, Dialog } from '../src/ui';

const calendar = () => screen.queryByRole('dialog', { name: 'Choose date' });
const escape = () => fireEvent.keyDown(document, { key: 'Escape' });

describe('DateInput calendar dismissal', () => {
  it('Escape closes it', () => {
    render(<DateInput aria-label="d" />);
    fireEvent.click(screen.getByRole('button', { name: 'Open calendar' }));
    expect(calendar()).not.toBeNull();
    escape();
    expect(calendar()).toBeNull();
  });

  it('an outside mousedown closes it; one inside the calendar does not', () => {
    render(
      <>
        <DateInput aria-label="d" />
        <p>outside</p>
      </>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Open calendar' }));
    fireEvent.mouseDown(calendar()!);
    expect(calendar()).not.toBeNull();
    fireEvent.mouseDown(screen.getByText('outside'));
    expect(calendar()).toBeNull();
  });

  it('inside a Dialog, Escape closes the calendar and leaves the dialog open', () => {
    const onOpenChange = vi.fn();
    render(
      <Dialog open onOpenChange={onOpenChange} aria-labelledby="t">
        <h2 id="t">Form</h2>
        <DateInput aria-label="d" />
      </Dialog>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Open calendar' }));
    expect(calendar()).not.toBeNull();
    escape();
    expect(calendar()).toBeNull();
    expect(onOpenChange).not.toHaveBeenCalled();
    escape();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe('ColorPicker dropdown dismissal', () => {
  const openPicker = () => {
    const trigger = document.querySelector<HTMLButtonElement>('button[aria-haspopup]')!;
    fireEvent.click(trigger);
    return trigger;
  };
  const dropdownOpen = () => screen.queryByText('None', { selector: 'span' }) !== null;

  it('Escape closes it and returns focus to the trigger', () => {
    render(<ColorPicker label="Fill" value="var(--color-accent-bold)" onChange={() => {}} allowNone />);
    const trigger = openPicker();
    expect(dropdownOpen()).toBe(true);
    (document.body as HTMLElement).focus();
    escape();
    expect(dropdownOpen()).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it('an outside mousedown closes it without moving focus; one inside does not', () => {
    render(
      <>
        <ColorPicker label="Fill" value="var(--color-accent-bold)" onChange={() => {}} allowNone />
        <button type="button">elsewhere</button>
      </>,
    );
    const trigger = openPicker();
    fireEvent.mouseDown(screen.getByText('None', { selector: 'span' }));
    expect(dropdownOpen()).toBe(true);
    const elsewhere = screen.getByRole('button', { name: 'elsewhere' });
    elsewhere.focus();
    fireEvent.mouseDown(elsewhere);
    expect(dropdownOpen()).toBe(false);
    expect(document.activeElement).not.toBe(trigger);
  });

  it('inside a Dialog, Escape closes the dropdown and leaves the dialog open', () => {
    const onOpenChange = vi.fn();
    render(
      <Dialog open onOpenChange={onOpenChange} aria-labelledby="t">
        <h2 id="t">Theme</h2>
        <ColorPicker label="Fill" value="var(--color-accent-bold)" onChange={() => {}} allowNone />
      </Dialog>,
    );
    openPicker();
    expect(dropdownOpen()).toBe(true);
    escape();
    expect(dropdownOpen()).toBe(false);
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
