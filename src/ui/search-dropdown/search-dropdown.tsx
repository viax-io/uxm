'use client';

import { useId, useMemo, type CSSProperties, type ReactNode } from 'react';

import { cn, mergeDescribedBy } from '@/helpers';

import { FieldError } from '../field-error';
import { LineClamp } from '../hover-tooltip/line-clamp';
import { Icon } from '../icon';
import { IconButton } from '../icon-button';
import { Listbox } from '../listbox';

export interface SearchDropdownOption {
  value: string;
  label: string;
  /** Optional secondary text shown to the right of the label (e.g. category meta). */
  meta?: string;
  /**
   * Optional second line under the label, smaller and muted — the code or id
   * behind a readable name ("Autoship quote" over `AutoshipQuote`). Shown in
   * the option row and, for the selected option, in the trigger. Searchable.
   */
  description?: string;
  /** Optional leading visual — typically an `<Icon>` for icon-glyph pickers. */
  icon?: ReactNode;
  /**
   * Extra search terms matched alongside `label`, never rendered. Lets a
   * picker stay findable by synonym without stuffing those synonyms into the
   * visible name — the icon registry's `keywords` arrive here via
   * `ICON_OPTIONS`.
   */
  keywords?: string[];
}

// Module-level so the reference is stable: `Listbox` memoises its filtered
// list on `filterItems`, and an inline arrow would recompute it every render.
function filterByLabelOrKeywords(
  items: SearchDropdownOption[],
  query: string,
): SearchDropdownOption[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items.filter(
    (o) =>
      o.label.toLowerCase().includes(q) ||
      (o.description?.toLowerCase().includes(q) ?? false) ||
      (o.keywords?.some((k) => k.toLowerCase().includes(q)) ?? false),
  );
}

export interface SearchDropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: SearchDropdownOption[];
  /** Trigger placeholder when no value is selected. */
  placeholder?: string;
  /** Search input placeholder inside the popover. */
  searchPlaceholder?: string;
  /** Disabled state — trigger can't open and renders as inert. */
  disabled?: boolean;
  /**
   * When set to a non-empty string, the trigger renders in its error
   * state: red border (`.uxm-search-dropdown--error .uxm-search-dropdown__trigger`),
   * `aria-invalid` on the combobox trigger, and the message below it.
   * Omit (or pass an empty string) for the normal state.
   */
  error?: string;
  className?: string;
  style?: CSSProperties;
  'aria-label'?: string;
  /**
   * Forwarded to the `role="combobox"` trigger. `FormField` injects both — `id` for its
   * label association, `aria-describedby` for the hint — so wiring these
   * makes the atom hint-associable; the describedby is merged with the
   * atom's own error-message id, consumer ids first.
   */
  id?: string;
  'aria-describedby'?: string;

  /**
   * Lines an option's label may take in the list before an ellipsis, with the
   * whole of it in a tooltip when something is cut. Unset, it keeps to one line
   * and has no tooltip. The trigger always keeps to one.
   */
  labelLines?: number;
  /** The same for an option's `description`. */
  descriptionLines?: number;
  /** Accessible name for the clear button. Default `"Clear selection"`. */
  clearLabel?: string;
}

/**
 * Combobox-style dropdown — trigger button opens a popover with a
 * search input and a filtered list of options. Use for value pickers
 * with too many options to scan in a native `<select>` (icon glyphs,
 * country codes, large enums). For ≤12 options, prefer the native
 * `<Select>` atom.
 *
 * Internally a thin wrapper over the shared `<Listbox>` atom:
 *   - Listbox owns the popover (positioning + portal + flip-on-overflow),
 *     click-outside, Escape, keyboard nav (Arrow/Home/End/Enter),
 *     ARIA listbox/option roles, focus management, the right-edge ✓
 *     on the selected row.
 *   - SearchDropdown layers its own trigger chrome on top
 *     (`.uxm-search-dropdown__trigger` with `--uxm-search-dropdown-trigger-*`
 *     theming) and renders the icon + label + meta inside each row via
 *     `renderItem`.
 *
 * Panel theming (bg, border, radius, shadow, option states, group
 * headers) flows from the shared `listbox` registry entry — tune it
 * once and every dropdown in the app reflects the change. SearchDropdown's
 * own registry entry only themes the TRIGGER.
 */
