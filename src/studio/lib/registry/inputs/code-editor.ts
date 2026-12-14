import { fieldKnobs } from '../knobs';

import type { ComponentDef } from '../../types';

export const codeEditorDef: ComponentDef = {
  id: 'code-editor',
  name: 'Code Editor',
  category: 'Inputs',
  description: 'Monospace code surface for developer tooling. Knobs also theme the read-only CodeBlock — the two are one surface on purpose.',
  styleProperties: [
    // Default
    ...fieldKnobs({
      backgroundColor: 'var(--color-surface-alt)',
      borderColor: 'var(--color-border)',
      color: 'var(--color-text)',
      placeholderColor: 'var(--color-text-muted)',
      // Hover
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
      errorBorder: 'var(--color-danger-text)',
      errorColor: 'var(--color-danger-text)',
      errorMessageSize: 12,
    }),
    // Gutter — the line-number ruler. Its color/gap are the only chrome the
    // gutter owns; its font and vertical padding are shared with the code so
    // the two stay aligned, and are therefore NOT separately tunable.
    { key: 'gutterColor', label: 'Number Color', control: 'color', defaultValue: 'var(--color-text-muted)', section: 'gutter' },
    { key: 'gutterBg', label: 'Gutter Background', control: 'color', defaultValue: 'transparent', section: 'gutter' },
    { key: 'gutterBorder', label: 'Gutter Divider', control: 'color', defaultValue: 'var(--color-border)', section: 'gutter' },
    { key: 'gutterGap', label: 'Gutter Gap', control: 'number', defaultValue: 12, min: 4, max: 24, step: 2, unit: 'px', section: 'gutter' },
    // Shared
    { key: 'borderRadius', label: 'Border Radius', control: 'slider', defaultValue: 8, min: 0, max: 16, step: 1, unit: 'px' },
    ...fieldKnobs({ paddingX: 14, paddingY: 12 }),
    { key: 'fontSize', label: 'Font Size', control: 'number', defaultValue: 12.5, min: 10, max: 18, step: 0.5, unit: 'px' },
    // Unitless on purpose — a line-height with a unit breaks the gutter's
    // alignment as soon as the font size changes.
    { key: 'lineHeight', label: 'Line Height', control: 'slider', defaultValue: 1.6, min: 1.2, max: 2.2, step: 0.1 },
    { key: 'minHeight', label: 'Min Height', control: 'number', defaultValue: 140, min: 80, max: 480, step: 20, unit: 'px' },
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
    { name: 'onChange', description: 'Fires on every edit, including Tab-indent and auto-indent.', payload: '{ value: string }' },
    { name: 'onKeyDown', description: 'Runs BEFORE the atom\'s own key handling — call preventDefault to claim a key (e.g. ⌘Enter to run).', payload: 'KeyboardEvent' },
    { name: 'onFocus', description: 'Fires when the editor receives focus.', payload: 'FocusEvent' },
    { name: 'onBlur', description: 'Fires when the editor loses focus.', payload: 'FocusEvent' },
  ],
};
