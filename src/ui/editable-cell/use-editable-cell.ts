'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { FORMAT_SPEC, formatDate as formatDateAs, invalidDateMessage, parseDate as parseFormattedDate } from '../date-input';
import { useExpandableText } from '../expandable-text/use-expandable-text';

import { isEmptyValue, isoToFormatted, parseISODate, toISODate } from './editable-cell-utils';

import type { CalendarValue } from '../calendar';
import type { CellError, EditableCellProps, EditableCellValue } from './editable-cell.types';

/** Keys `EditableCell` defaults before handing the props to the hook and the views. */
export type EditableCellDefaultedKey = 'type' | 'dateFormat' | 'searchable' | 'clearable' | 'align' | 'size' | 'required' | 'saveErrorMessage' | 'invalidNumberMessage' | 'invalidValueMessage' | 'clearSelectionLabel' | 'clearDateLabel' | 'clearValueLabel' | 'openCalendarLabel' | 'calendarDialogLabel' | 'addDateLabel' | 'lines' | 'moreLabel' | 'lessLabel';

/** `EditableCellProps` with every default applied — what the hook and the views see. */
export type EditableCellResolvedProps = Omit<EditableCellProps, EditableCellDefaultedKey> &
  Required<Pick<EditableCellProps, EditableCellDefaultedKey>>;

export interface EditableCellViewProps {
  props: EditableCellResolvedProps;
  cell: EditableCellState;
}

export type EditableCellState = ReturnType<typeof useEditableCell>;

/**
 * All of EditableCell's state, effects, commit paths and derived display
 * values — everything that is NOT per-type JSX. The four views
 * (`editable-cell-{text,textarea,date,select}.tsx`) are hook-free and read this
 * object, so the hook order is fixed here regardless of which view renders.
 */
