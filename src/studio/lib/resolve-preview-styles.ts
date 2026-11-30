import type { ComponentDef } from './types';

export type PreviewStyleMap = Record<string, string | number | boolean>;

/**
 * The knob values a preview receives: each override, else the registry
 * default.
 *
 * A knob marked `followsBrand` is left out while it is untouched (no override,
 * or one equal to its default). Its stylesheet fallback is a brand token
 * (`--font-weight-strong`, `--type-body-line-height`, …), and Studio never
 * saves a value equal to the default, so an app follows the brand there.
 * Projecting the default would pin the canvas to the number instead, and a
 * brand that changes the token would look inert on the canvas only.
 *
 * Left out, not set to `undefined`: several previews project every entry of
 * the map (`Object.entries(styles)`), and an absent key projects nothing.
 */
export function resolvePreviewStyles(def: ComponentDef, overrides: Record<string, unknown>): PreviewStyleMap {
  const styles: PreviewStyleMap = {};
  for (const prop of def.styleProperties) {
    const override = overrides[prop.key] as string | number | boolean | undefined;
    const untouched = override === undefined || String(override) === String(prop.defaultValue);
    if (prop.followsBrand && untouched) continue;
    styles[prop.key] = override ?? prop.defaultValue;
  }
  return styles;
}
