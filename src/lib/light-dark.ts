/**
 * A colour knob with a value per theme is stored as CSS's own
 * `light-dark(<light>, <dark>)`: the theme file keeps one flat value per knob,
 * the generator writes it like any other, and the browser picks by the
 * element's `color-scheme` (which `tokens/index.css` sets from `data-theme`).
 */

/** The two halves of `light-dark(a, b)`, or `undefined` for any other value. */
export function splitLightDark(value: string | number | boolean | undefined): { light: string; dark: string } | undefined {
  if (typeof value !== 'string') return undefined;
  const v = value.trim();
  const m = /^light-dark\(([\s\S]*)\)$/i.exec(v);
  if (!m) return undefined;
  // The comma that separates the halves is the only one at depth 0: either
  // half may itself hold commas inside `rgba(…)`, `var(--x, …)` and the like.
  // Anything else (a third argument, unbalanced brackets) is not a pair.
  const inner = m[1];
  const commas: number[] = [];
  let depth = 0;
  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i];
    if (ch === '(') depth += 1;
    else if (ch === ')' && (depth -= 1) < 0) return undefined;
    else if (ch === ',' && depth === 0) commas.push(i);
  }
  if (depth !== 0 || commas.length !== 1) return undefined;
  const light = inner.slice(0, commas[0]).trim();
  const dark = inner.slice(commas[0] + 1).trim();
  return light && dark ? { light, dark } : undefined;
}

/**
 * `light-dark(light, dark)`. The picker's `none` sentinel is not a CSS colour,
 * so inside the function it is written as `transparent`, which is what the
 * renderers paint for `none` anyway.
 */
export function lightDark(light: string, dark: string): string {
  const css = (v: string) => (v === 'none' ? 'transparent' : v);
  return `light-dark(${css(light)}, ${css(dark)})`;
}
