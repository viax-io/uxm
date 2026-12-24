import type { ComponentDef } from '../types';

export const displayDefs: ComponentDef[] = [
  // ── Display ──
  {
    id: 'chip',
    name: 'Chip',
    category: 'Display',
    description: 'Interactive label — assist, filter, input, or suggestion mode via props. Material Design pattern.',
    styleProperties: [
      // Assist
      { key: 'assistDefaultBg', label: 'Background', control: 'color', defaultValue: 'var(--color-card)', section: 'colors', showWhen: { mode: 'assist', state: 'default' } },
      { key: 'assistDefaultBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-border)', section: 'colors', showWhen: { mode: 'assist', state: 'default' } },
      { key: 'assistDefaultText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text)', section: 'colors', showWhen: { mode: 'assist', state: 'default' } },
      { key: 'assistHoverBg', label: 'Background', control: 'color', defaultValue: 'var(--color-surface-alt)', section: 'colors', showWhen: { mode: 'assist', state: 'hover' } },
      { key: 'assistHoverBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-border)', section: 'colors', showWhen: { mode: 'assist', state: 'hover' } },
      { key: 'assistHoverText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text)', section: 'colors', showWhen: { mode: 'assist', state: 'hover' } },
      { key: 'assistSelectedBg', label: 'Background', control: 'color', defaultValue: 'var(--color-accent-bold)', section: 'colors', showWhen: { mode: 'assist', state: 'selected' } },
      { key: 'assistSelectedBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-accent-bold)', section: 'colors', showWhen: { mode: 'assist', state: 'selected' } },
      { key: 'assistSelectedText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text-inverse)', section: 'colors', showWhen: { mode: 'assist', state: 'selected' } },
      { key: 'assistDisabledBg', label: 'Background', control: 'color', defaultValue: 'var(--color-surface-alt)', section: 'colors', showWhen: { mode: 'assist', state: 'disabled' } },
      { key: 'assistDisabledBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-border)', section: 'colors', showWhen: { mode: 'assist', state: 'disabled' } },
      { key: 'assistDisabledText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text-subtle)', section: 'colors', showWhen: { mode: 'assist', state: 'disabled' } },
      // Filter
      { key: 'filterDefaultBg', label: 'Background', control: 'color', defaultValue: 'var(--color-card)', section: 'colors', showWhen: { mode: 'filter', state: 'default' } },
      { key: 'filterDefaultBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-border)', section: 'colors', showWhen: { mode: 'filter', state: 'default' } },
      { key: 'filterDefaultText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text)', section: 'colors', showWhen: { mode: 'filter', state: 'default' } },
      { key: 'filterHoverBg', label: 'Background', control: 'color', defaultValue: 'var(--color-surface-alt)', section: 'colors', showWhen: { mode: 'filter', state: 'hover' } },
      { key: 'filterHoverBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-border)', section: 'colors', showWhen: { mode: 'filter', state: 'hover' } },
      { key: 'filterHoverText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text)', section: 'colors', showWhen: { mode: 'filter', state: 'hover' } },
      { key: 'filterSelectedBg', label: 'Background', control: 'color', defaultValue: 'var(--color-accent-bold)', section: 'colors', showWhen: { mode: 'filter', state: 'selected' } },
      { key: 'filterSelectedBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-accent-bold)', section: 'colors', showWhen: { mode: 'filter', state: 'selected' } },
      { key: 'filterSelectedText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text-inverse)', section: 'colors', showWhen: { mode: 'filter', state: 'selected' } },
      { key: 'filterDisabledBg', label: 'Background', control: 'color', defaultValue: 'var(--color-surface-alt)', section: 'colors', showWhen: { mode: 'filter', state: 'disabled' } },
      { key: 'filterDisabledBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-border)', section: 'colors', showWhen: { mode: 'filter', state: 'disabled' } },
      { key: 'filterDisabledText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text-subtle)', section: 'colors', showWhen: { mode: 'filter', state: 'disabled' } },
      // Input
      { key: 'inputDefaultBg', label: 'Background', control: 'color', defaultValue: 'var(--color-accent-subtle)', section: 'colors', showWhen: { mode: 'input', state: 'default' } },
      { key: 'inputDefaultBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-accent-subtle)', section: 'colors', showWhen: { mode: 'input', state: 'default' } },
      { key: 'inputDefaultText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-accent-bold)', section: 'colors', showWhen: { mode: 'input', state: 'default' } },
      { key: 'inputHoverBg', label: 'Background', control: 'color', defaultValue: 'var(--color-surface-alt)', section: 'colors', showWhen: { mode: 'input', state: 'hover' } },
      { key: 'inputHoverBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-border)', section: 'colors', showWhen: { mode: 'input', state: 'hover' } },
      { key: 'inputHoverText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text)', section: 'colors', showWhen: { mode: 'input', state: 'hover' } },
      { key: 'inputSelectedBg', label: 'Background', control: 'color', defaultValue: 'var(--color-accent-bold)', section: 'colors', showWhen: { mode: 'input', state: 'selected' } },
      { key: 'inputSelectedBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-accent-bold)', section: 'colors', showWhen: { mode: 'input', state: 'selected' } },
      { key: 'inputSelectedText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text-inverse)', section: 'colors', showWhen: { mode: 'input', state: 'selected' } },
      { key: 'inputDisabledBg', label: 'Background', control: 'color', defaultValue: 'var(--color-surface-alt)', section: 'colors', showWhen: { mode: 'input', state: 'disabled' } },
      { key: 'inputDisabledBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-border)', section: 'colors', showWhen: { mode: 'input', state: 'disabled' } },
      { key: 'inputDisabledText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text-subtle)', section: 'colors', showWhen: { mode: 'input', state: 'disabled' } },
      // Suggestion
      { key: 'suggestionDefaultBg', label: 'Background', control: 'color', defaultValue: 'var(--color-surface)', section: 'colors', showWhen: { mode: 'suggestion', state: 'default' } },
      { key: 'suggestionDefaultBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-surface)', section: 'colors', showWhen: { mode: 'suggestion', state: 'default' } },
      { key: 'suggestionDefaultText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text-strong)', section: 'colors', showWhen: { mode: 'suggestion', state: 'default' } },
      { key: 'suggestionHoverBg', label: 'Background', control: 'color', defaultValue: 'var(--color-surface-alt)', section: 'colors', showWhen: { mode: 'suggestion', state: 'hover' } },
      { key: 'suggestionHoverBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-surface-alt)', section: 'colors', showWhen: { mode: 'suggestion', state: 'hover' } },
      { key: 'suggestionHoverText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text-strong)', section: 'colors', showWhen: { mode: 'suggestion', state: 'hover' } },
      { key: 'suggestionSelectedBg', label: 'Background', control: 'color', defaultValue: 'var(--color-accent-subtle)', section: 'colors', showWhen: { mode: 'suggestion', state: 'selected' } },
      { key: 'suggestionSelectedBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-accent-subtle)', section: 'colors', showWhen: { mode: 'suggestion', state: 'selected' } },
      { key: 'suggestionSelectedText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-accent-bold)', section: 'colors', showWhen: { mode: 'suggestion', state: 'selected' } },
      { key: 'suggestionDisabledBg', label: 'Background', control: 'color', defaultValue: 'var(--color-surface)', section: 'colors', showWhen: { mode: 'suggestion', state: 'disabled' } },
      { key: 'suggestionDisabledBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-surface)', section: 'colors', showWhen: { mode: 'suggestion', state: 'disabled' } },
      { key: 'suggestionDisabledText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text-subtle)', section: 'colors', showWhen: { mode: 'suggestion', state: 'disabled' } },
      // Per-mode layout
      { key: 'assistPaddingX', label: 'Padding X', control: 'number', defaultValue: 12, min: 4, max: 24, step: 1, unit: 'px', showWhen: { mode: 'assist' } },
      { key: 'assistPaddingY', label: 'Padding Y', control: 'number', defaultValue: 4, min: 0, max: 12, step: 1, unit: 'px', showWhen: { mode: 'assist' } },
      { key: 'assistBorderRadius', label: 'Border Radius', control: 'number', defaultValue: 999, min: 0, max: 999, step: 1, unit: 'px', showWhen: { mode: 'assist' } },
      { key: 'assistFontSize', label: 'Font Size', control: 'number', defaultValue: 13, min: 10, max: 16, step: 1, unit: 'px', showWhen: { mode: 'assist' } },
      { key: 'assistFontWeight', label: 'Font Weight', control: 'select', defaultValue: '500', followsBrand: true, options: ['400', '500', '600'], showWhen: { mode: 'assist' } },
      { key: 'assistGap', label: 'Gap', control: 'number', defaultValue: 8, min: 2, max: 16, step: 1, unit: 'px', showWhen: { mode: 'assist' } },
      { key: 'assistIconSize', label: 'Icon Size', control: 'number', defaultValue: 16, min: 10, max: 24, step: 1, unit: 'px', showWhen: { mode: 'assist' } },
      { key: 'filterPaddingX', label: 'Padding X', control: 'number', defaultValue: 12, min: 4, max: 24, step: 1, unit: 'px', showWhen: { mode: 'filter' } },
      { key: 'filterPaddingY', label: 'Padding Y', control: 'number', defaultValue: 4, min: 0, max: 12, step: 1, unit: 'px', showWhen: { mode: 'filter' } },
      { key: 'filterBorderRadius', label: 'Border Radius', control: 'number', defaultValue: 999, min: 0, max: 999, step: 1, unit: 'px', showWhen: { mode: 'filter' } },
      { key: 'filterFontSize', label: 'Font Size', control: 'number', defaultValue: 13, min: 10, max: 16, step: 1, unit: 'px', showWhen: { mode: 'filter' } },
      { key: 'filterFontWeight', label: 'Font Weight', control: 'select', defaultValue: '500', followsBrand: true, options: ['400', '500', '600'], showWhen: { mode: 'filter' } },
      { key: 'filterGap', label: 'Gap', control: 'number', defaultValue: 8, min: 2, max: 16, step: 1, unit: 'px', showWhen: { mode: 'filter' } },
      { key: 'filterIconSize', label: 'Icon Size', control: 'number', defaultValue: 16, min: 10, max: 24, step: 1, unit: 'px', showWhen: { mode: 'filter' } },
      { key: 'inputPaddingX', label: 'Padding X', control: 'number', defaultValue: 12, min: 4, max: 24, step: 1, unit: 'px', showWhen: { mode: 'input' } },
      { key: 'inputPaddingY', label: 'Padding Y', control: 'number', defaultValue: 4, min: 0, max: 12, step: 1, unit: 'px', showWhen: { mode: 'input' } },
      { key: 'inputBorderRadius', label: 'Border Radius', control: 'number', defaultValue: 999, min: 0, max: 999, step: 1, unit: 'px', showWhen: { mode: 'input' } },
      { key: 'inputFontSize', label: 'Font Size', control: 'number', defaultValue: 13, min: 10, max: 16, step: 1, unit: 'px', showWhen: { mode: 'input' } },
      { key: 'inputFontWeight', label: 'Font Weight', control: 'select', defaultValue: '500', followsBrand: true, options: ['400', '500', '600'], showWhen: { mode: 'input' } },
      { key: 'inputGap', label: 'Gap', control: 'number', defaultValue: 8, min: 2, max: 16, step: 1, unit: 'px', showWhen: { mode: 'input' } },
      { key: 'inputIconSize', label: 'Icon Size', control: 'number', defaultValue: 16, min: 10, max: 24, step: 1, unit: 'px', showWhen: { mode: 'input' } },
      { key: 'suggestionPaddingX', label: 'Padding X', control: 'number', defaultValue: 12, min: 4, max: 24, step: 1, unit: 'px', showWhen: { mode: 'suggestion' } },
      { key: 'suggestionPaddingY', label: 'Padding Y', control: 'number', defaultValue: 4, min: 0, max: 12, step: 1, unit: 'px', showWhen: { mode: 'suggestion' } },
      { key: 'suggestionBorderRadius', label: 'Border Radius', control: 'number', defaultValue: 999, min: 0, max: 999, step: 1, unit: 'px', showWhen: { mode: 'suggestion' } },
      { key: 'suggestionFontSize', label: 'Font Size', control: 'number', defaultValue: 13, min: 10, max: 16, step: 1, unit: 'px', showWhen: { mode: 'suggestion' } },
      { key: 'suggestionFontWeight', label: 'Font Weight', control: 'select', defaultValue: '500', followsBrand: true, options: ['400', '500', '600'], showWhen: { mode: 'suggestion' } },
      { key: 'suggestionGap', label: 'Gap', control: 'number', defaultValue: 8, min: 2, max: 16, step: 1, unit: 'px', showWhen: { mode: 'suggestion' } },
      { key: 'suggestionIconSize', label: 'Icon Size', control: 'number', defaultValue: 16, min: 10, max: 24, step: 1, unit: 'px', showWhen: { mode: 'suggestion' } },
      // Focus ring — one shared knob across every mode/state. The ring is
      // a universal a11y treatment applied to both the chip root and the
      // inner remove × button (input mode), so per-mode color knobs would
      // be busywork — one Ring Color drives them all. Gated on
      // `state: "focus"` so the knob appears alongside the other state-
      // specific colors when the user picks Focus in the state picker.
      { key: 'focusRing', label: 'Ring Color', control: 'color', defaultValue: 'var(--color-accent)', section: 'focusState', showWhen: { state: 'focus' } },
    ],
    layoutVariants: [
      {
        key: 'mode',
        label: 'Mode',
        options: [
          { value: 'assist', label: 'Assist' },
          { value: 'filter', label: 'Filter' },
          { value: 'input', label: 'Input' },
          { value: 'suggestion', label: 'Suggestion' },
        ],
        defaultValue: 'assist',
      },
      {
        key: 'state',
        label: 'State',
        options: [
          { value: 'default', label: 'Default' },
          { value: 'hover', label: 'Hover' },
          { value: 'focus', label: 'Focus' },
          { value: 'selected', label: 'Selected', showWhen: { mode: 'filter' } },
          { value: 'disabled', label: 'Disabled' },
        ],
        defaultValue: 'default',
      },
    ],
    events: [
      { name: 'onClick', description: 'Fires when the chip is activated. Filter mode also toggles selected state internally.', payload: 'MouseEvent' },
      // Demonstrates `showWhen` variant scoping — these only show in the
      // Events spec when the Mode variant is set to "input".
      { name: 'onRemove', description: 'Fires when the trailing × is clicked. Input mode only.', payload: 'void', showWhen: { mode: 'input' } },
    ],
    api: {
      importPath: '@viax.io/uxm/ui',
      importNames: 'Chip',
      props: [
        { name: 'children', type: 'ReactNode', description: 'Chip label.' },
        { name: 'mode', type: '"assist" | "filter" | "input" | "suggestion"', defaultValue: '"assist"', description: 'Material Design chip mode. Drives both visuals and behavior — filter mode toggles selected on click; input mode shows a trailing × that fires onRemove.' },
        { name: 'selected', type: 'boolean', description: 'Visual selected state. Only meaningful in filter / suggestion modes (assist and input handle this internally).' },
        { name: 'onClick', type: '(e: MouseEvent) => void', description: 'Click handler.' },
        { name: 'onRemove', type: '() => void', description: 'Remove handler. Only rendered/fired in input mode.' },
        { name: 'leadingIcon', type: 'ReactNode', description: 'Icon slot before the label (e.g. `<Icon glyph="check" />`).' },
      ],
    },
  },
  {
    id: 'tag',
    name: 'Tag',
    category: 'Display',
    description: 'Read-only status label. 6 types (accent / success / warning / danger / info / neutral), 5 categorical colours that paint over the type (purple / magenta / teal / cyan / orange) × 2 sizes (small / medium). Padding, font size, gap, and icon size are tunable per size; border radius and font weight are shared. Use small for dense contexts like data-table rows.',
    styleProperties: [
      { key: 'accentBg', label: 'Background', control: 'color', defaultValue: 'var(--color-accent-subtle)', section: 'colors', showWhen: { type: 'accent', color: 'none' } },
      { key: 'accentBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-accent-subtle)', section: 'colors', showWhen: { type: 'accent', color: 'none' } },
      { key: 'accentText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-accent-bold)', section: 'colors', showWhen: { type: 'accent', color: 'none' } },
      { key: 'successBg', label: 'Background', control: 'color', defaultValue: 'var(--color-success-bg)', section: 'colors', showWhen: { type: 'success', color: 'none' } },
      { key: 'successBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-success-border)', section: 'colors', showWhen: { type: 'success', color: 'none' } },
      { key: 'successText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-success-text)', section: 'colors', showWhen: { type: 'success', color: 'none' } },
      { key: 'warningBg', label: 'Background', control: 'color', defaultValue: 'var(--color-warning-bg)', section: 'colors', showWhen: { type: 'warning', color: 'none' } },
      { key: 'warningBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-warning-border)', section: 'colors', showWhen: { type: 'warning', color: 'none' } },
      { key: 'warningText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-warning-text)', section: 'colors', showWhen: { type: 'warning', color: 'none' } },
      { key: 'dangerBg', label: 'Background', control: 'color', defaultValue: 'var(--color-danger-bg)', section: 'colors', showWhen: { type: 'danger', color: 'none' } },
      { key: 'dangerBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-danger-border)', section: 'colors', showWhen: { type: 'danger', color: 'none' } },
      { key: 'dangerText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-danger-text)', section: 'colors', showWhen: { type: 'danger', color: 'none' } },
      { key: 'infoBg', label: 'Background', control: 'color', defaultValue: 'var(--color-info-bg)', section: 'colors', showWhen: { type: 'info', color: 'none' } },
      { key: 'infoBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-info-border)', section: 'colors', showWhen: { type: 'info', color: 'none' } },
      { key: 'infoText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-info-text)', section: 'colors', showWhen: { type: 'info', color: 'none' } },
      { key: 'neutralBg', label: 'Background', control: 'color', defaultValue: 'var(--color-surface-alt)', section: 'colors', showWhen: { type: 'neutral', color: 'none' } },
      { key: 'neutralBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-border)', section: 'colors', showWhen: { type: 'neutral', color: 'none' } },
      { key: 'neutralText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text-muted)', section: 'colors', showWhen: { type: 'neutral', color: 'none' } },
      // Categorical colours (`color`): paint over the type, so the type's knobs
      // hide while one is picked.
      { key: 'purpleBg', label: 'Background', control: 'color', defaultValue: 'var(--color-purple-bg)', section: 'colors', showWhen: { color: 'purple' } },
      { key: 'purpleBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-purple-border)', section: 'colors', showWhen: { color: 'purple' } },
      { key: 'purpleText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-purple-text)', section: 'colors', showWhen: { color: 'purple' } },
      { key: 'magentaBg', label: 'Background', control: 'color', defaultValue: 'var(--color-magenta-bg)', section: 'colors', showWhen: { color: 'magenta' } },
      { key: 'magentaBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-magenta-border)', section: 'colors', showWhen: { color: 'magenta' } },
      { key: 'magentaText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-magenta-text)', section: 'colors', showWhen: { color: 'magenta' } },
      { key: 'tealBg', label: 'Background', control: 'color', defaultValue: 'var(--color-teal-bg)', section: 'colors', showWhen: { color: 'teal' } },
      { key: 'tealBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-teal-border)', section: 'colors', showWhen: { color: 'teal' } },
      { key: 'tealText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-teal-text)', section: 'colors', showWhen: { color: 'teal' } },
      { key: 'cyanBg', label: 'Background', control: 'color', defaultValue: 'var(--color-cyan-bg)', section: 'colors', showWhen: { color: 'cyan' } },
      { key: 'cyanBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-cyan-border)', section: 'colors', showWhen: { color: 'cyan' } },
      { key: 'cyanText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-cyan-text)', section: 'colors', showWhen: { color: 'cyan' } },
      { key: 'orangeBg', label: 'Background', control: 'color', defaultValue: 'var(--color-orange-bg)', section: 'colors', showWhen: { color: 'orange' } },
      { key: 'orangeBorder', label: 'Border', control: 'color', defaultValue: 'var(--color-orange-border)', section: 'colors', showWhen: { color: 'orange' } },
      { key: 'orangeText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-orange-text)', section: 'colors', showWhen: { color: 'orange' } },
      // Per-size dimensions — each size owns its own padding/font/gap/icon
      // scale, gated by `showWhen: { size }`. Saves emit as
      // `--uxm-tag-{size}-{kebab(key)}` (fallback path), and the size
      // modifier rules in styles.css read their own namespaced vars.
      { key: 'smallPaddingX', label: 'Padding X', control: 'number', defaultValue: 8,  min: 4, max: 24, step: 1, unit: 'px', showWhen: { size: 'small' } },
      { key: 'smallPaddingY', label: 'Padding Y', control: 'number', defaultValue: 2,  min: 0, max: 12, step: 1, unit: 'px', showWhen: { size: 'small' } },
      { key: 'smallFontSize', label: 'Font Size', control: 'number', defaultValue: 11, min: 9,  max: 16, step: 1, unit: 'px', showWhen: { size: 'small' } },
      { key: 'smallGap',      label: 'Gap',       control: 'number', defaultValue: 6,  min: 2, max: 16, step: 1, unit: 'px', showWhen: { size: 'small' } },
      { key: 'smallIconSize', label: 'Icon Size', control: 'number', defaultValue: 12, min: 8,  max: 24, step: 1, unit: 'px', showWhen: { size: 'small' } },
      { key: 'mediumPaddingX', label: 'Padding X', control: 'number', defaultValue: 12, min: 4, max: 24, step: 1, unit: 'px', showWhen: { size: 'medium' } },
      { key: 'mediumPaddingY', label: 'Padding Y', control: 'number', defaultValue: 4,  min: 0, max: 12, step: 1, unit: 'px', showWhen: { size: 'medium' } },
      { key: 'mediumFontSize', label: 'Font Size', control: 'number', defaultValue: 13, min: 10, max: 18, step: 1, unit: 'px', showWhen: { size: 'medium' } },
      { key: 'mediumGap',      label: 'Gap',       control: 'number', defaultValue: 8,  min: 2, max: 16, step: 1, unit: 'px', showWhen: { size: 'medium' } },
      { key: 'mediumIconSize', label: 'Icon Size', control: 'number', defaultValue: 16, min: 10, max: 24, step: 1, unit: 'px', showWhen: { size: 'medium' } },
      // Shared across both sizes.
      { key: 'borderRadius', label: 'Border Radius', control: 'number', defaultValue: 999, min: 0, max: 999, step: 1, unit: 'px' },
      { key: 'fontWeight',   label: 'Font Weight',   control: 'select', defaultValue: '500', followsBrand: true, options: ['400', '500', '600'] },
      { key: 'textTransform', label: 'Text Transform', control: 'select', defaultValue: 'inherit', options: ['inherit', 'none', 'uppercase', 'capitalize', 'lowercase'] },
      { key: 'letterSpacing', label: 'Letter Spacing', control: 'number', defaultValue: 0, min: -0.05, max: 0.2, step: 0.01, unit: 'em' },
    ],
    layoutVariants: [
      {
        key: 'type',
        label: 'Type',
        options: [
          { value: 'accent', label: 'Accent' },
          { value: 'success', label: 'Success' },
          { value: 'warning', label: 'Warning' },
          { value: 'danger', label: 'Danger' },
          { value: 'info', label: 'Info' },
          { value: 'neutral', label: 'Neutral' },
        ],
        defaultValue: 'accent',
      },
      {
        key: 'size',
        label: 'Size',
        options: [
          { value: 'small', label: 'Small' },
          { value: 'medium', label: 'Medium' },
        ],
        defaultValue: 'medium',
      },
      {
        // `color` is a prop of its own: None shows the type's colours. After
        // `size` so the variant matrix keeps its type × size axes.
        key: 'color',
        label: 'Color',
        options: [
          { value: 'none', label: 'None' },
          { value: 'purple', label: 'Purple' },
          { value: 'magenta', label: 'Magenta' },
          { value: 'teal', label: 'Teal' },
          { value: 'cyan', label: 'Cyan' },
          { value: 'orange', label: 'Orange' },
        ],
        defaultValue: 'none',
      },
    ],
  },
  {
    id: 'card',
    name: 'Card',
    category: 'Display',
    description: 'Content surface with border and optional shadow (a whole box-shadow, or a base shadow on every card). An optional vertical gap spaces its direct children; content layout is composed inside with Stack/Cluster.',
    styleProperties: [
      { key: 'backgroundColor', label: 'Background', control: 'color', defaultValue: 'var(--color-card)', section: 'colors' },
      { key: 'background', label: 'Background Image or Gradient', control: 'text', defaultValue: '', section: 'colors' },
      { key: 'borderColor', label: 'Border Color', control: 'color', defaultValue: 'var(--color-border)', section: 'colors' },
      { key: 'borderRadius', label: 'Border Radius', control: 'slider', defaultValue: 4, min: 0, max: 24, step: 1, unit: 'px' },
      // Every side; the Top / Bottom widths below win over it. 0 draws a
      // borderless tile (its edge a fill change or the shadow).
      { key: 'borderWidth', label: 'Border Width', control: 'slider', defaultValue: 1, min: 0, max: 8, step: 1, unit: 'px', section: 'edges' },
      { key: 'borderTopWidth', label: 'Top Border Width', control: 'slider', defaultValue: 1, min: 0, max: 8, step: 1, unit: 'px', section: 'edges' },
      { key: 'borderTopColor', label: 'Top Border Color', control: 'color', defaultValue: 'var(--color-border)', section: 'edges' },
      { key: 'borderBottomWidth', label: 'Bottom Border Width', control: 'slider', defaultValue: 1, min: 0, max: 8, step: 1, unit: 'px', section: 'edges' },
      { key: 'borderBottomColor', label: 'Bottom Border Color', control: 'color', defaultValue: 'var(--color-border)', section: 'edges' },
      { key: 'padding', label: 'Padding', control: 'number', defaultValue: 24, min: 0, max: 64, step: 4, unit: 'px' },
      // No on/off toggle: with/without shadow is a value state, not a mode —
      // zero the offset/blur for a flat card. (Consumers opt in/out in code
      // via the `shadow` prop; the preview always renders the shadow being
      // themed.) The box-shadow is built from these three vars (mirrors
      // Calendar).
      // The token, not its light value: the stylesheet's default follows the
      // theme (.12 light, .30 dark) and the preview projects this inline, so
      // a literal here showed the light shadow on a dark canvas.
      { key: 'shadowColor', label: 'Color', control: 'color', defaultValue: 'var(--shadow-card-color)', section: 'shadow', showWhen: { elevation: 'raised' } },
      { key: 'shadowBlur', label: 'Blur', control: 'slider', defaultValue: 20, min: 0, max: 48, step: 1, unit: 'px', section: 'shadow', showWhen: { elevation: 'raised' } },
      { key: 'shadowOffsetY', label: 'Offset Y', control: 'slider', defaultValue: 6, min: 0, max: 24, step: 1, unit: 'px', section: 'shadow', showWhen: { elevation: 'raised' } },
      // A whole `box-shadow` (layers, X offset, spread, inset), winning over
      // the three parts above when set. Empty = the parts paint.
      { key: 'shadow', label: 'Box Shadow', control: 'text', defaultValue: '', section: 'shadow', showWhen: { elevation: 'raised' } },
      // On every card, `shadow` prop or not; the raised shadow replaces it.
      { key: 'baseShadow', label: 'Base Shadow', control: 'text', defaultValue: '', section: 'shadow', showWhen: { elevation: 'resting' } },
      // The card owns ONE gap: the distance between its direct children (a
      // header and the content group below it). The rows INSIDE the content
      // group are spaced by the nested Stack/Cluster, which already has its own
      // Gap knob — so there is deliberately no Row Gap here. A Card-side row-gap
      // knob could only write the sibling atom's var, which loses to that atom's
      // own knob (a directly-set custom property beats an inherited one) and
      // would leak to every Stack/Cluster at any depth inside any card.
      { key: 'gap', label: 'Header Gap', control: 'number', defaultValue: 16, min: 0, max: 48, step: 2, unit: 'px', section: 'spacing' },
      // An interactive card's hover and focus (the `interactive` prop). Hover
      // Background unset keeps the resting fill, so the preview projects it
      // only once moved off its default (a hover fill picked as exactly
      // --color-card therefore previews as following the resting one).
      { key: 'hoverBackgroundColor', label: 'Background', control: 'color', defaultValue: 'var(--color-card)', section: 'states', showWhen: { interaction: 'interactive', state: 'hover' } },
      { key: 'hoverBorderColor', label: 'Border Color', control: 'color', defaultValue: 'var(--color-text-muted)', section: 'states', showWhen: { interaction: 'interactive', state: 'hover' } },
      // A whole `box-shadow`; empty keeps the resting shadow.
      { key: 'hoverShadow', label: 'Box Shadow', control: 'text', defaultValue: '', section: 'states', showWhen: { interaction: 'interactive', state: 'hover' } },
      { key: 'focusRingColor', label: 'Ring Color', control: 'color', defaultValue: 'var(--color-accent)', section: 'states', showWhen: { interaction: 'interactive', state: 'focus' } },
    ],
    // Content layout and its alignment are VARIANTS, not saved styles: the
    // preview swaps a nested Stack/Cluster to show each arrangement. Variant
    // selections are ephemeral preview state (never persisted to the instance),
    // which is exactly right for "stack on one page, cluster on another".
    //
    // Alignment/justify/wrap MUST live here rather than in styleProperties:
    // Stack and Cluster drive them with modifier CLASSES (`.uxm-stack--center`,
    // `.uxm-cluster--align-*`, `--justify-*`, `--wrap`), so there is no CSS
    // variable a saved override could ever write — as styleProperties they
    // emitted dead `--uxm-card-{stack-align,justify,wrap}` vars that nothing
    // reads, while still appearing to work in the canvas (the preview passes
    // them as props). Stack's and Cluster's own registry defs already model
    // these same axes as layoutVariants; this matches them.
    layoutVariants: [
      {
        key: 'contentLayout',
        label: 'Content Layout',
        options: [
          { value: 'stack', label: 'Stack' },
          { value: 'cluster', label: 'Cluster' },
        ],
        defaultValue: 'stack',
      },
      {
        key: 'stackAlign',
        label: 'Align',
        options: [
          { value: 'stretch', label: 'Stretch' },
          { value: 'start', label: 'Start' },
          { value: 'center', label: 'Center' },
          { value: 'end', label: 'End' },
        ],
        defaultValue: 'stretch',
        showWhen: { contentLayout: 'stack' },
      },
      {
        key: 'clusterAlign',
        label: 'Align',
        options: [
          { value: 'center', label: 'Center' },
          { value: 'start', label: 'Start' },
          { value: 'end', label: 'End' },
          { value: 'baseline', label: 'Baseline' },
        ],
        defaultValue: 'center',
        showWhen: { contentLayout: 'cluster' },
      },
      {
        key: 'justify',
        label: 'Justify',
        options: [
          { value: 'start', label: 'Start' },
          { value: 'center', label: 'Center' },
          { value: 'end', label: 'End' },
          { value: 'between', label: 'Between' },
        ],
        defaultValue: 'start',
        showWhen: { contentLayout: 'cluster' },
      },
      {
        // A variant is a string union, so the boolean `wrap` prop becomes an
        // explicit two-option pick (it was a `toggle` styleProperty that
        // emitted a meaningless `--uxm-card-wrap: 1`).
        key: 'wrap',
        label: 'Wrap',
        options: [
          { value: 'wrap', label: 'Wrap' },
          { value: 'nowrap', label: 'No wrap' },
        ],
        defaultValue: 'wrap',
        showWhen: { contentLayout: 'cluster' },
      },
      {
        // The `shadow` prop is per instance, so it is a variant: Raised shows
        // the shadow it paints, Resting the base shadow every card has.
        key: 'elevation',
        label: 'Elevation',
        options: [
          { value: 'raised', label: 'Raised' },
          { value: 'resting', label: 'Resting' },
        ],
        defaultValue: 'raised',
      },
      {
        // `interactive` is per instance too. State forces the
        // hover or focus look through the card's `--state-*` classes.
        key: 'interaction',
        label: 'Interaction',
        options: [
          { value: 'static', label: 'Static' },
          { value: 'interactive', label: 'Interactive' },
        ],
        defaultValue: 'static',
      },
      {
        key: 'state',
        label: 'State',
        options: [
          { value: 'default', label: 'Default' },
          { value: 'hover', label: 'Hover' },
          { value: 'focus', label: 'Focus' },
        ],
        defaultValue: 'default',
        showWhen: { interaction: 'interactive' },
      },
    ],
  },
  {
    id: 'table-card',
    name: 'Table Card',
    category: 'Display',
    description: 'One frame whose body is a data table: a card header with a title, a muted line and actions over rows that run to the card\'s edge. Lines or striped rows.',
    canvasFill: true,
    styleProperties: [
      { key: 'backgroundColor', label: 'Background', control: 'color', defaultValue: 'var(--color-card)', section: 'colors' },
      { key: 'borderColor', label: 'Border Color', control: 'color', defaultValue: 'var(--color-border)', section: 'colors' },
      { key: 'borderWidth', label: 'Border Width', control: 'slider', defaultValue: 1, min: 0, max: 8, step: 1, unit: 'px' },
      { key: 'dividerColor', label: 'Divider Color', control: 'color', defaultValue: 'var(--color-border)', section: 'colors', showWhen: { variant: 'lines' } },
      { key: 'stripeBg', label: 'Stripe Background', control: 'color', defaultValue: 'var(--color-surface)', section: 'colors', showWhen: { variant: 'striped' } },
      { key: 'titleColor', label: 'Title Color', control: 'color', defaultValue: 'var(--color-text)', section: 'text' },
      { key: 'descriptionColor', label: 'Description Color', control: 'color', defaultValue: 'var(--color-text-muted)', section: 'text' },
      { key: 'titleFontSize', label: 'Title Size', control: 'number', defaultValue: 15, min: 12, max: 24, step: 1, unit: 'px', section: 'text' },
      { key: 'descriptionFontSize', label: 'Description Size', control: 'number', defaultValue: 12, min: 10, max: 18, step: 1, unit: 'px', section: 'text' },
      { key: 'borderRadius', label: 'Border Radius', control: 'slider', defaultValue: 4, min: 0, max: 24, step: 1, unit: 'px' },
      { key: 'paddingX', label: 'Padding X', control: 'number', defaultValue: 20, min: 8, max: 40, step: 2, unit: 'px' },
      { key: 'paddingY', label: 'Header Padding Y', control: 'number', defaultValue: 16, min: 8, max: 32, step: 2, unit: 'px' },
      { key: 'stripeInset', label: 'Stripe Inset', control: 'number', defaultValue: 10, min: 0, max: 20, step: 2, unit: 'px', showWhen: { variant: 'striped' } },
      { key: 'dividerInset', label: 'Divider Inset', control: 'number', defaultValue: 0, min: 0, max: 24, step: 2, unit: 'px', showWhen: { variant: 'lines' } },
      // A whole `box-shadow`, winning over the three parts when set.
      { key: 'shadow', label: 'Box Shadow', control: 'text', defaultValue: '', section: 'shadow' },
      { key: 'shadowColor', label: 'Color', control: 'color', defaultValue: 'var(--shadow-card-color)', section: 'shadow' },
      { key: 'shadowBlur', label: 'Blur', control: 'slider', defaultValue: 20, min: 0, max: 48, step: 1, unit: 'px', section: 'shadow' },
      { key: 'shadowOffsetY', label: 'Offset Y', control: 'slider', defaultValue: 6, min: 0, max: 24, step: 1, unit: 'px', section: 'shadow' },
    ],
    // Lines / striped and the header on or off are props per instance, so they
    // are variants. The column-header row is a variant for the same reason.
    layoutVariants: [
      {
        key: 'variant',
        label: 'Variant',
        options: [
          { value: 'lines', label: 'Lines' },
          { value: 'striped', label: 'Striped' },
        ],
        defaultValue: 'lines',
      },
      {
        key: 'header',
        label: 'Card Header',
        options: [
          { value: 'with', label: 'With header' },
          { value: 'without', label: 'Without header' },
        ],
        defaultValue: 'with',
      },
      {
        key: 'columnHeaders',
        label: 'Column Headers',
        options: [
          { value: 'show', label: 'Show' },
          { value: 'hide', label: 'Hide' },
        ],
        defaultValue: 'show',
      },
    ],
  },
  {
    id: 'surface',
    name: 'Surface',
    category: 'Display',
    description: 'A panel that sets its own theme: a dark header or dock on a light page, a light area in a dark app. Paints its background and text from that theme, and every atom inside follows it.',
    // Every default is a TOKEN, resolved on the panel itself, so it follows the
    // panel's theme: Background is the dark surface inside a dark panel. A
    // fixed colour saved here is the same in every panel.
    styleProperties: [
      { key: 'backgroundColor', label: 'Background', control: 'color', defaultValue: 'var(--color-surface)', section: 'colors' },
      { key: 'background', label: 'Background Image or Gradient', control: 'text', defaultValue: '', section: 'colors' },
      { key: 'textColor', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text)', section: 'colors' },
      { key: 'borderRadius', label: 'Border Radius', control: 'slider', defaultValue: 0, min: 0, max: 32, step: 1, unit: 'px' },
      { key: 'padding', label: 'Padding', control: 'number', defaultValue: 24, min: 0, max: 64, step: 4, unit: 'px' },
    ],
    // The theme is a prop per instance (one page has a dark dock and a light
    // body), so it is a variant, never a saved style.
    layoutVariants: [
      {
        key: 'theme',
        label: 'Theme',
        options: [
          { value: 'dark', label: 'Dark' },
          { value: 'light', label: 'Light' },
          { value: 'page', label: 'Page' },
        ],
        defaultValue: 'dark',
      },
    ],
    canvasBackground: false,
  },
  {
    id: 'avatar',
    name: 'Avatar',
    category: 'Display',
    description: 'User or entity avatar. Text mode shows initials; image mode renders a photo or logo, falling back to initials if the image fails to load.',
    styleProperties: [
      // Sections are organized so each is *either* all-shared or all-gated.
      // That way the panel's auto-detected section subtitle ("Shared across
      // all types" vs "Per Type · Text") is honest for every knob inside it,
      // rather than mixing shared knobs into a "Per Type" section by accident.
      { key: 'backgroundColor', label: 'Background', control: 'color', defaultValue: 'var(--color-highlight-cool)', section: 'colors' },
      { key: 'borderColor', label: 'Border Color', control: 'color', defaultValue: 'var(--color-border)', section: 'colors' },
      // Per-preset diameter. The keys are deliberately NOT renamed to
      // `mediumSize`: `size` already emits `--uxm-avatar-size`, and retargeting
      // it would leave any brand that already saved that var rendering one value
      // while the panel showed the new key's default — a workbench disagreeing
      // with its own canvas. `smallSize` is additive and rides the kebab
      // fallback (`--uxm-avatar-small-size`), so no mapping entry is needed.
      { key: 'size', label: 'Size', control: 'number', defaultValue: 40, min: 24, max: 80, step: 4, unit: 'px', showWhen: { sizePreset: 'medium' } },
      { key: 'smallSize', label: 'Size', control: 'number', defaultValue: 32, min: 20, max: 48, step: 2, unit: 'px', showWhen: { sizePreset: 'small' } },
      { key: 'borderRadius', label: 'Border Radius', control: 'slider', defaultValue: 99, min: 0, max: 99, step: 1, unit: 'px' },
      // Default 0 = no visible border. Consumers turn it on per-instance
      // for status rings, photo frames, or to separate from busy backgrounds.
      { key: 'borderWidth', label: 'Border Width', control: 'number', defaultValue: 0, min: 0, max: 4, step: 1, unit: 'px' },
      // Text-only knobs — only matter when initials are rendered. Grouped
      // into a dedicated `text` section so the entire section disappears in
      // image mode and its "Per Type · Text" subtitle isn't mixed with shared
      // knobs above. They still apply when image mode falls back to initials.
      { key: 'color', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text)', section: 'text', showWhen: { type: 'text' } },
      // Gated per preset for the same reason the diameter is: the two do not
      // scale together, and a font knob that silently belongs to the other
      // preset is how the initials end up against the rim.
      { key: 'fontSize', label: 'Font Size', control: 'number', defaultValue: 16, min: 10, max: 32, step: 1, unit: 'px', section: 'text', showWhen: { type: 'text', sizePreset: 'medium' } },
      { key: 'smallFontSize', label: 'Font Size', control: 'number', defaultValue: 13, min: 8, max: 24, step: 1, unit: 'px', section: 'text', showWhen: { type: 'text', sizePreset: 'small' } },
      { key: 'fontWeight', label: 'Font Weight', control: 'select', defaultValue: '600', followsBrand: true, options: ['400', '500', '600', '700'], section: 'text', showWhen: { type: 'text' } },
    ],
    layoutVariants: [
      {
        key: 'type',
        label: 'Type',
        options: [
          { value: 'text', label: 'Text' },
          { value: 'image', label: 'Image' },
        ],
        defaultValue: 'text',
      },
      {
        // Keyed `sizePreset`, NOT `size`, even though the label reads "Size":
        // there is already a style knob called `size`, and both `resolve` and
        // `handleChange` in the properties panel test `layoutVariants` FIRST —
        // a variant sharing that key would shadow the knob and its edits would
        // stop persisting, silently.
        key: 'sizePreset',
        label: 'Size',
        options: [
          { value: 'medium', label: 'Medium' },
          { value: 'small', label: 'Small' },
        ],
        defaultValue: 'medium',
      },
    ],
    api: {
      importPath: '@viax.io/uxm/ui',
      importNames: 'Card',
      props: [
        { name: 'children', type: 'ReactNode', description: 'Card content — heading, body, actions, anything.' },
        { name: 'shadow', type: 'boolean', defaultValue: 'false', description: 'Adds a soft shadow underneath. Off by default — many cards live in dense lists where shadow stacks would feel busy.' },
        { name: 'className', type: 'string', description: "Extra classes appended after the atom's own `uxm-card`. Common use: layout helpers (`mb-4`, `flex flex-col gap-2`)." },
        { name: '...rest', type: 'HTMLAttributes<HTMLDivElement>', description: 'All other native div attributes pass through.' },
      ],
    },
  },
  {
    id: 'empty-state',
    name: 'Empty State',
    category: 'Display',
    description: 'Placeholder shown when content is empty.',
    styleProperties: [
      { key: 'iconColor', label: 'Icon Color', control: 'color', defaultValue: 'var(--color-border)', section: 'colors' },
      { key: 'titleColor', label: 'Title Color', control: 'color', defaultValue: 'var(--color-text)', section: 'colors' },
      { key: 'descriptionColor', label: 'Description Color', control: 'color', defaultValue: 'var(--color-text-muted)', section: 'colors' },
      { key: 'padding', label: 'Padding', control: 'number', defaultValue: 48, min: 16, max: 80, step: 8, unit: 'px' },
      { key: 'iconSize', label: 'Icon Size', control: 'number', defaultValue: 48, min: 24, max: 80, step: 4, unit: 'px' },
      // Spacing. Icon Gap and Action Gap are whole distances (icon → title,
      // description → action); the defaults are today's 12px and 20px.
      { key: 'gap', label: 'Gap', control: 'number', defaultValue: 12, min: 0, max: 32, step: 2, unit: 'px' },
      { key: 'iconGap', label: 'Icon Gap', control: 'number', defaultValue: 12, min: 0, max: 40, step: 2, unit: 'px' },
      { key: 'actionGap', label: 'Action Gap', control: 'number', defaultValue: 20, min: 0, max: 48, step: 2, unit: 'px' },
      { key: 'align', label: 'Align', control: 'select', defaultValue: 'center', options: ['center', 'start'] },
      // A scaled glyph scales its stroke: a 24-unit icon in the 48px box paints
      // twice its own line. `non-scaling-stroke` keeps the glyph's stroke width.
      { key: 'iconVectorEffect', label: 'Icon Stroke', control: 'select', defaultValue: 'none', options: ['none', 'non-scaling-stroke'] },
      { key: 'titleFontSize', label: 'Title Size', control: 'number', defaultValue: 16, min: 12, max: 24, step: 1, unit: 'px', section: 'text' },
      { key: 'descriptionFontSize', label: 'Description Size', control: 'number', defaultValue: 14, min: 11, max: 18, step: 1, unit: 'px', section: 'text' },
      // A select, not a number: a number knob saves in px whatever its unit.
      { key: 'descriptionMaxWidth', label: 'Description Width', control: 'select', defaultValue: '32ch', options: ['24ch', '32ch', '40ch', '48ch', 'none'], section: 'text' },
      // The frame is the first-run look's alone.
      { key: 'firstRunBackground', label: 'Background', control: 'color', defaultValue: 'var(--color-surface)', section: 'frame', showWhen: { variant: 'first-run' } },
      { key: 'firstRunBorderColor', label: 'Border Color', control: 'color', defaultValue: 'var(--color-border)', section: 'frame', showWhen: { variant: 'first-run' } },
      { key: 'firstRunBorderWidth', label: 'Border Width', control: 'number', defaultValue: 1, min: 0, max: 4, step: 1, unit: 'px', section: 'frame', showWhen: { variant: 'first-run' } },
      { key: 'firstRunBorderStyle', label: 'Border Style', control: 'select', defaultValue: 'dashed', options: ['dashed', 'solid'], section: 'frame', showWhen: { variant: 'first-run' } },
      { key: 'firstRunRadius', label: 'Border Radius', control: 'slider', defaultValue: 4, min: 0, max: 24, step: 1, unit: 'px', section: 'frame', showWhen: { variant: 'first-run' } },
    ],
    layoutVariants: [
      {
        key: 'variant',
        label: 'Variant',
        options: [
          { value: 'default', label: 'Default' },
          { value: 'first-run', label: 'First Run' },
          { value: 'no-results', label: 'No Results' },
        ],
        defaultValue: 'default',
      },
      {
        key: 'size',
        label: 'Size',
        options: [
          { value: 'default', label: 'Default' },
          { value: 'compact', label: 'Compact' },
        ],
        defaultValue: 'default',
      },
    ],
  },
  {
    id: 'disclosure',
    name: 'Disclosure',
    category: 'Display',
    description: 'Header-only collapsible row — icon + label + right chevron that rotates on open. No body slot; the consumer renders whatever content lives beneath this row based on the open state. State knobs cover default / hover / focus / disabled. `active` is intentionally omitted — disclosure has no selection concept; toggling drives the orthogonal `open` variant.',
    styleProperties: [
      // ── Per-state row colors. Filtered into the "States" section by
      // the State variant. Default / hover / focus / disabled each own
      // their colors; focus also has a standalone ring; disabled has
      // a standalone opacity.
      { key: 'inactiveBg', label: 'Background', control: 'color', defaultValue: 'transparent', section: 'states', showWhen: { state: 'default' } },
      { key: 'inactiveText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text)', section: 'states', showWhen: { state: 'default' } },
      { key: 'hoverBg', label: 'Background', control: 'color', defaultValue: 'var(--color-surface-alt)', section: 'states', showWhen: { state: 'hover' } },
      { key: 'hoverText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text)', section: 'states', showWhen: { state: 'hover' } },
      { key: 'focusText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text)', section: 'states', showWhen: { state: 'focus' } },
      { key: 'disabledBg', label: 'Background', control: 'color', defaultValue: 'transparent', section: 'states', showWhen: { state: 'disabled' } },
      { key: 'disabledText', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text-muted)', section: 'states', showWhen: { state: 'disabled' } },
      // Focus ring + disabled opacity in their own sections.
      { key: 'focusRing', label: 'Ring Color', control: 'color', defaultValue: 'var(--color-accent)', section: 'focusState', showWhen: { state: 'focus' } },
      { key: 'disabledOpacity', label: 'Opacity', control: 'slider', defaultValue: 0.5, min: 0.1, max: 1, step: 0.05, section: 'disabledState', showWhen: { state: 'disabled' } },
      // ── Shared sizing (applies to every state). `borderRadius` is
      // shared geometry — invisible in the default state (transparent
      // bg) and becomes visible whenever a bg paints (hover, disabled).
      { key: 'borderRadius', label: 'Border Radius', control: 'slider', defaultValue: 8, min: 0, max: 20, step: 1, unit: 'px' },
      { key: 'paddingX', label: 'Padding X', control: 'number', defaultValue: 16, min: 8, max: 32, step: 2, unit: 'px' },
      { key: 'paddingY', label: 'Padding Y', control: 'number', defaultValue: 12, min: 4, max: 24, step: 2, unit: 'px' },
      { key: 'gap', label: 'Gap', control: 'number', defaultValue: 12, min: 4, max: 24, step: 2, unit: 'px' },
      { key: 'fontSize', label: 'Label Size', control: 'number', defaultValue: 14, min: 11, max: 18, step: 1, unit: 'px' },
      // ── Chevron (the rotating affordance, shared across every state)
      { key: 'chevronColor', label: 'Chevron Color', control: 'color', defaultValue: 'var(--color-text-muted)', section: 'chevron' },
      { key: 'chevronSize', label: 'Chevron Size', control: 'number', defaultValue: 16, min: 12, max: 24, step: 1, unit: 'px', section: 'chevron' },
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
        ],
        defaultValue: 'default',
      },
      {
        // `open` is orthogonal to interaction state — drives the
        // chevron rotation and `aria-expanded` on the atom. Was the
        // `state` variant before this pass (with values
        // expanded / collapsed); renamed so `state` is free to mean
        // "interaction state" canonically.
        key: 'open',
        label: 'Open',
        options: [
          { value: 'expanded', label: 'Expanded' },
          { value: 'collapsed', label: 'Collapsed' },
        ],
        defaultValue: 'expanded',
      },
    ],
    events: [
      { name: 'onToggle', description: 'Fires when the user clicks the header to expand or collapse.', payload: '{ open: boolean }' },
    ],
  },

  {
    id: 'heading',
    name: 'Heading',
    category: 'Display',
    description: 'A heading in the brand\'s type: a hero headline or the title of a block. Its level and its size are set apart.',
    styleProperties: [
      { key: 'color', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text)', section: 'colors' },
      { key: 'displaySize', label: 'Font Size', control: 'number', defaultValue: 48, min: 28, max: 96, step: 1, unit: 'px', showWhen: { size: 'display' } },
      { key: 'displayWeight', label: 'Font Weight', control: 'select', defaultValue: '700', followsBrand: true, options: ['400', '500', '600', '700', '800'], showWhen: { size: 'display' } },
      { key: 'displayLineHeight', label: 'Line Height', control: 'number', defaultValue: 1.1, min: 0.9, max: 1.8, step: 0.05, showWhen: { size: 'display' } },
      { key: 'displayLetterSpacing', label: 'Letter Spacing', control: 'number', defaultValue: 0, followsBrand: true, min: -0.05, max: 0.2, step: 0.01, unit: 'em', showWhen: { size: 'display' } },
      { key: 'xlSize', label: 'Font Size', control: 'number', defaultValue: 32, min: 20, max: 56, step: 1, unit: 'px', showWhen: { size: 'xl' } },
      { key: 'xlWeight', label: 'Font Weight', control: 'select', defaultValue: '600', followsBrand: true, options: ['400', '500', '600', '700', '800'], showWhen: { size: 'xl' } },
      { key: 'xlLineHeight', label: 'Line Height', control: 'number', defaultValue: 1.2, min: 0.9, max: 1.8, step: 0.05, showWhen: { size: 'xl' } },
      { key: 'xlLetterSpacing', label: 'Letter Spacing', control: 'number', defaultValue: 0, followsBrand: true, min: -0.05, max: 0.2, step: 0.01, unit: 'em', showWhen: { size: 'xl' } },
      { key: 'lgSize', label: 'Font Size', control: 'number', defaultValue: 22, min: 16, max: 40, step: 1, unit: 'px', showWhen: { size: 'lg' } },
      { key: 'lgWeight', label: 'Font Weight', control: 'select', defaultValue: '600', followsBrand: true, options: ['400', '500', '600', '700', '800'], showWhen: { size: 'lg' } },
      { key: 'lgLineHeight', label: 'Line Height', control: 'number', defaultValue: 1.25, min: 0.9, max: 1.8, step: 0.05, showWhen: { size: 'lg' } },
      { key: 'lgLetterSpacing', label: 'Letter Spacing', control: 'number', defaultValue: 0, followsBrand: true, min: -0.05, max: 0.2, step: 0.01, unit: 'em', showWhen: { size: 'lg' } },
      { key: 'mdSize', label: 'Font Size', control: 'number', defaultValue: 18, min: 14, max: 32, step: 1, unit: 'px', showWhen: { size: 'md' } },
      { key: 'mdWeight', label: 'Font Weight', control: 'select', defaultValue: '600', followsBrand: true, options: ['400', '500', '600', '700', '800'], showWhen: { size: 'md' } },
      { key: 'mdLineHeight', label: 'Line Height', control: 'number', defaultValue: 1.3, min: 0.9, max: 1.8, step: 0.05, showWhen: { size: 'md' } },
      { key: 'mdLetterSpacing', label: 'Letter Spacing', control: 'number', defaultValue: 0, followsBrand: true, min: -0.05, max: 0.2, step: 0.01, unit: 'em', showWhen: { size: 'md' } },
      { key: 'smSize', label: 'Font Size', control: 'number', defaultValue: 15, min: 12, max: 24, step: 1, unit: 'px', showWhen: { size: 'sm' } },
      { key: 'smWeight', label: 'Font Weight', control: 'select', defaultValue: '600', followsBrand: true, options: ['400', '500', '600', '700', '800'], showWhen: { size: 'sm' } },
      { key: 'smLineHeight', label: 'Line Height', control: 'number', defaultValue: 1.4, min: 0.9, max: 1.8, step: 0.05, showWhen: { size: 'sm' } },
      { key: 'smLetterSpacing', label: 'Letter Spacing', control: 'number', defaultValue: 0, followsBrand: true, min: -0.05, max: 0.2, step: 0.01, unit: 'em', showWhen: { size: 'sm' } },
      { key: 'textTransform', label: 'Text Transform', control: 'select', defaultValue: 'inherit', followsBrand: true, options: ['inherit', 'none', 'uppercase', 'capitalize', 'lowercase'] },
    ],
    layoutVariants: [
      {
        key: 'size',
        label: 'Size',
        options: [
          { value: 'display', label: 'Headline (display)' },
          { value: 'xl', label: 'Extra Large' },
          { value: 'lg', label: 'Large' },
          { value: 'md', label: 'Medium' },
          { value: 'sm', label: 'Small' },
        ],
        defaultValue: 'display',
      },
    ],
    api: {
      importPath: '@viax.io/uxm/ui',
      importNames: 'Heading',
      props: [
        { name: 'level', type: '1 | 2 | 3 | 4 | 5 | 6', required: true, description: 'The place in the page outline: `1` renders an `h1`, and so on.' },
        { name: 'size', type: "'display' | 'xl' | 'lg' | 'md' | 'sm'", description: '48 / 32 / 22 / 18 / 15px, whatever the level. Unset, it follows the level.' },
        { name: '...rest', type: 'HTMLAttributes<HTMLHeadingElement>', description: 'Native attributes pass through to the heading.' },
      ],
    },
  },
  {
    id: 'text',
    name: 'Text',
    category: 'Display',
    description: 'A run of text with a tone and a size: a secondary line, a note, an inline status.',
    styleProperties: [
      { key: 'defaultColor', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text)', section: 'colors', showWhen: { tone: 'default' } },
      { key: 'mutedColor', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text-muted)', section: 'colors', showWhen: { tone: 'muted' } },
      { key: 'subtleColor', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text-subtle)', section: 'colors', showWhen: { tone: 'subtle' } },
      { key: 'accentColor', label: 'Text Color', control: 'color', defaultValue: 'var(--color-accent-bold)', section: 'colors', showWhen: { tone: 'accent' } },
      { key: 'successColor', label: 'Text Color', control: 'color', defaultValue: 'var(--color-success-text)', section: 'colors', showWhen: { tone: 'success' } },
      { key: 'warningColor', label: 'Text Color', control: 'color', defaultValue: 'var(--color-warning-text)', section: 'colors', showWhen: { tone: 'warning' } },
      { key: 'dangerColor', label: 'Text Color', control: 'color', defaultValue: 'var(--color-danger-text)', section: 'colors', showWhen: { tone: 'danger' } },
      { key: 'xsSize', label: 'Font Size', control: 'number', defaultValue: 12, min: 10, max: 24, step: 1, unit: 'px', showWhen: { size: 'xs' } },
      { key: 'smSize', label: 'Font Size', control: 'number', defaultValue: 13, min: 10, max: 24, step: 1, unit: 'px', showWhen: { size: 'sm' } },
      { key: 'mdSize', label: 'Font Size', control: 'number', defaultValue: 14, min: 10, max: 24, step: 1, unit: 'px', showWhen: { size: 'md' } },
      { key: 'lgSize', label: 'Font Size', control: 'number', defaultValue: 16, min: 10, max: 24, step: 1, unit: 'px', showWhen: { size: 'lg' } },
    ],
    layoutVariants: [
      {
        key: 'tone',
        label: 'Tone',
        options: [
          { value: 'default', label: 'Default' },
          { value: 'muted', label: 'Muted' },
          { value: 'subtle', label: 'Subtle' },
          { value: 'accent', label: 'Accent' },
          { value: 'success', label: 'Success' },
          { value: 'warning', label: 'Warning' },
          { value: 'danger', label: 'Danger' },
        ],
        defaultValue: 'muted',
      },
      {
        key: 'size',
        label: 'Size',
        options: [
          { value: 'xs', label: 'Extra Small' },
          { value: 'sm', label: 'Small' },
          { value: 'md', label: 'Medium' },
          { value: 'lg', label: 'Large' },
        ],
        defaultValue: 'md',
      },
    ],
    api: {
      importPath: '@viax.io/uxm/ui',
      importNames: 'Text',
      props: [
        { name: 'tone', type: "'default' | 'muted' | 'subtle' | 'accent' | 'success' | 'warning' | 'danger'", description: 'What the text means, as a colour. Unset, it takes the colour around it.' },
        { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg'", description: '12 / 13 / 14 / 16px. Unset, it takes the size around it.' },
        { name: 'as', type: "'span' | 'p' | 'small' | 'div'", defaultValue: "'span'", description: 'The element to render.' },
        { name: 'lines', type: 'number', description: 'Hold the text to this many lines, with the whole text in a tooltip when something is cut.' },
        { name: '...rest', type: 'HTMLAttributes<HTMLElement>', description: 'Native attributes pass through to the element.' },
      ],
    },
  },

  {
    id: 'expandable-text',
    name: 'Expandable Text',
    category: 'Display',
    description:
      'Display-only long text: wraps in full up to a chosen number of lines, then clamps behind a "Show more" / "Show less" link. The link appears only when the text actually overflows (or while expanded, so it can collapse again) — short text shows nothing extra. Paragraph breaks survive and long unbroken tokens wrap instead of widening the pane. Built for side panes and detail views; the same clamp and link power Editable Cell\'s textarea type when the text is editable. The atom ships no message catalogue — the two link labels are props (`moreLabel`, `lessLabel`) with English defaults. Root theming routes through `--uxm-expandable-text-*`; the line count is the `lines` prop, not a knob.',
    styleProperties: [
      { key: 'color', label: 'Text Color', control: 'color', defaultValue: 'var(--color-text)', section: 'colors' },
      { key: 'fontSize', label: 'Font Size', control: 'number', defaultValue: 14, min: 11, max: 18, step: 1, unit: 'px' },
      { key: 'lineHeight', label: 'Line Height', control: 'number', defaultValue: 1.5, followsBrand: true, min: 1.1, max: 2, step: 0.05 },
      { key: 'gap', label: 'Gap', control: 'number', defaultValue: 4, min: 0, max: 16, step: 1, unit: 'px' },
      // The link under the text. Colour is per state like the rest of the
      // family; size / weight / gap are shared across states.
      { key: 'toggleColor', label: 'Toggle Color', control: 'color', defaultValue: 'var(--color-accent-bold)', section: 'colors', showWhen: { state: 'default' } },
      { key: 'toggleHoverColor', label: 'Toggle Color', control: 'color', defaultValue: 'color-mix(in srgb, var(--color-accent-bold) 70%, var(--color-text))', section: 'colors', showWhen: { state: 'hover' } },
      { key: 'focusRing', label: 'Focus Ring', control: 'color', defaultValue: 'var(--color-accent)', section: 'colors', showWhen: { state: 'focus' } },
      { key: 'toggleFontSize', label: 'Toggle Font Size', control: 'number', defaultValue: 13, min: 11, max: 18, step: 1, unit: 'px' },
      { key: 'toggleFontWeight', label: 'Toggle Font Weight', control: 'select', defaultValue: '500', followsBrand: true, options: ['400', '500', '600'] },
      { key: 'toggleGap', label: 'Toggle Gap', control: 'number', defaultValue: 4, min: 0, max: 12, step: 1, unit: 'px' },
    ],
    layoutVariants: [
      {
        // Editor-only state switcher for the toggle link, which is only
        // reachable by pointer / keyboard. The preview forces each state with
        // a modifier class that shares its selector with the real rule.
        key: 'state',
        label: 'State',
        options: [
          { value: 'default', label: 'Default' },
          { value: 'hover', label: 'Hover' },
          { value: 'focus', label: 'Focus' },
        ],
        defaultValue: 'default',
      },
      {
        key: 'expanded',
        label: 'Expanded',
        options: [
          { value: 'collapsed', label: 'Collapsed' },
          { value: 'expanded', label: 'Expanded' },
        ],
        defaultValue: 'collapsed',
      },
    ],
    events: [
      { name: 'onExpandedChange', description: 'Fires when the user presses the Show more / Show less link.', payload: '(expanded: boolean) => void' },
    ],
    api: {
      importPath: '@viax.io/uxm/ui',
      importNames: 'ExpandableText',
      props: [
        { name: 'children', type: 'ReactNode', required: true, description: 'The text. Paragraph breaks (`\\n`) survive — the content is `white-space: pre-wrap`.' },
        { name: 'lines', type: 'number', defaultValue: '4', description: 'Lines shown before the text clamps behind the toggle.' },
        { name: 'expanded', type: 'boolean', description: 'Controlled expanded state. Pair with `onExpandedChange`.' },
        { name: 'defaultExpanded', type: 'boolean', defaultValue: 'false', description: 'Initial expanded state when uncontrolled.' },
        { name: 'onExpandedChange', type: '(expanded: boolean) => void', description: 'Fires with the next state when the toggle is pressed, controlled or not.' },
        { name: 'moreLabel', type: 'string', defaultValue: '"Show more"', description: 'Toggle label while collapsed. The atom ships no message catalogue — pass your own copy.' },
        { name: 'lessLabel', type: 'string', defaultValue: '"Show less"', description: 'Toggle label while expanded.' },
        { name: '...rest', type: 'HTMLAttributes<HTMLDivElement>', description: 'Native div attributes pass through to the root.' },
      ],
    },
  },

  // ── Configuration model ──
  // Two pieces specific to the Configuration template's three-pane editor:
  // a clickable segment row (left list) and a clickable component card row
  // (middle list). Distinct from the `Configuration` category's
  // `segment-row` / `component-row`, which model the segment-tree building
  // blocks rather than these three-pane list rows.
  {
    id: 'config-segment-item',
    name: 'Config Segment Item',
    category: 'Composite',
    description: "Left-pane row in a Configuration model's segment list — name + meta line, with active state.",
    styleProperties: [
      { key: 'paddingX', label: 'Padding X', control: 'number', defaultValue: 12, min: 4, max: 24, step: 1, unit: 'px' },
      { key: 'paddingY', label: 'Padding Y', control: 'number', defaultValue: 8, min: 4, max: 16, step: 1, unit: 'px' },
      { key: 'borderRadius', label: 'Border Radius', control: 'slider', defaultValue: 6, min: 0, max: 16, step: 1, unit: 'px' },
      { key: 'nameSize', label: 'Name Size', control: 'number', defaultValue: 14, min: 11, max: 18, step: 1, unit: 'px' },
      { key: 'metaSize', label: 'Meta Size', control: 'number', defaultValue: 12, min: 10, max: 16, step: 1, unit: 'px' },
    ],
    layoutVariants: [],
  },
  {
    id: 'config-component-row',
    name: 'Config Component Row',
    category: 'Composite',
    description: 'Middle-pane row representing one component (field) in a Configuration segment — icon, name, type label, optional trailing tag.',
    styleProperties: [
      { key: 'padding', label: 'Padding', control: 'number', defaultValue: 16, min: 8, max: 32, step: 2, unit: 'px' },
      { key: 'borderRadius', label: 'Border Radius', control: 'slider', defaultValue: 4, min: 0, max: 16, step: 1, unit: 'px' },
      { key: 'iconTileSize', label: 'Icon Tile Size', control: 'number', defaultValue: 28, min: 20, max: 40, step: 2, unit: 'px' },
      { key: 'iconTileRadius', label: 'Icon Tile Radius', control: 'slider', defaultValue: 6, min: 0, max: 12, step: 1, unit: 'px' },
      { key: 'nameSize', label: 'Name Size', control: 'number', defaultValue: 14, min: 11, max: 18, step: 1, unit: 'px' },
      { key: 'typeSize', label: 'Type Size', control: 'number', defaultValue: 12, min: 10, max: 16, step: 1, unit: 'px' },
    ],
    layoutVariants: [],
  },
];
