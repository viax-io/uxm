import { fieldKnobs } from '../knobs';

import type { ComponentDef } from '../../types';

export const selectDropdownDef: ComponentDef = {
  id: 'select-dropdown',
  name: 'Select Dropdown',
  category: 'Inputs',
  description: 'Dropdown selection field — internally a Listbox-backed picker. This entry themes the trigger (default / hover / focus / disabled / error); the trigger is identical whether or not the panel searches, so searchability isn\'t a knob here — it\'s the `searchable` prop (default auto: the panel grows a search box once the option list is long enough), and the search box itself is previewed + themed in the Listbox entry. Clearability isn\'t a knob either: a clear (✕) button appears automatically once a value is picked IF the select has a placeholder option (`<option value="" disabled>`), which marks "empty" as a valid state. Mandatory selects (no placeholder — a value is always chosen) never show it. For a search-first combobox with its own trigger chrome (icon glyphs, dial codes), use the SearchDropdown atom instead.',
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
    // Label theming + position live on FormField. See input-text for
    // the same consolidation rationale.
    // The search input's placeholder is NOT a workbench knob: its TEXT
    // is per-instance content the consumer passes at the call site (the
    // searchable Select renders the shared Listbox panel), and its only
    // themeable aspect — the placeholder COLOR — lives once on the
    // `listbox` entry (`searchPlaceholderColor`). A text knob here would
    // also serialize to a dead `--uxm-…-search-placeholder` CSS var that
    // paints nothing. The TRIGGER's placeholder colour is this entry's
    // own `placeholderColor` above.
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
    // Behavioral variants — they change WHAT gets shown, not how the
    // trigger looks. Style knobs (colors, padding, font) apply across
    // all of these. (Searchability is deliberately NOT here: the trigger
    // is identical with/without search, and the search box is previewed
    // in the Listbox entry — see this component's description.)
    {
      key: 'multiSelect',
      label: 'Mode',
      options: [
        { value: 'single', label: 'Single' },
        { value: 'multi', label: 'Multi' },
      ],
      defaultValue: 'single',
    },
  ],
  events: [
    { name: 'onChange', description: 'Fires when the user picks a different option.', payload: '{ value: string }' },
    { name: 'onFocus', description: 'Fires when the select receives focus.', payload: 'FocusEvent' },
    { name: 'onBlur', description: 'Fires when the select loses focus.', payload: 'FocusEvent' },
  ],
};