export function useEditableCell(props: EditableCellResolvedProps) {
  const {
    value,
    onCommit,
    options,
    format,
    validate,
    requiredMessage,
    placeholder,
    forceMode,
    invalidDateMessage: invalidDateMessageProp,
    type,
    dateFormat,
    required,
    saveErrorMessage,
    invalidNumberMessage,
    invalidValueMessage,
    lines,
  } = props;
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<string>(() => {
    if (type === 'date') return isoToFormatted(value, dateFormat);
    if (Array.isArray(value)) return '';
    return String(value ?? '');
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<CellError | null>(null);
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  // `type="textarea"` edits in a <textarea>, which a ref typed for the input
  // can't hold (and `RefObject<A | B>` is not assignable to either element's
  // `ref` prop), so it gets its own handle; `focusEditor` below picks whichever
  // is mounted.
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  // Anchor for the error popover — the editing wrapper, so the banner hangs
  // under the cell without affecting the table row's layout.
  const wrapRef = useRef<HTMLSpanElement | null>(null);
  // The display-mode edit button, and whether the edit just ended from the
  // keyboard. Committing or cancelling from the keyboard unmounts the focused
  // editor, which drops focus to <body> — a keyboard user loses their place in
  // the form. Ended that way, focus goes back to the button. Ended by blur, it
  // stays wherever the user moved it. Wired by the views whose editor replaces
  // their button: `text` / `number` and `textarea`.
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const returnFocusRef = useRef(false);

  // Committed date as a Date and in the cell's mask, memoized so the display,
  // tooltip, aria-label, calendar highlight, draft sync, and cancel-reset all
  // share one parse/format instead of each re-running it. Cheap `null`/`''`
  // no-ops for non-date types. Declared before the effects so they can reuse it.
  const parsedValue = useMemo(
    () =>
      type === 'date' && typeof value === 'string' && value
        ? parseISODate(value) ?? parseFormattedDate(value, dateFormat)
        : null,
    [type, value, dateFormat],
  );
  const displayFormatted = useMemo(
    () => (type === 'date' ? isoToFormatted(value, dateFormat) : ''),
    [type, value, dateFormat],
  );

  // When the externally-committed value changes (parent state updated, or
  // someone else edited the row), sync the draft — but only when we're
  // NOT mid-edit. Mid-edit syncs would clobber what the user is typing.
  useEffect(() => {
    if (!isEditing) {
      const next = Array.isArray(value)
        ? ''
        : type === 'date'
          ? displayFormatted
          : String(value ?? '');
      // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional external-value → draft sync, gated to non-editing mode
      setDraft(next);
    }
  }, [value, isEditing, type, displayFormatted]);

  // Clamp + measure + Show more toggle for the `textarea` display. Called for
  // every type (hook order is fixed) but `enabled` only for `textarea`, so the
  // other types never measure or observe anything. `value` is the re-measure
  // key: a clamped box already at its limit does not resize when its text grows.
  const expandable = useExpandableText<HTMLSpanElement>({
    lines,
    enabled: type === 'textarea',
    measureKey: value,
  });

  // Focus whichever editor is mounted. Reads the refs at call time, so it is
  // safe from effects and from the post-rejection retry below.
  const focusEditor = useCallback(() => {
    (inputRef.current ?? textareaRef.current)?.focus();
  }, []);

  // Focus when entering edit mode. Text / number / date SELECT ALL: typing
  // immediately replaces the value — the most common edit intent — while
  // keyboard navigation (Home/End/arrows) still works to refine. A textarea
  // puts the caret at the END instead: it holds a paragraph, where an
  // accidental keystroke over a select-all would wipe the lot.
  useEffect(() => {
    if (!isEditing) {
      if (returnFocusRef.current) {
        returnFocusRef.current = false;
        triggerRef.current?.focus();
      }
      return;
    }
    returnFocusRef.current = false;
    if (type === 'textarea') {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      const end = el.value.length;
      el.setSelectionRange(end, end);
      // `setSelectionRange` doesn't scroll — bring the caret into view when the
      // text is taller than the editor's bounds.
      el.scrollTop = el.scrollHeight;
      return;
    }
    if (inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing, type]);

  // A surfaced problem and the date calendar can't share the anchor, so the
  // calendar is hidden while an error shows. Close it outright (not just via
  // the render gate) so clearing the error later — e.g. the next keystroke's
  // `setError(null)` — doesn't silently reopen a calendar the user dismissed.
  useEffect(() => {
    if (error && type === 'date') {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- close the calendar exactly when a date error appears, so it can't auto-reopen on clear
      setOpen(false);
    }
  }, [error, type]);

  const parseDraft = useCallback((): EditableCellValue => {
    // `Number('')` is 0, not NaN — map an empty/whitespace draft to NaN so
    // blur-with-empty hits the "Enter a number" boundary instead of silently
    // committing 0.
    if (type === 'number') return draft.trim() === '' ? Number.NaN : Number(draft);
    if (type === 'date') return draft;
    return draft;
  }, [type, draft]);

  // Per-type default required message; overridable via `requiredMessage`.
  // (multiselect's own default lives in MultiListbox, which owns that rule.)
  const requiredMsg =
    requiredMessage ?? (type === 'select' ? 'Select an option' : 'Required');

  const commitValue = useCallback(
    async (next: EditableCellValue): Promise<boolean> => {
      // Re-entrancy guard lives HERE, not only in each caller's render
      // condition: every commit path funnels through this function, so a new
      // call site can't forget to gate itself (`commitDate` keeps its own
      // early return for the same reason).
      if (submitting) return false;
      // Required is checked before `validate` so consumers get the empty rule
      // for free. Multiselect empties are already blocked upstream by
      // MultiListbox (they never reach here), so this covers the scalar types.
      if (required && isEmptyValue(next)) {
        setError({ message: requiredMsg, severity: 'warning' });
        return false;
      }
      const validationError = validate?.(next);
      if (validationError) {
        setError({ message: validationError, severity: 'warning' });
        return false;
      }

      setError(null);
      setSubmitting(true);
      try {
        await onCommit(next);
        setIsEditing(false);
        setOpen(false);
        return true;
      } catch (err) {
        // Error severity: the value was acceptable but saving failed.
        setError({
          message: err instanceof Error ? err.message : saveErrorMessage,
          severity: 'error',
        });
        // Refocus the input so the user can retry without re-entering edit mode.
        requestAnimationFrame(focusEditor);
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [submitting, required, requiredMsg, saveErrorMessage, validate, onCommit, focusEditor],
  );

  // Shared commit path for both the typed input (handleCommit) and the calendar
  // (handlePick). Guards a re-entrant commit while one is in flight, and skips
  // the consumer's onCommit when nothing changed — comparing normalized ISO on
  // BOTH sides so a formatted seed (or a re-picked day) isn't mistaken for a
  // change — while still running `validate` on the no-op so a required /
  // row-dependent rule still surfaces.
  const commitDate = useCallback(
    async (iso: string) => {
      if (submitting) return;
      const currentIso = parsedValue ? toISODate(parsedValue) : '';
      if (iso === currentIso) {
        const validationError = validate?.(iso);
        if (validationError) {
          setError({ message: validationError, severity: 'warning' });
          return;
        }
        setIsEditing(false);
        setOpen(false);
        setError(null);
        return;
      }
      await commitValue(iso);
    },
    [submitting, parsedValue, validate, commitValue],
  );

  const handleCommit = useCallback(async () => {
    const next = parseDraft();

    // Number type with a NaN draft is rejected at the parse boundary —
    // EXCEPT when the draft was emptied outright (the ✕, or select-all +
    // Delete): that's an intentional clear, not a typo, so it routes
    // through `commitValue('')` like every other type — `required` blocks
    // it with its own message, an optional cell commits '' and shows its
    // placeholder. Half-typed non-numbers ("-", ".") stay input errors.
    // Warning severity: the input is the problem and the user can fix it.
    if (type === 'number' && Number.isNaN(next)) {
      if (draft.trim() === '') {
        if (String(value ?? '') === '') {
          // Already empty — pure exit, no spurious onCommit (mirrors the
          // unchanged-value no-op below).
          setIsEditing(false);
          setError(null);
          return;
        }
        await commitValue('');
        return;
      }
      setError({ message: invalidNumberMessage, severity: 'warning' });
      return;
    }

    // Typed dates parse at the boundary: per the cell's `dateFormat` mask
    // first, canonical ISO as fallback. An emptied draft clears the date
    // (commits ""). Unchanged-value / submitting / validation handling all
    // live in the shared `commitDate` so typing and calendar picking behave
    // identically.
    if (type === 'date') {
      const raw = String(next).trim();
      if (raw === '') {
        await commitDate('');
        return;
      }
      const parsed = parseFormattedDate(raw, dateFormat) ?? parseISODate(raw);
      if (!parsed) {
        setError({
          message: invalidDateMessageProp ?? invalidDateMessage(dateFormat),
          severity: 'warning',
        });
        return;
      }
      await commitDate(toISODate(parsed));
      return;
    }

    // No-op when value didn't change — exit edit mode without firing
    // the consumer's handler (avoids spurious "save" calls on blur).
    // NOTE: unlike the date path in `commitDate` (which re-runs `validate`
    // on an unchanged value so a required / row-dependent rule still
    // surfaces on blur), text/number intentionally skip `validate` here.
    // These cells have no cross-row validity story today, so an unchanged
    // blur is treated as a pure exit; keep the two paths in sync if that
    // assumption ever changes.
    const valueStr = Array.isArray(value) ? '' : String(value ?? '');
    if (String(next) === valueStr) {
      setIsEditing(false);
      setError(null);
      return;
    }

    await commitValue(next);
  }, [
    parseDraft,
    type,
    draft,
    dateFormat,
    value,
    commitValue,
    commitDate,
    invalidNumberMessage,
    invalidDateMessageProp,
  ]);

  const handlePick = useCallback(
    async (calValue: CalendarValue) => {
      if (!calValue.start || submitting) return;
      setDraft(formatDateAs(calValue.start, dateFormat));
      // Routes through the shared guard: re-picking the already-selected day is
      // a no-op (no spurious onCommit), and a pick can't fire mid-commit.
      await commitDate(toISODate(calValue.start));
    },
    [dateFormat, submitting, commitDate],
  );

  // ✕ inside the editing input (text/number/date, gated by `clearable`).
  // Empties the DRAFT only — focus stays in the input (the button swallows
  // its mousedown so the field never blurs) and nothing commits until
  // Enter/blur, so required/validate still guard and Esc still restores.
  const handleClearDraft = useCallback(() => {
    setDraft('');
    setError(null);
  }, []);

  const handleCancel = useCallback(() => {
    if (Array.isArray(value)) {
      setDraft('');
    } else if (type === 'date') {
      setDraft(displayFormatted);
    } else {
      setDraft(String(value ?? ''));
    }
    setIsEditing(false);
    setOpen(false);
    setError(null);
  }, [value, type, displayFormatted]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      // Mid-composition, Enter confirms the IME candidate and Escape dismisses
      // the candidate window — both belong to the IME, not to the cell.
      // Claiming them would commit half-composed text, or cancel the whole
      // draft. `keyCode === 229` is the legacy signal some engines still send
      // instead of `isComposing`.
      if (e.nativeEvent.isComposing || e.keyCode === 229) return;
      if (type === 'textarea') {
        // A textarea's Enter is a newline — it must NOT commit, or a paragraph
        // could never be typed. Commit is Cmd/Ctrl+Enter (or blur). Plain Enter
        // is deliberately left alone: no preventDefault, so the browser inserts
        // the line break.
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
          e.preventDefault();
          returnFocusRef.current = true;
          handleCommit();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          // Cancelling an edit must not also dismiss the pane or dialog the
          // cell sits in.
          e.stopPropagation();
          returnFocusRef.current = true;
          handleCancel();
        }
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        returnFocusRef.current = true;
        handleCommit();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        // As above. A date cell needs it even with its calendar open: a browser
        // lets React unmount the calendar before the key reaches `document`, so
        // the Escape meant for it would go to the dialog underneath.
        e.stopPropagation();
        returnFocusRef.current = true;
        handleCancel();
      }
    },
    [type, handleCommit, handleCancel],
  );

  // `forceMode` (preview-only) renders the input branch without a real
  // click. `warning` / `error` also surface a sample message at that
  // severity so the matching knobs paint. Derived in the render body —
  // deliberately NOT fed into the focus effect above, so a forced preview
  // never steals focus from the rest of the page. Production leaves
  // forceMode unset, so `editing` collapses to the internal `isEditing`.
  const editing = forceMode != null || isEditing;
  const shownError: CellError | null =
    forceMode === 'error'
      ? error ?? { message: saveErrorMessage, severity: 'error' }
      : forceMode === 'warning'
        ? error ?? { message: invalidValueMessage, severity: 'warning' }
        : error;

  // Hint shown in the date input — the canonical format pattern for the
  // chosen `dateFormat`. Used as the placeholder when the cell is empty
  // and as the input placeholder in edit mode.
  const dateHint = FORMAT_SPEC[dateFormat].placeholder;

  // Compute display value
  const isEmpty = Array.isArray(value)
    ? value.length === 0
    : value === '' || value === null || value === undefined;

  const display = (() => {
    // Empty wins over `format`: a cleared cell must read as its placeholder,
    // not as the formatter's rendering of "" (e.g. a Tag formatter would
    // paint an empty pill). `format` only ever sees real values.
    if (isEmpty) return placeholder ?? (type === 'date' ? dateHint : '');
    if (format) return format(value);
    if (Array.isArray(value)) {
      // For multiselect: show labels from options if available
      if (options) {
        return value
          .map((v) => options.find((o) => o.value === v)?.label ?? v)
          .join(', ');
      }
      return value.join(', ');
    }
    if (type === 'select' && options) {
      return options.find((o) => o.value === String(value))?.label ?? String(value);
    }
    return value;
  })();

  // Plain-text form of the value, fed to the HoverTooltip so a value that's
  // clipped at the cell's max-width is still readable on hover. Best-effort
  // for custom `format` cells — those render arbitrary nodes, so the tooltip
  // falls back to the underlying value rather than extracting text from JSX.
  const isMulti = type === 'multiselect';
  const isSelect = type === 'select';
  const isDate = type === 'date';
  const titleText = isEmpty
    ? placeholder ?? ''
    : isMulti
      ? Array.isArray(value)
        ? (options ?? [])
            .filter((o) => (value as string[]).includes(o.value))
            .map((o) => o.label)
            .join(', ')
        : ''
      : isSelect
        ? (options?.find((o) => o.value === String(value))?.label ?? String(value))
        : isDate
          ? displayFormatted || String(value)
          : String(value);

  return {
    isEditing,
    setIsEditing,
    draft,
    setDraft,
    submitting,
    setSubmitting,
    error,
    setError,
    open,
    setOpen,
    inputRef,
    textareaRef,
    expandable,
    wrapRef,
    triggerRef,
    returnFocusRef,
    parsedValue,
    displayFormatted,
    parseDraft,
    commitValue,
    commitDate,
    handleCommit,
    handlePick,
    handleClearDraft,
    handleCancel,
    handleKeyDown,
    editing,
    dateHint,
    isEmpty,
    display,
    isMulti,
    isSelect,
    isDate,
    titleText,
    shownError,
  };
}
