import { fieldKnobs } from '../knobs';

import type { ComponentDef } from '../../types';

export const numberInputDef: ComponentDef = {
  id: 'number-input',
  name: 'Number Input',
  category: 'Inputs',
  description: 'Plain typing-only numeric field — no increment/decrement buttons (use `Number Stepper` for that). Masks non-digits in real time; optional sign and decimal support; min/max clamping on blur. For monetary values use `Currency Input`. State knobs cover default / hover / focus / disabled / error on the input itself (the root IS the visible surface, same shape as `Text Input`).',
  styleProperties: [
    // Default
    ...fieldKnobs({
      backgroundColor: 'var(--color-card)',
      borderColor: 'var(--color-border)',
      color: 'var(--color-text)',
      placeholderColor: 'var(--color-text-muted)',
      // Hover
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
    }),
    { key: 'errorColor', label: 'Label + Message', control: 'color', defaultValue: 'var(--color-danger-text)', section: 'errorState', showWhen: { state: 'error' } },
    ...fieldKnobs({ errorMessageSize: 12 }),
    // Shared
    { key: 'borderRadius', label: 'Border Radius', control: 'slider', defaultValue: 8, min: 0, max: 16, step: 1, unit: 'px' },
    ...fieldKnobs({ paddingX: 12, paddingY: 10, fontSize: 14 }),
    // Number-specific: digits read more naturally right-aligned in
    // tables and forms with mixed-width numbers, but the default
    // mirrors text-input's left alignment so it drops in next to
    // other fields without surprise.
    { key: 'textAlign', label: 'Text Align', control: 'select', options: ['left', 'right'], defaultValue: 'left' },
  ],
  layoutVariants: [
    // No label-position variant — NumberInput is intentionally bare
    // (just the field). Labels, hints, and error messages are the
    // FormField atom's concern; consumers compose them together
    // when they need a labeled control.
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
    { name: 'onChange', description: 'Fires on every keystroke. Payload is the masked, digit-only string.', payload: '{ value: string }' },
    { name: 'onBlur', description: 'Fires when the field loses focus. Triggers min/max clamping if bounds are set.', payload: 'FocusEvent' },
    { name: 'onFocus', description: 'Fires when the field receives focus.', payload: 'FocusEvent' },
  ],
  api: {
    importPath: '@viax.io/uxm/ui',
    importNames: 'NumberInput',
    props: [
      { name: 'value', type: 'string', description: 'Current value as a digit string (controlled).' },
      { name: 'onChange', type: '(value: string) => void', description: 'Called with the masked, digit-only string on every keystroke.' },
      { name: 'defaultValue', type: 'string', description: 'Initial value for uncontrolled usage.' },
      { name: 'min', type: 'number', description: 'Lower bound. Clamping fires on blur, not per-keystroke.' },
      { name: 'max', type: 'number', description: 'Upper bound. Same blur-clamp behavior.' },
      { name: 'allowNegative', type: 'boolean', defaultValue: 'false', description: 'Allow a leading `-` sign.' },
      { name: 'allowDecimal', type: 'boolean', defaultValue: 'false', description: 'Allow a single `.` decimal separator.' },
      { name: 'decimals', type: 'number', defaultValue: '2', description: 'Max decimal places when `allowDecimal` is true. Excess digits are dropped during masking.' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: 'Disables the input.' },
      { name: '...rest', type: 'InputHTMLAttributes<HTMLInputElement>', description: 'All other native input attributes (placeholder, name, aria-label, etc.) pass through.' },
    ],
  },
};
