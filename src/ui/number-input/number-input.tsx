'use client';

import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react';

import { cn, mergeDescribedBy } from '@/helpers';
import { clampNumeric, maskNumeric } from '@/lib/numeric';
import { FieldError } from '@/ui/field-error';
import { Icon } from '@/ui/icon';
import { IconButton } from '@/ui/icon-button';

import { useControllableState } from '../../hooks/use-controllable-state';

import type { ChangeEvent, FocusEvent, InputHTMLAttributes } from 'react';

export interface NumberInputProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'onChange' | 'value' | 'defaultValue' | 'type' | 'min' | 'max'
  > {
  /** Current value as a digit string (controlled). E.g. `"1234"` or `"-12.5"`. */
  value?: string;
  /** Initial value for uncontrolled usage. */
  defaultValue?: string;
  /**
   * Called on every keystroke with the masked, digit-only string. The
   * value is sanitized — non-digit characters are stripped, only the
   * configured sign / decimal characters survive. Clamping to `min`/
   * `max` happens on blur, not per-keystroke, so the user can type
   * freely without the value being yanked mid-typing.
   */
  onChange?: (value: string) => void;
  /** Clamp the committed value down to this minimum on blur. */
  min?: number;
  /** Clamp the committed value up to this maximum on blur. */
  max?: number;
  /** Allow a leading `-` sign. Defaults to `false` (unsigned). */
  allowNegative?: boolean;
  /** Allow a single `.` decimal separator. Defaults to `false` (integer-only). */
  allowDecimal?: boolean;
  /**
   * Maximum number of decimal places. Only meaningful when
   * `allowDecimal` is true. Excess digits are dropped during masking.
   * Defaults to 2 (e.g. "12.34" max, "12.345" → "12.34").
   */
  decimals?: number;
  /**
   * Show a clear (✕) button at the trailing edge when the field has a value.
   * On by default (opt out with `clearable={false}`). The component owns the
   * reset — it clears its own uncontrolled state and fires `onChange("")`, so
   * no separate `onClear` is needed (mirrors Select / DateInput).
   *
   * The ✕ needs its own room at the trailing edge, so in a field too narrow
   * to keep a few digits readable beside it (a quantity column, say) the
   * button is dropped and the value gets the whole width.
   */
  clearable?: boolean;
  /** Accessible name for the clear button. Default `"Clear"`. */
  clearLabel?: string;
  /**
   * When set to a non-empty string, the field renders in its error state:
   * red border (`.uxm-number-input--error`), `aria-invalid`, and the message
   * below the input. Omit (or pass an empty string) for the normal state.
   */
  error?: string;
}

/** The clear button (22px) plus its gap to the value — `.uxm-number-input--clearable`'s reserve beyond the side padding. */
const CLEAR_RESERVE = 30;
/** The narrowest value room worth keeping the ✕ for: about four digits at the default size. */
const MIN_VALUE_ROOM = 32;

/**
 * Whether the ✕ can sit beside the value without hiding it. Measured off the
 * wrapper, whose width the class swap never changes, so it can't oscillate.
 * A zero width means "not laid out" (jsdom, a `display: none` panel): the ✕
 * stays, as before, rather than flicker when the panel opens.
 */
function useClearFits(enabled: boolean) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [fits, setFits] = useState(true);
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const input = wrap?.querySelector('input');
    if (!enabled || !wrap || !input) return;
    const read = () => {
      const width = wrap.getBoundingClientRect().width;
      if (!width) return setFits(true);
      const cs = getComputedStyle(input);
      const padX = parseFloat(cs.paddingLeft) || 0;
      const borders = (parseFloat(cs.borderLeftWidth) || 0) + (parseFloat(cs.borderRightWidth) || 0);
      setFits(width - borders - padX - (padX + CLEAR_RESERVE) >= MIN_VALUE_ROOM);
    };
    read();
    // No ResizeObserver (an old engine, or jsdom without a stub): the first
    // read still decides, it just doesn't re-decide on a resize.
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(read);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [enabled]);
  return { wrapRef, fits };
}

