import { fieldKnobs } from '../knobs';

import type { ComponentDef } from '../../types';

export const numberStepperDef: ComponentDef = {
  id: 'number-stepper',
  name: 'Number Stepper',
  category: 'Inputs',
  description: 'Numeric input with explicit ± step buttons and an optional unit suffix. Suppresses the native browser spinner — the explicit buttons own the increment/decrement affordance and theming surface. State knobs cover default / hover / focus / disabled on the input sub-element (mirrors the input-text family pattern). Sister atoms: `Number Input` (plain typing-only, no buttons) and `Currency Input` (typing + locale formatting + currency picker).',
  styleProperties: [
    // ── Per-state input colors. Same shape as input-text: each state
    // owns its bg / border / text colors, plus standalone focus-ring
    // and disabled-opacity. Steppers and unit suffix stay shared
    // across states (separate sub-elements).
    // Default
    ...fieldKnobs({
      backgroundColor: 'var(--color-surface)',
      borderColor: 'var(--color-border)',
      color: 'var(--color-text-strong)',
      placeholderColor: 'var(--color-text-muted)',
      // Hover
      hoverBg: 'var(--color-surface)',
      hoverBorder: 'var(--color-accent)',
      // Focus
      focusBorder: 'var(--color-accent)',
      focusRing: 'var(--color-accent)',
      // Disabled
      disabledBg: 'var(--color-surface-alt)',
      disabledBorder: 'var(--color-border)',
      disabledColor: 'var(--color-text-muted)',
      disabledOpacity: 0.6,
      // Error — out-of-range typed values, server-side rejection, or
      // custom business-rule failures (step buttons can't be the
      // sole error trigger because they enforce min/max themselves;
      // error mode is for the typing path + external validation).
      errorBg: 'var(--color-card)',
      errorBorder: 'var(--color-danger-text)',
      errorColor: 'var(--color-danger-text)',
      errorMessageSize: 12,
    }),
    // ── Shared input geometry (applies to every state)
    { key: 'inputWidth', label: 'Input Width', control: 'number', defaultValue: 64, min: 32, max: 160, step: 4, unit: 'px' },
    { key: 'borderRadius', label: 'Border Radius', control: 'slider', defaultValue: 6, min: 0, max: 12, step: 1, unit: 'px' },
    { key: 'paddingX', label: 'Padding X', control: 'number', defaultValue: 8, min: 2, max: 16, step: 1, unit: 'px' },
    { key: 'paddingY', label: 'Padding Y', control: 'number', defaultValue: 4, min: 2, max: 12, step: 1, unit: 'px' },
    { key: 'fontSize', label: 'Font Size', control: 'number', defaultValue: 12, min: 10, max: 18, step: 1, unit: 'px' },
    { key: 'gap', label: 'Gap', control: 'number', defaultValue: 4, min: 0, max: 12, step: 1, unit: 'px' },
    // ± step buttons compose the `IconButton` atom — their size /
    // radius / hover state / focus ring come from IconButton's own
    // registry knobs, not from NumberStepper. Tune IconButton once
    // in the workbench and every consumer (including this stepper,
    // toolbar icon buttons, etc.) inherits the look automatically.
    // ── Unit suffix (shared)
    { key: 'unitColor', label: 'Unit Color', control: 'color', defaultValue: 'var(--color-text-subtle)', section: 'unit' },
    { key: 'unitSize', label: 'Unit Size', control: 'number', defaultValue: 11, min: 9, max: 14, step: 1, unit: 'px', section: 'unit' },
  ],
  layoutVariants: [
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
    { name: 'onChange', description: 'Fires when the value changes — typing, stepper click, or paste.', payload: '{ value: number }' },
    { name: 'onIncrement', description: 'Fires when the user clicks the up stepper.', payload: 'void' },
    { name: 'onDecrement', description: 'Fires when the user clicks the down stepper.', payload: 'void' },
    { name: 'onFocus', description: 'Fires when the input receives focus.', payload: 'FocusEvent' },
    { name: 'onBlur', description: 'Fires when the input loses focus.', payload: 'FocusEvent' },
  ],
};
