/**
 * Whether a colour knob's value is "None": `transparent`, which the picker
 * writes, or `none`, which saves made before it carry. `none` is no colour
 * value, so in a colour property it made the declaration invalid and the
 * property fell back to `currentColor` (a border drawn in the text colour).
 */
export function isNoneColor(value: unknown): boolean {
  return typeof value === 'string' && /^(?:none|transparent)$/i.test(value.trim());
}