/**
 * A themable typing-only numeric input. No `−` / `+` buttons (use
 * the `NumberStepper` atom for that), no currency
 * formatting (use `CurrencyInput`). Mask strips non-digits in real
 * time; `min`/`max` clamping fires on blur so typing isn't yanked
 * mid-character.
 *
 * Architecturally mirrors `TextInput`: the root `<input>` IS the
 * visible surface (no positioning wrapper), so theming flows through
 * `.uxm-number-input` directly and the state pseudos / forced-state
 * modifiers live on the same element.
 */
export function NumberInput({
  value,
  defaultValue,
  onChange,
  min,
  max,
  allowNegative = false,
  allowDecimal = false,
  decimals = 2,
  clearable = true,
  clearLabel = 'Clear',
  className,
  error,
  disabled,
  onBlur,
  ...rest
}: NumberInputProps) {
  const errorId = useId();
  const [current, setValue] = useControllableState(
    value,
    maskNumeric(defaultValue ?? '', allowNegative, allowDecimal, decimals),
    onChange,
  );

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      setValue(maskNumeric(e.target.value, allowNegative, allowDecimal, decimals));
    },
    [allowNegative, allowDecimal, decimals, setValue],
  );

  const handleBlur = useCallback(
    (e: FocusEvent<HTMLInputElement>) => {
      // Clamp on blur — the user has stopped typing, now we enforce
      // the bounds. Doing this per-keystroke would yank values out
      // from under the cursor as they type, which feels broken.
      const clamped = clampNumeric(current ?? '', min, max);
      if (clamped !== current) setValue(clamped);
      onBlur?.(e);
    },
    [current, min, max, setValue, onBlur],
  );

  // Clear owns its own reset: wipe uncontrolled state and notify via
  // onChange(""). Mirrors Select / DateInput (components that hold their own
  // value state, unlike TextInput which needs an onClear).
  const handleClear = useCallback(() => setValue(''), [setValue]);
  const { wrapRef, fits } = useClearFits(clearable);
  const reserve = clearable && fits;
  const showClear = reserve && !!current && !disabled;

  const input = (
    // `{...rest}` is spread FIRST so the managed props below always win
    // (same rule as TextInput) — a consumer prop can't clobber the mask's
    // value/onChange or the computed error state.
    <input
      {...rest}
      // `type="text"` with `inputMode` (not `type="number"`) for the same
      // reasons as PhoneInput: native number inputs ship browser spinner UI
      // we'd have to suppress, trigger autofill / smart-keypad heuristics that
      // fight controlled values, and disagree across browsers on accepted
      // characters. Our mask is the source of truth.
      type="text"
      inputMode={allowDecimal ? 'decimal' : 'numeric'}
      autoComplete="off"
      className={cn(
        'uxm-number-input',
        error && 'uxm-number-input--error',
        reserve && 'uxm-number-input--clearable',
        className,
      )}
      aria-invalid={error ? true : undefined}
      aria-describedby={mergeDescribedBy(rest['aria-describedby'], error ? errorId : undefined)}
      value={current}
      onChange={handleChange}
      onBlur={handleBlur}
      disabled={disabled}
    />
  );

  return (
    <>
      {clearable ? (
        // Layout-only wrapper so the clear button sits at the trailing edge;
        // visible chrome stays on `.uxm-number-input` so saved --uxm vars apply.
        <div ref={wrapRef} className="uxm-number-input-wrap">
          {input}
          {showClear && (
            <IconButton
              className="uxm-field-clear uxm-number-input__clear"
              aria-label={clearLabel}
              // Keep focus in the input so the clear-click doesn't trigger a
              // blur-clamp on the about-to-be-wiped value first.
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleClear}
            >
              <Icon glyph="close" />
            </IconButton>
          )}
        </div>
      ) : (
        input
      )}
      {error && (
        <FieldError id={errorId} className="uxm-number-input__error-message">
          {error}
        </FieldError>
      )}
    </>
  );
}
NumberInput.hasError = true;
