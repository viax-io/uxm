import { fieldKnobs } from '../knobs';

import type { ComponentDef } from '../../types';

export const dateInputDef: ComponentDef = {
  id: 'date-input',
  name: 'Date Input',
  category: 'Inputs',
  description: "Date entry field with a trailing calendar icon and format-mask placeholder. State knobs cover default / hover / focus / disabled / error; the trailing calendar icon has its own hover knob since it's an interactive button.",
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
  ],
  layoutVariants: [
    {
      key: 'mode',
      label: 'Mode',
      options: [
        { value: 'single', label: 'Single Date' },
        { value: 'range', label: 'Range' },
      ],
      defaultValue: 'single',
    },
    {
      key: 'format',
      label: 'Format',
      options: [
        { value: 'mdy', label: 'MM/DD/YYYY' },
        { value: 'dmy', label: 'DD/MM/YYYY' },
        { value: 'ymd', label: 'YYYY-MM-DD' },
      ],
      defaultValue: 'mdy',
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
    { name: 'onChange', description: 'Fires when the picker selects a date or the user commits a manual edit.', payload: '{ value: Date | null }' },
    { name: 'onOpen', description: 'Fires when the calendar popover opens.', payload: 'void' },
    { name: 'onClose', description: 'Fires when the calendar popover closes (selection or outside click).', payload: 'void' },
    { name: 'onFocus', description: 'Fires when the field receives focus.', payload: 'FocusEvent' },
    { name: 'onBlur', description: 'Fires when the field loses focus.', payload: 'FocusEvent' },
  ],
};
