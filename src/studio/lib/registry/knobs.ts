import type { LayoutVariant, StyleProperty } from '../types';

/**
 * Knob-group factories for registry entries that repeat the same knobs with
 * different defaults. Each returns plain `StyleProperty` objects, so the studio,
 * `i18n:extract` (which bundles the registry and walks the real objects) and
 * `check:knob-defaults` see exactly what a hand-written entry would give them.
 * A knob that is unique to one component stays written out at its entry.
 */

type InteractionState = 'default' | 'hover' | 'active';

/** The State variant the interactive families share (Default / Hover / Pressed / Focus / Disabled). */
export const STATE_VARIANT: LayoutVariant = {
  key: 'state',
  label: 'State',
  options: [
    { value: 'default', label: 'Default' },
    { value: 'hover', label: 'Hover' },
    { value: 'active', label: 'Pressed' },
    { value: 'focus', label: 'Focus' },
    { value: 'disabled', label: 'Disabled' },
  ],
  defaultValue: 'default',
};

/**
 * One state's colour knobs in the States section: Background, the content
 * colour (`Text Color`, or `Icon Color` for an icon-only atom) and, when given,
 * Border Color. Keys follow the atom's vars: `backgroundColor` / `color` /
 * `borderColor` for Default, `hover…` / `active…` prefixed otherwise.
 */
export function stateColorKnobs(
  state: InteractionState,
  defaults: { background: string; color: string; border?: string },
  colorLabel: 'Text Color' | 'Icon Color' = 'Text Color',
): StyleProperty[] {
  const key = (name: string) => (state === 'default' ? name : `${state}${name[0].toUpperCase()}${name.slice(1)}`);
  const showWhen = { state };
  const knobs: StyleProperty[] = [
    { key: key('backgroundColor'), label: 'Background', control: 'color', defaultValue: defaults.background, section: 'states', showWhen },
    { key: key('color'), label: colorLabel, control: 'color', defaultValue: defaults.color, section: 'states', showWhen },
  ];
  if (defaults.border != null) {
    knobs.push({ key: key('borderColor'), label: 'Border Color', control: 'color', defaultValue: defaults.border, section: 'states', showWhen });
  }
  return knobs;
}

/**
 * The Focus state's knobs: Ring Color, then (unless `ring: false`) Ring Width
 * and Ring Offset, then the focused content colour. A negative offset draws
 * the ring inside the control (an inset ring).
 */
export function focusKnobs(
  defaults: { ringColor: string; color: string },
  { ring = true, colorLabel = 'Text Color' }: { ring?: boolean; colorLabel?: 'Text Color' | 'Icon Color' } = {},
): StyleProperty[] {
  const showWhen = { state: 'focus' };
  return [
    { key: 'focusRingColor', label: 'Ring Color', control: 'color', defaultValue: defaults.ringColor, section: 'states', showWhen },
    ...(ring
      ? ([
          { key: 'focusRingWidth', label: 'Ring Width', control: 'number', defaultValue: 2, min: 1, max: 4, step: 1, unit: 'px', section: 'states', showWhen },
          { key: 'focusRingOffset', label: 'Ring Offset', control: 'number', defaultValue: 2, min: -4, max: 6, step: 1, unit: 'px', section: 'states', showWhen },
        ] satisfies StyleProperty[])
      : []),
    { key: 'focusColor', label: colorLabel, control: 'color', defaultValue: defaults.color, section: 'states', showWhen },
  ];
}

/** The Disabled state's knobs: Opacity (0.4 by default) and the dimmed content colour. */
export function disabledKnobs(color: string, colorLabel: 'Text Color' | 'Icon Color' = 'Text Color'): StyleProperty[] {
  const showWhen = { state: 'disabled' };
  return [
    { key: 'disabledOpacity', label: 'Opacity', control: 'slider', defaultValue: 0.4, min: 0.1, max: 1, step: 0.05, section: 'states', showWhen },
    { key: 'disabledColor', label: colorLabel, control: 'color', defaultValue: color, section: 'states', showWhen },
  ];
}