export function SearchDropdown({
  value,
  onChange,
  options,
  placeholder = 'Select…',
  searchPlaceholder = 'Search…',
  disabled = false,
  error,
  className,
  style,
  'aria-label': ariaLabel,
  id,
  'aria-describedby': describedBy,
  labelLines,
  descriptionLines,
  clearLabel = 'Clear selection',
}: SearchDropdownProps) {
  const errorId = useId();
  const selected = useMemo(
    () => options.find((o) => o.value === value) ?? null,
    [options, value],
  );

  return (
    <>
    <Listbox<SearchDropdownOption>
      items={options}
      getKey={(o) => o.value}
      getLabel={(o) => o.label}
      // Default filter widened to `keywords`; without this the base Listbox
      // matches `label` only, and a synonym-only match is unreachable.
      filterItems={filterByLabelOrKeywords}
      value={selected}
      // The old SearchDropdown's `onChange(value: string)` signature stays
      // — coerce null (Listbox supports clear via the widened signature)
      // to empty string for backward compatibility with existing callers.
      // Consumers wanting actual null/clear semantics should migrate to
      // Listbox directly.
      onChange={(next) => onChange(next?.value ?? '')}
      searchPlaceholder={searchPlaceholder}
      disabled={disabled}
      className={cn('uxm-search-dropdown', error && 'uxm-search-dropdown--error', className)}
      style={style}
      aria-label={ariaLabel}
      renderTrigger={({ open, triggerProps }) => (
        // Trigger uses `<div role="combobox">` (not `<button>`) so the
        // clear ✕ — a real `<button>` — can sit inside without invalid
        // HTML nesting. tabIndex enables keyboard focus; the spread
        // `triggerProps` brings the open/close wiring + ARIA state.
        // Disabled state runs through `aria-disabled` (CSS targets the
        // attribute since `<div>` doesn't support `:disabled`).
        // eslint-disable-next-line jsx-a11y/role-has-required-aria-props -- aria-expanded (always) and aria-controls (while open) arrive via the triggerProps spread; the rule can't see through it
        <div role="combobox"
          {...triggerProps}
          tabIndex={disabled ? -1 : 0}
          aria-disabled={disabled || undefined}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={mergeDescribedBy(describedBy, error ? errorId : undefined)}
          className={cn(
            'uxm-search-dropdown__trigger',
            open && 'uxm-search-dropdown__trigger--open',
            !selected && 'uxm-search-dropdown__trigger--empty',
            // Activates the trigger's `:hover:not(--error)` guard so the
            // error border persists on hover. The border itself is painted
            // by `.uxm-search-dropdown--error .uxm-search-dropdown__trigger`
            // (wrapper class above).
            error && 'uxm-search-dropdown__trigger--error',
          )}
        >
          {selected?.icon && (
            <span className="uxm-search-dropdown__trigger-icon" aria-hidden="true">
              {selected.icon}
            </span>
          )}
          {selected?.description ? (
            <span className="uxm-search-dropdown__trigger-text">
              <span className="uxm-search-dropdown__trigger-label">{selected.label}</span>
              <span className="uxm-search-dropdown__description">{selected.description}</span>
            </span>
          ) : (
            <span className="uxm-search-dropdown__trigger-label">
              {selected ? selected.label : placeholder}
            </span>
          )}
          {selected && !disabled && (
            <IconButton
              aria-label={clearLabel}
              onClick={(e) => {
                // Stop the click from bubbling to the trigger div
                // (which would toggle the popover back open).
                e.stopPropagation();
                onChange('');
              }}
              onMouseDown={(e) => {
                // Stop mousedown — the atom's Popover wires its
                // click-outside detection to mousedown.
                e.stopPropagation();
              }}
              onKeyDown={(e) => {
                // Don't let Enter/Space bubble into the trigger's
                // own keydown handler (which toggles the popover).
                if (e.key === 'Enter' || e.key === ' ') {
                  e.stopPropagation();
                }
              }}
              className="uxm-search-dropdown__trigger-clear"
            >
              <Icon glyph="close" />
            </IconButton>
          )}
          <Icon
            glyph="chevron-down"
            size={14}
            className="uxm-search-dropdown__trigger-chevron"
            style={{ transform: open ? 'rotate(180deg)' : 'none' }}
          />
        </div>
      )}
      renderItem={(opt) => (
        <>
          {opt.icon && (
            <span className="uxm-search-dropdown__option-icon" aria-hidden="true">
              {opt.icon}
            </span>
          )}
          {opt.description ? (
            <span className="uxm-search-dropdown__option-text">
              <LineClamp lines={labelLines} className="uxm-search-dropdown__option-label">{opt.label}</LineClamp>
              <LineClamp lines={descriptionLines} className="uxm-search-dropdown__description">{opt.description}</LineClamp>
            </span>
          ) : (
            <LineClamp lines={labelLines} className="uxm-search-dropdown__option-label">{opt.label}</LineClamp>
          )}
          {opt.meta && (
            <span className="uxm-search-dropdown__option-meta">{opt.meta}</span>
          )}
        </>
      )}
    />
    {error && (
      <FieldError id={errorId} className="uxm-search-dropdown__error-message">
        {error}
      </FieldError>
    )}
    </>
  );
}
SearchDropdown.hasError = true;
