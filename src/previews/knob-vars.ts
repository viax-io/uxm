import type { PreviewProps } from './types';
import type { CSSProperties } from 'react';

const kebab = (key: string): string => key.replace(/([A-Z])/g, '-$1').toLowerCase();

/**
 * Project registry knobs onto an atom's `--uxm-<id>-<kebab(key)>` custom
 * properties, for a preview's wrapper `style`. Most of a preview's `buildVars`
 * is exactly this mapping; a var that deviates from it (another name, another
 * unit, a derived value) stays written out next to the call.
 *
 * - `raw` keys pass the knob value through unchanged (colours, weights, `none`…).
 * - `px` keys append `px` (lengths the registry stores as numbers).
 * - `em` keys append `em` (letter spacing).
 *
 * A knob with no value (a `followsBrand` knob the user hasn't touched is not
 * passed to the preview) sets no var, so the stylesheet's own fallback paints.
 *
 * Previews only: `src/ui` may import this module (see the layer zones in
 * `eslint.config.mjs`), but no atom's runtime code may.
 */
export function knobVars(
  id: string,
  styles: PreviewProps['styles'],
  { raw = [], px = [], em = [] }: { raw?: readonly string[]; px?: readonly string[]; em?: readonly string[] },
): CSSProperties {
  const out: Record<string, string | number | boolean> = {};
  for (const key of raw) {
    const value = styles[key];
    if (value != null) out[`--uxm-${id}-${kebab(key)}`] = value;
  }
  for (const [keys, unit] of [[px, 'px'], [em, 'em']] as const) {
    for (const key of keys) {
      const value = styles[key];
      if (value != null) out[`--uxm-${id}-${kebab(key)}`] = `${value}${unit}`;
    }
  }
  return out as CSSProperties;
}

/**
 * Project EVERY knob in `styles` onto `--uxm-<id>-<kebab(key)>`, by the value's
 * type: a boolean as `1` / `0`, a number as a length in `px` (or `em` / no unit
 * for the keys listed), anything else as its string. For previews whose
 * registry keys all map one-to-one onto the atom's vars.
 *
 * `omit` drops a knob before projection — a value the stylesheet must keep
 * painting from its own fallback (an empty text knob, a registry default that
 * stands in for a token). A knob with no value sets no var, as in `knobVars`.
 */
export function allKnobVars(
  id: string,
  styles: PreviewProps['styles'],
  {
    em = [],
    unitless = [],
    omit,
  }: {
    em?: readonly string[];
    unitless?: readonly string[];
    omit?: (key: string, value: PreviewProps['styles'][string]) => boolean;
  } = {},
): CSSProperties {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(styles)) {
    if (value == null || omit?.(key, value)) continue;
    const cssVar = `--uxm-${id}-${kebab(key)}`;
    if (typeof value === 'boolean') out[cssVar] = value ? '1' : '0';
    else if (typeof value === 'number') {
      out[cssVar] = `${value}${unitless.includes(key) ? '' : em.includes(key) ? 'em' : 'px'}`;
    } else out[cssVar] = String(value);
  }
  return out as CSSProperties;
}
