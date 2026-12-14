import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { EditableCell } from '@/ui';

/**
 * The error popover and the in-field ✕ are shared by the text, textarea, date
 * and select editors. Pinned per editor: the problem shows under the cell and
 * is wired to the field (`aria-describedby` → the banner's id), typing clears
 * it, and the ✕ stays out of the tab order, empties the draft and keeps focus.
 */
const EDITORS = [
  ['text', {}],
  ['textarea', {}],
  ['date', {}],
] as const;

describe.each(EDITORS)('EditableCell type="%s" shared parts', (type, extra) => {
  const open = async (props: Record<string, unknown> = {}) => {
    render(<EditableCell type={type} value="" onCommit={vi.fn()} aria-label="Cell" {...extra} {...props} />);
    await userEvent.click(screen.getByRole('button', { name: 'Cell' }));
    return screen.getByRole('textbox');
  };

  it('shows a problem under the cell, wired to the field, cleared by typing', async () => {
    // `validate` for text/textarea; for date, '1' doesn't parse, which raises
    // the date-format warning through the same popover.
    const field = await open({ validate: () => 'Nope' });
    await userEvent.type(field, '1');
    await userEvent.tab(); // blur commits in every editor (Enter is a newline in a textarea)
    await waitFor(() => expect(document.getElementById('uxm-editable-cell__error')).not.toBeNull());
    expect(document.getElementById('uxm-editable-cell__error')!.textContent).not.toBe('');
    expect(field).toHaveAttribute('aria-describedby', 'uxm-editable-cell__error');
    expect(field).toHaveAttribute('aria-invalid', 'true');
    await userEvent.type(field, '2');
    await waitFor(() => expect(document.getElementById('uxm-editable-cell__error')).toBeNull());
  });

  it('the ✕ is out of the tab order, empties the draft and keeps focus', async () => {
    const field = await open({ clearable: true });
    await userEvent.type(field, '12');
    const clear = screen.getAllByRole('button').find((b) => b.classList.contains('uxm-editable-cell__clear'))!;
    expect(clear).toHaveAttribute('tabindex', '-1');
    await userEvent.click(clear);
    expect(field).toHaveValue('');
    expect(field).toHaveFocus();
  });
});

describe('EditableCell type="select" shared parts', () => {
  it('shows a forced problem under the cell', () => {
    render(
      <EditableCell type="select" value="a" options={[{ value: 'a', label: 'A' }]} onCommit={vi.fn()} forceMode="warning" />,
    );
    expect(document.getElementById('uxm-editable-cell__error')).not.toBeNull();
  });
});
