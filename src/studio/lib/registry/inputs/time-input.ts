import { fieldKnobs } from '../knobs';

import type { ComponentDef } from '../../types';

export const timeInputDef: ComponentDef = {
  id: 'time-input',
  name: 'Time Input',
  category: 'Inputs',
  description: 'Time entry field with a trailing clock icon and an HH:MM mask. The `12h` format adds an AM/PM selector at the trailing edge. State knobs cover default / hover / focus / disabled / error.',
  styleProperties: [
    // Default
    ...fieldKnobs({
      backgroundColor: 'var(--color-card)',
      borderColor: 'var(--color-border)',
      color: 'var(--color-text)',
      placeholderColor: 'var(--color-text-muted)',
    }),
    { key: 'iconColor', label: 'Icon', control: 'color', defaultValue: 'var(--color-text-muted)', section: 'fieldColors', showWhen: { state: 'default' } },
    // Hover
    ...fieldKnobs({
      hoverBg: 'var(--color-card)',
      hoverBorder: 'var(--color-accent)',
      // Focus
      focusBorder: 'var(--color-accent)',
      focusRing: 'var(--color-accent)',
      // Disabled
      disabledBg: 'var(--color-surface-alt)',
      disabledBorder: 'var(--color-border)',
      disabledColor: 'var(--color-text-muted)',
      disabledOpacity: 0.6,
      // Error
      errorBg: 'var(--color-card)',
      errorBorder: 'var(--color-danger-text)',
      errorColor: 'var(--color-danger-text)',
      errorMessageSize: 12,
    }),
    // Shared
    { key: 'borderRadius', label: 'Border Radius', control: 'slider', defaultValue: 8, min: 0, max: 99, step: 1, unit: 'px' },
    ...fieldKnobs({ paddingX: 12, paddingY: 10, fontSize: 14 }),
    { key: 'iconSize', label: 'Icon Size', control: 'number', defaultValue: 16, min: 12, max: 24, step: 1, unit: 'px' },
    { key: 'iconOffset', label: 'Icon Offset', control: 'number', defaultValue: 12, min: 4, max: 24, step: 1, unit: 'px' },
    { key: 'iconHoverColor', label: 'Icon Hover', control: 'color', defaultValue: 'var(--color-text)' },
    // 12h-mode-only — the AM/PM suffix is a quiet inline label (no chip
    // background), so only the text color is themable. Gated by `showWhen`
    // so the knob only surfaces in 12h mode, matching DateInput's
    // range-mode-only knobs precedent.
    { key: 'meridiemColor', label: 'AM/PM Text', control: 'color', defaultValue: 'var(--color-text-muted)', section: 'meridiem', showWhen: { format: '12h' } },
    // Popover knobs — the column-scroll picker that opens when the
    // clock icon is clicked. Grouped into their own section so the
    // panel reads as "the floating surface" distinct from the field.
    { key: 'popoverBg', label: 'Background', control: 'color', defaultValue: 'var(--color-card)', section: 'popover' },
    { key: 'popoverBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-border)', section: 'popover' },
    { key: 'popoverRadius', label: 'Border Radius', control: 'slider', defaultValue: 8, min: 0, max: 24, step: 1, unit: 'px', section: 'popover' },
    { key: 'popoverHeadBg', label: 'Column Heading', control: 'color', defaultValue: 'var(--color-surface-alt)', section: 'popover' },
    // Row hover + selected defaults align with the Listbox option
    // tokens (`--uxm-listbox-option-{active,selected}-{bg,color}`) so a
    // selected time visually matches a selected listbox option out of
    // the box. TimeInput keeps its own knobs (the columns aren't a
    // Listbox), but the defaults stay in lockstep — designers can tune
    // them independently if they want a different time-picker palette.
    { key: 'popoverRowHoverBg', label: 'Row Hover', control: 'color', defaultValue: 'var(--color-surface-alt)', section: 'popover' },
    { key: 'popoverRowSelectedBg', label: 'Selected Row', control: 'color', defaultValue: 'var(--color-accent-subtle)', section: 'popover' },
    { key: 'popoverRowSelectedColor', label: 'Selected Text', control: 'color', defaultValue: 'var(--color-accent-bold)', section: 'popover' },
  ],
  layoutVariants: [
    {
      key: 'format',
      label: 'Format',
      options: [
        { value: '24h', label: '24-hour (HH:MM)' },
        { value: '12h', label: '12-hour (HH:MM AM/PM)' },
      ],
      defaultValue: '24h',
    },
    {
      key: 'state',
      label: 'State',
      options: [
        { value: 'default', label: 'Default' },
        { value: 'hover', label: 'Hover' },
        { value: 'focus', label: 'Focus' },
        { value: 'disabled', label: 'Disabled' },
        { value: 'error', label: 'Error' },
      ],
      defaultValue: 'default',
    },
  ],
  events: [
    { name: 'onChange', description: 'Fires on every keystroke, meridiem flip, or popover column pick. Payload is the masked, joined value (`HH:MM` for 24h, `HH:MM AM/PM` for 12h).', payload: '{ value: string }' },
    { name: 'onOpen', description: 'Fires when the time-picker popover opens.', payload: 'void' },
    { name: 'onClose', description: 'Fires when the time-picker popover closes (selection or outside click).', payload: 'void' },
    { name: 'onFocus', description: 'Fires when the field receives focus.', payload: 'FocusEvent' },
    { name: 'onBlur', description: 'Fires when the field loses focus.', payload: 'FocusEvent' },
  ],
  api: {
    importPath: '@viax.io/uxm/ui',
    importNames: 'TimeInput',
    props: [
      { name: 'value', type: 'string', description: 'Current value (controlled). 24h: `"HH:MM"`. 12h: `"HH:MM AM"` or `"HH:MM PM"`.' },
      { name: 'onChange', type: '(value: string) => void', description: 'Called with the masked, joined value after each edit.' },
      { name: 'format', type: '"24h" | "12h"', defaultValue: '"24h"', description: 'Clock convention. `12h` adds an AM/PM selector and a third popover column.' },
      { name: 'clock', type: 'boolean', defaultValue: 'true', description: 'Render the trailing clock icon. Pass `false` for an icon-less field.' },
      { name: 'picker', type: 'boolean', defaultValue: 'true', description: 'Mount the click-list popover (hour / minute / AM-PM). Pass `false` for a typing-only field — the clock icon stays decorative.' },
      { name: 'minuteStep', type: 'number', defaultValue: '1', description: "Increment shown in the minute column of the popover. Off-step values typed into the field are still included (sorted), so a typed `09:03` under `minuteStep={5}` doesn't vanish." },
      { name: 'clearable', type: 'boolean', defaultValue: 'true', description: 'Show a trailing clear (✕) button when the field has a value. The ✕ sits inboard of the clock icon (and the AM/PM badge in 12h) and resets the value.' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: 'Disables the input, the AM/PM selector, and the picker trigger.' },
      { name: '...rest', type: 'InputHTMLAttributes<HTMLInputElement>', description: 'All other native input attributes (placeholder, name, aria-label, etc.) pass through.' },
    ],
  },
};