/** A label's type knobs: Font Weight (follows the brand), Text Transform, Letter Spacing, Label Wrapping. */
export function labelTypeKnobs(fontWeight: '400' | '500' | '600' | '700'): StyleProperty[] {
  return [
    { key: 'fontWeight', label: 'Font Weight', control: 'select', defaultValue: fontWeight, followsBrand: true, options: ['400', '500', '600', '700'] },
    { key: 'textTransform', label: 'Text Transform', control: 'select', defaultValue: 'none', options: ['none', 'uppercase', 'capitalize', 'lowercase'] },
    { key: 'letterSpacing', label: 'Letter Spacing', control: 'number', defaultValue: 0, min: -0.05, max: 0.2, step: 0.01, unit: 'em' },
    { key: 'whiteSpace', label: 'Label Wrapping', control: 'select', defaultValue: 'inherit', options: ['inherit', 'normal', 'nowrap'] },
  ];
}

/**
 * The input family's shared knobs — the field's colours per state, its focus
 * ring, disabled opacity, error message and box size — with the label, control,
 * range, section and state each takes in every field that has it. Only the
 * default differs from field to field.
 */
const FIELD_KNOBS = {
  backgroundColor: { label: 'Background', control: 'color', section: 'fieldColors', showWhen: { state: 'default' } },
  borderColor: { label: 'Border', control: 'color', section: 'fieldColors', showWhen: { state: 'default' } },
  color: { label: 'Text', control: 'color', section: 'fieldColors', showWhen: { state: 'default' } },
  placeholderColor: { label: 'Placeholder', control: 'color', section: 'fieldColors', showWhen: { state: 'default' } },
  hoverBg: { label: 'Background', control: 'color', section: 'fieldColors', showWhen: { state: 'hover' } },
  hoverBorder: { label: 'Border', control: 'color', section: 'fieldColors', showWhen: { state: 'hover' } },
  focusBorder: { label: 'Border', control: 'color', section: 'fieldColors', showWhen: { state: 'focus' } },
  focusRing: { label: 'Ring', control: 'color', section: 'focusState', showWhen: { state: 'focus' } },
  // A negative offset draws the ring inside the border (an inset ring).
  focusRingWidth: { label: 'Ring Width', control: 'number', min: 1, max: 4, step: 1, unit: 'px', section: 'focusState', showWhen: { state: 'focus' } },
  focusRingOffset: { label: 'Ring Offset', control: 'number', min: -4, max: 6, step: 1, unit: 'px', section: 'focusState', showWhen: { state: 'focus' } },
  disabledBg: { label: 'Background', control: 'color', section: 'fieldColors', showWhen: { state: 'disabled' } },
  disabledBorder: { label: 'Border', control: 'color', section: 'fieldColors', showWhen: { state: 'disabled' } },
  disabledColor: { label: 'Text', control: 'color', section: 'fieldColors', showWhen: { state: 'disabled' } },
  disabledOpacity: { label: 'Opacity', control: 'slider', min: 0.1, max: 1, step: 0.05, section: 'disabledState', showWhen: { state: 'disabled' } },
  errorBg: { label: 'Background', control: 'color', section: 'fieldColors', showWhen: { state: 'error' } },
  errorBorder: { label: 'Border', control: 'color', section: 'fieldColors', showWhen: { state: 'error' } },
  errorColor: { label: 'Message', control: 'color', section: 'errorState', showWhen: { state: 'error' } },
  errorMessageSize: { label: 'Message Size', control: 'number', min: 10, max: 16, step: 1, unit: 'px', section: 'errorState', showWhen: { state: 'error' } },
  paddingX: { label: 'Padding X', control: 'number', min: 4, max: 24, step: 2, unit: 'px' },
  paddingY: { label: 'Padding Y', control: 'number', min: 4, max: 20, step: 2, unit: 'px' },
  fontSize: { label: 'Font Size', control: 'number', min: 10, max: 20, step: 1, unit: 'px' },
} satisfies Record<string, Omit<StyleProperty, 'key' | 'defaultValue'>>;

export type FieldKnobKey = keyof typeof FIELD_KNOBS;

/**
 * Input-family knobs from their defaults, in the order given:
 * `fieldKnobs({ backgroundColor: 'var(--color-card)', hoverBorder: 'var(--color-accent)' })`.
 * A field whose knob differs in label or range writes that knob out instead.
 */
export function fieldKnobs(defaults: Partial<Record<FieldKnobKey, string | number>>): StyleProperty[] {
  return (Object.entries(defaults) as [FieldKnobKey, string | number][]).map(([key, defaultValue]) => {
    const { label, control, ...rest } = FIELD_KNOBS[key];
    return { key, label, control, defaultValue, ...rest, ...('showWhen' in rest ? { showWhen: { ...rest.showWhen } } : {}) } as StyleProperty;
  });
}
