/**
 * Whether a colour knob's value is "None": `transparent`, which the picker
 * writes, or `none`, which saves made before it carry. `none` is no colour
 * value, so in a colour property it made the declaration invalid and the
 * property fell back to `currentColor` (a border drawn in the text colour).
 */
export function isNoneColor(value: unknown): boolean {
  return typeof value === 'string' && /^(?:none|transparent)$/i.test(value.trim());
}

/**
 * Whether a colour knob may be set to None: a border, background, fill, track
 * or rule colour, where "no colour" leaves the box itself in place. A text,
 * icon, dot or focus-ring colour may not: None there would hide the text, the
 * glyph or the focus indicator (WCAG 2.4.7) instead of styling it.
 *
 * Decided by the knob's key, because `generate-css` runs in apps without the
 * registry. tests/color-none.test.tsx pins the split for every registry knob.
 */
export function colorKnobTakesNone(key: string): boolean {
  return /(?:bg|bgcolor|background|backgroundcolor|border|bordercolor|track|trackcolor|fill|fillcolor|dividercolor|separatorcolor|linecolor)$/i.test(key);
}
