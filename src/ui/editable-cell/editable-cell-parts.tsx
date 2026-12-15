'use client';

import { Banner } from '../banner';
import { Icon } from '../icon';
import { Popover } from '../popover';

import type { CellError } from './editable-cell.types';
import type { RefObject } from 'react';

/**
 * The problem a commit raised, hung under the cell in a portal'd popover so
 * the table row never changes height. The popover must not manage focus: the
 * editor keeps it for in-place correction or retry. Escape and outside clicks
 * already mean cancel / blur-commit in edit mode, so the popover's own close
 * triggers are off; it opens and closes purely with the error state.
 */
export function EditableCellErrorPopover({
  anchor,
  error,
  onDismiss,
}: {
  anchor: RefObject<HTMLElement | null>;
  error: CellError | null;
  onDismiss: () => void;
}) {
  return (
    <Popover
      open={Boolean(error)}
      onOpenChange={(next) => {
        if (!next) onDismiss();
      }}
      anchor={anchor}
      placement="bottom-start"
      closeOnEscape={false}
      closeOnOutsideClick={false}
      restoreFocus={false}
      role="presentation"
    >
      {error && (
        <Banner variant={error.severity} id="uxm-editable-cell__error" className="uxm-editable-cell__error-banner">
          {error.message}
        </Banner>
      )}
    </Popover>
  );
}

/**
 * The in-field ✕ that empties the draft (mirrors TextInput / NumberInput). Out
 * of the tab order, the in-field-clear convention: Tab must keep moving to the
 * next real control, and the blur it fires commits and leaves edit mode, which
 * would unmount a focused ✕ mid-shift and drop focus to `<body>`. Its mousedown
 * is swallowed so a click doesn't blur (and commit) the editor before it lands.
 * Pointer-only; select-all + Delete is the keyboard path to the same result.
 */
export function EditableCellClearButton({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <button
      type="button"
      className="uxm-editable-cell__clear"
      tabIndex={-1}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClear}
      aria-label={label}
    >
      <Icon glyph="close" size={12} />
    </button>
  );
}
