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
