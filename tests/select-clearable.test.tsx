/**
 * Single-mode Select's clear (#282). A placeholder option makes the field
 * clearable — trigger ✕ plus a "Clear" in the panel — and `clearable={false}`
 * turns both off for a choice that can only be changed, while the placeholder
 * still prompts the first pick.
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Select } from '../src/ui';

import type { ChangeEvent } from 'react';

function Billing(props: { value: string; clearable?: boolean; onChange?: (v: string) => void }) {
  return (
    <Select
      aria-label="Billing"
      value={props.value}
      clearable={props.clearable}
      onChange={(e: ChangeEvent<HTMLSelectElement>) => props.onChange?.(e.target.value)}
    >
      <option value="" disabled>
        Choose
      </option>
      <option value="MONTH">Monthly</option>
      <option value="YEAR">Annual</option>
    </Select>
  );
}

describe('Select (single) clear', () => {
  it('offers the clear on a placeholder select by default, and clearing fires an empty value', async () => {
    const onChange = vi.fn();
    render(<Billing value="YEAR" onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Clear selection' }));
    expect(onChange).toHaveBeenCalledWith('');
  });

  it('offers the "Clear" in the panel by default', async () => {
    render(<Billing value="YEAR" />);
    await userEvent.click(screen.getByRole('combobox', { name: 'Billing' }));
    expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
  });

  it('drops the trigger ✕ and the panel "Clear" with clearable={false}', async () => {
    render(<Billing value="YEAR" clearable={false} />);
    expect(screen.queryByRole('button', { name: 'Clear selection' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('combobox', { name: 'Billing' }));
    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
  });

  it('still shows the placeholder before the first pick with clearable={false}', () => {
    render(<Billing value="" clearable={false} />);
    expect(screen.getByRole('combobox', { name: 'Billing' })).toHaveTextContent('Choose');
  });
});
