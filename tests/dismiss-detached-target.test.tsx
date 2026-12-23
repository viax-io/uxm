import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { describe, expect, it, vi } from 'vitest';

import { Dialog, EditableCell, MultiListbox, PillSelect } from '@/ui';

/**
 * A press inside a panel stays "inside" even when it removes the pressed node.
 *
 * Options commit on mousedown, and in a browser React re-renders before the
 * event reaches `useDismiss`'s listener on `document`. Testing Library batches
 * that render until after dispatch, which hides the bug, so these tests force
 * the browser's order: `flushSync` in `onChange`, or removing the node by hand
 * where the state is internal to the atom.
 */
const LABELS = ['Alpha', 'Beta', 'Gamma'];

function Multi({ onOpenChange }: { onOpenChange: (open: boolean) => void }) {
  const [value, setValue] = useState(['Alpha', 'Beta']);
  return (
    <Dialog open onOpenChange={onOpenChange}>
      <MultiListbox
        items={LABELS}
        value={value}
        onChange={(next) => flushSync(() => setValue(next))}
        getKey={(x) => x}
        getLabel={(x) => x}
        renderItem={(x) => x}
        renderTrigger={({ triggerProps }) => (
          <button type="button" {...triggerProps}>
            pick
          </button>
        )}
      />
    </Dialog>
  );
}

function Pills({ onOpenChange }: { onOpenChange: (open: boolean) => void }) {
  const [value, setValue] = useState(['Alpha']);
  return (
    <Dialog open onOpenChange={onOpenChange}>
      <PillSelect
        options={LABELS}
        value={value}
        onChange={(next) => flushSync(() => setValue(next))}
      />
    </Dialog>
  );
}

describe('a mousedown that removes its own target', () => {
  it('unticking a MultiListbox option by its tick keeps the list and the Dialog open', () => {
    const onOpenChange = vi.fn();
    render(<Multi onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByText('pick'));

    const tick = screen.getByRole('option', { name: 'Alpha' }).querySelector('svg')!;
    fireEvent.mouseDown(tick);

    expect(tick.isConnected).toBe(false);
    expect(screen.getByRole('option', { name: 'Alpha' })).toHaveAttribute('aria-selected', 'false');
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('picking a PillSelect option, which leaves the list, keeps the list and the Dialog open', () => {
    const onOpenChange = vi.fn();
    render(<Pills onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole('combobox'));

    const option = screen.getByRole('option', { name: 'Beta' });
    fireEvent.mouseDown(option);

    expect(option.isConnected).toBe(false);
    expect(screen.getByRole('option', { name: 'Gamma' })).toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('unticking in a multiselect EditableCell does not commit the staged draft', () => {
    const onCommit = vi.fn();
    render(
      <EditableCell
        type="multiselect"
        aria-label="Tags"
        value={['Alpha', 'Beta']}
        options={LABELS.map((x) => ({ value: x, label: x }))}
        onCommit={onCommit}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Tags' }));

    const tick = screen.getByRole('option', { name: 'Alpha' }).querySelector('svg')!;
    // The draft is the atom's own state, so stand in for React's removal.
    // Put back afterwards: React still expects to remove it itself.
    const box = tick.parentElement!;
    const detach = () => tick.remove();
    document.body.addEventListener('mousedown', detach, { once: true });
    const restore = () => box.append(tick);
    window.addEventListener('mousedown', restore, { once: true });
    fireEvent.mouseDown(tick);

    expect(screen.getByRole('option', { name: 'Alpha' })).toHaveAttribute('aria-selected', 'false');
    expect(onCommit).not.toHaveBeenCalled();
  });

  it('still dismisses on a press outside', () => {
    const onOpenChange = vi.fn();
    render(<Multi onOpenChange={onOpenChange} />);
    fireEvent.mouseDown(document.body);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
