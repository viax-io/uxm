import { fieldKnobs } from '../knobs';

import type { ComponentDef } from '../../types';

export const inputTextDef: ComponentDef = {
  id: 'input-text',
  name: 'Text Input',
  category: 'Inputs',
  description: 'Standard text input field with label. State knobs cover default / hover / focus / disabled / error — error replaces the previous standalone `Input with Error` atom (one tone surface, one shape surface).',
  styleProperties: [
    // Default
    ...fieldKnobs({ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }),
    // Falls back to Border; projected only once set apart from it (see the preview).
    { key: 'borderBottomColor', label: 'Bottom Border Color', control: 'color', defaultValue: 'var(--color-border)', section: 'fieldColors', showWhen: { state: 'default' } },
    ...fieldKnobs({
      color: 'var(--color-text)',
      placeholderColor: 'var(--color-text-muted)',
      // Hover
      hoverBg: 'var(--color-card)',
      hoverBorder: 'var(--color-accent)',
      // Focus
      focusBorder: 'var(--color-accent)',
      focusRing: 'var(--color-accent)',
      focusRingWidth: 2,
      focusRingOffset: 2,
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
    // Every side; the bottom edge has its own width, which wins over it. A
    // Carbon / Material field is Border Width 0 with a 1px bottom.
    { key: 'borderWidth', label: 'Border Width', control: 'number', defaultValue: 1, min: 0, max: 4, step: 1, unit: 'px' },
    // 0 = same as Border Width (Studio never saves a default, so a 1px default
    // could not be saved under a 0 border, the headline case). Not projected
    // or saved at 0; a bottom-less field is set in CSS.
    { key: 'borderBottomWidth', label: 'Bottom Border Width', control: 'number', defaultValue: 0, min: 0, max: 4, step: 1, unit: 'px' },
    ...fieldKnobs({ paddingX: 12, paddingY: 10, fontSize: 14 }),
    // Label theming AND label position live on FormField. This atom
    // is just the input element — no label rendered, no labelPosition
    // variant. Wrap with `<FormField>` when you want a label.
    // Previously had `labelColor` knob + shared `labelPositionVariant`
    // here; both only affected the workbench preview's hand-rolled
    // label and have been removed as part of the consolidation pass.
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
    { name: 'onChange', description: 'Fires after the user commits a change (blur or Enter).', payload: '{ value: string }' },
    { name: 'onInput', description: 'Fires on every keystroke. High-frequency — use for live validation, not for save.', payload: '{ value: string }' },
    { name: 'onFocus', description: 'Fires when the field receives focus (click or Tab).', payload: 'FocusEvent' },
    { name: 'onBlur', description: 'Fires when the field loses focus.', payload: 'FocusEvent' },
  ],
  api: {
    importPath: '@viax.io/uxm/ui',
    importNames: 'TextInput',
    props: [
      { name: 'value', type: 'string', description: 'Current value (controlled).' },
      { name: 'onChange', type: '(e: ChangeEvent<HTMLInputElement>) => void', description: 'Change handler. Read `e.target.value`.' },
      { name: 'placeholder', type: 'string', description: 'Placeholder shown when empty.' },
      { name: 'type', type: '"text" | "email" | "tel" | "url" | "password" | "search"', defaultValue: '"text"', description: 'Native input type — affects keyboard and validation hints on mobile.' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: 'Disables the input.' },
      { name: 'clearable', type: 'boolean', defaultValue: 'true', description: 'Show a clear (✕) button at the trailing edge when the field has content. On by default; the ✕ self-clears and fires `onChange` with "", so no wiring is needed for controlled fields. Pass `false` to opt out.' },
      { name: 'onClear', type: '() => void', description: 'Optional override for the clear action. By default the field clears itself (and notifies via `onChange`); pass `onClear` only for custom reset logic beyond emptying the value.' },
      { name: '...rest', type: 'InputHTMLAttributes<HTMLInputElement>', description: 'All other native input attributes (aria-label, name, autoComplete, etc.) pass through.' },
    ],
  },
};
