import { fieldKnobs } from '../knobs';

import type { ComponentDef } from '../../types';

export const textareaDef: ComponentDef = {
  id: 'textarea',
  name: 'Textarea',
  category: 'Inputs',
  description: 'Multi-line text area. State knobs cover default / hover / focus / disabled / error.',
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
    { key: 'minHeight', label: 'Min Height', control: 'number', defaultValue: 100, min: 60, max: 300, step: 10, unit: 'px' },
    // Label theming + position live on FormField. See input-text for
    // the same consolidation rationale.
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
    { name: 'onInput', description: 'Fires on every keystroke.', payload: '{ value: string }' },
    { name: 'onFocus', description: 'Fires when the textarea receives focus.', payload: 'FocusEvent' },
    { name: 'onBlur', description: 'Fires when the textarea loses focus.', payload: 'FocusEvent' },
  ],
};
