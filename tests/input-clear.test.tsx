/**
 * The clear (✕) contract shared by TextInput and Textarea: when the button
 * shows, what it does (self-clear through `onChange` vs the `onClear`
 * override), where focus lands, and that the consumer's element ref is merged
 * with the atom's own. Both atoms run the same cases.
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState, type ComponentType, type Ref } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { Textarea, TextInput } from '../src/ui';

type FieldEl = HTMLInputElement | HTMLTextAreaElement;
interface AnyFieldProps {
  value?: string;
  defaultValue?: string;
  onChange?: (e: { target: { value: string } }) => void;
  onClear?: () => void;
  clearable?: boolean;
  disabled?: boolean;
  'aria-label'?: string;
  'aria-invalid'?: boolean;
  elRef?: Ref<FieldEl>;
}

const ATOMS: Array<[string, ComponentType<AnyFieldProps>, string]> = [
  [
    'TextInput',
    ({ elRef, ...p }) => (
      <TextInput {...(p as object)} inputRef={elRef as Ref<HTMLInputElement>} />
    ),
    'uxm-input-text__wrap',
  ],
  [
    'Textarea',
    ({ elRef, ...p }) => (
      <Textarea {...(p as object)} textareaRef={elRef as Ref<HTMLTextAreaElement>} />
    ),
    'uxm-textarea__wrap',
  ],
];

const clearBtn = () => screen.queryByRole('button', { name: 'Clear' });

describe.each(ATOMS)('%s clear button', (_name, Field, wrapClass) => {
  it('uncontrolled: hidden while empty, shows on typing, self-clears and refocuses', async () => {
    const user = userEvent.setup();
    render(<Field aria-label="f" />);
    const el = screen.getByLabelText('f') as FieldEl;
    expect(clearBtn()).toBeNull();
    await user.type(el, 'abc');
    expect(clearBtn()).not.toBeNull();
    await user.click(clearBtn()!);
    expect(el.value).toBe('');
    expect(document.activeElement).toBe(el);
    expect(clearBtn()).toBeNull();
  });

  it('uncontrolled defaultValue shows the ✕ from the first render', () => {
    render(<Field aria-label="f" defaultValue="x" />);
    expect(clearBtn()).not.toBeNull();
  });

  it('controlled: ✕ fires onChange with "" so the owner resets its state', async () => {
    const user = userEvent.setup();
    const seen: string[] = [];
    function Host() {
      const [v, setV] = useState('hello');
      return (
        <Field
          aria-label="f"
          value={v}
          onChange={(e) => {
            seen.push(e.target.value);
            setV(e.target.value);
          }}
        />
      );
    }
    render(<Host />);
    await user.click(clearBtn()!);
    expect(seen).toEqual(['']);
    expect((screen.getByLabelText('f') as FieldEl).value).toBe('');
    expect(clearBtn()).toBeNull();
  });

  it('onClear override runs instead of the self-clear and focuses the field', async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    const onChange = vi.fn();
    render(<Field aria-label="f" value="keep" onChange={onChange} onClear={onClear} />);
    await user.click(clearBtn()!);
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(screen.getByLabelText('f'));
  });

  it('no ✕ when disabled; no wrapper when clearable={false}', () => {
    const { container, rerender } = render(<Field aria-label="f" defaultValue="x" disabled />);
    expect(clearBtn()).toBeNull();
    expect(container.querySelector(`.${wrapClass}`)).not.toBeNull();
    rerender(<Field aria-label="f" defaultValue="x" clearable={false} />);
    expect(clearBtn()).toBeNull();
    expect(container.querySelector(`.${wrapClass}`)).toBeNull();
  });

  it('the consumer element ref is merged with the atom ref', async () => {
    const user = userEvent.setup();
    const ref = createRef<FieldEl>();
    render(<Field aria-label="f" defaultValue="x" elRef={ref} />);
    expect(ref.current).toBe(screen.getByLabelText('f'));
    await user.click(clearBtn()!);
    expect(ref.current?.value).toBe('');
  });
});
