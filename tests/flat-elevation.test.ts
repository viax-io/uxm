import { globSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import postcss from 'postcss';
import * as sass from 'sass';
import { describe, expect, it } from 'vitest';

import { flatShadowTokens, shadowTokens } from '@/tokens';

/**
 * A theme with no shadows reaches every atom.
 *
 * A theme goes flat through the token layer alone: `flatShadowTokens()` (what
 * Brand Settings' "Remove shadows" writes into `brand.tokens`) sets every
 * whole `--shadow-*` to `none` and every shadow colour to `transparent`. That
 * only works while each elevation shadow an atom paints resolves through those
 * tokens. SideFlexpane, Modal and Toast already did; Menu, Listbox, Calendar,
 * BulkActionBar and DataTable's scroll seam painted a literal `rgba()` colour,
 * so a "flat" modo still had floating dropdowns.
 *
 * So: every `box-shadow` and `drop-shadow()` in the compiled `src/ui` sheets
 * is resolved with every `--uxm-*` knob unset (a theme sets no per-component
 * value) and the flat token set in place. What remains must be `none`, an
 * invisible colour, or not a shadow at all: a `0 0 0 Npx` focus/selection
 * ring or an `inset` bar. A shadow drawn as a gradient (a colour fading to
 * `transparent`, like DataTable's scroll edge) must resolve to `transparent`
 * as well.
 */
const UI_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../src/ui');

/** Colour-to-`transparent` gradients that are not shadows, by selector. */
const NOT_A_SHADOW: Record<string, string> = {
  '.uxm-color-input__saturation': 'the colour picker\'s brightness plane (black fading up over the hue)',
};

type Decl = { file: string; selector: string; prop: string; value: string; local: Map<string, string> };
type Kind = 'shadow' | 'gradient';

/**
 * An internal default an atom declares on one rule and reads from another on
 * the same element (Card's `--uxm-card-shadow-default`, set by `--shadow` and
 * read again by the hover rule). Public `--uxm-*` knobs are never declared by
 * the atom that reads them, so this only ever finds internals.
 */
const internals = new Map<string, string>();

function decls(kind: Kind): Decl[] {
  const out: Decl[] = [];
  // Every stylesheet at any depth; partials (`_*.scss`) are compiled through
  // the files that use them.
  for (const file of globSync('**/*.scss', { cwd: UI_DIR }).filter((f) => !/(^|\/)_[^/]*$/.test(f))) {
    postcss.parse(sass.compile(resolve(UI_DIR, file)).css).walkRules((rule) => {
      const local = new Map<string, string>();
      rule.walkDecls((d) => {
        if (!d.prop.startsWith('--')) return;
        local.set(d.prop, d.value);
        if (!internals.has(d.prop)) internals.set(d.prop, d.value);
      });
      rule.walkDecls((d) => {
        const wanted = kind === 'shadow'
          ? d.prop === 'box-shadow' || (d.prop === 'filter' && d.value.includes('drop-shadow('))
          : /^background(-image)?$/.test(d.prop) && d.value.includes('linear-gradient(');
        if (wanted) {
          out.push({ file, selector: rule.selector, prop: d.prop, value: d.value, local });
        }
      });
    });
  }
  return out;
}

/** The argument list of the call opening at `open` (the index of its `(`). */
function args(src: string, open: number): { inner: string; end: number } {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    if (src[i] === '(') depth++;
    else if (src[i] === ')' && --depth === 0) return { inner: src.slice(open + 1, i), end: i + 1 };
  }
  throw new Error(`unbalanced: ${src}`);
}

/** Split on commas outside parentheses. */
function topLevel(src: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < src.length; i++) {
    if (src[i] === '(') depth++;
    else if (src[i] === ')') depth--;
    else if (src[i] === ',' && depth === 0) { parts.push(src.slice(start, i)); start = i + 1; }
  }
  parts.push(src.slice(start));
  return parts.map((p) => p.trim());
}

/** Substitute every `var()`: same rule's declaration, the theme, the fallback, then an internal. */
function resolveVars(value: string, local: Map<string, string>, theme: Record<string, string>, depth = 0): string {
  if (depth > 20) throw new Error(`var() cycle in ${value}`);
  let out = '';
  let i = 0;
  for (let at = value.indexOf('var(', i); at !== -1; at = value.indexOf('var(', i)) {
    out += value.slice(i, at);
    const { inner, end } = args(value, at + 3);
    const [name, ...rest] = topLevel(inner);
    const fallback = rest.length ? inner.slice(inner.indexOf(',') + 1).trim() : undefined;
    const found = local.get(name) ?? theme[name] ?? fallback ?? internals.get(name);
    out += found === undefined ? 'UNRESOLVED' : resolveVars(found, local, theme, depth + 1);
    i = end;
  }
  return out + value.slice(i);
}

/** Whether one resolved shadow layer still paints elevation. */
function isElevation(layer: string): boolean {
  const v = layer.trim();
  if (v === 'none' || v === '') return false;
  if (/\binset\b/.test(v)) return false; // a bar or rail drawn inside the box
  // A ring: no offset or blur and a narrow spread. A wide spread would be a
  // halo standing off the surface, which is elevation.
  const ring = /^0(?:px)? 0(?:px)? 0(?:px)? ([\d.]+)px\b/.exec(v);
  if (ring && Number(ring[1]) <= 4) return false;
  // An invisible colour: `transparent`, or ink mixed from `transparent`.
  const colour = v.replace(/^(-?[\d.]+(px)?\s+){2,4}/, '');
  return !INVISIBLE.test(colour);
}

const INVISIBLE = /^(transparent|color-mix\(in srgb, transparent [\d.]+%, transparent\))$/;

/** Gradients that fade one colour to `transparent`: a soft edge shadow. */
function fades(theme: Record<string, string>): string[] {
  const found: string[] = [];
  for (const d of decls('gradient')) {
    if (Object.keys(NOT_A_SHADOW).some((sel) => d.selector.includes(sel))) continue;
    const value = resolveVars(d.value, d.local, theme);
    for (const m of value.matchAll(/linear-gradient\(/g)) {
      const parts = topLevel(args(value, m.index + 'linear-gradient'.length).inner);
      const stops = /^(to |-?[\d.]+deg)/.test(parts[0]) ? parts.slice(1) : parts;
      if (stops.length === 2 && stops[1] === 'transparent' && !INVISIBLE.test(stops[0])) {
        found.push(`${d.file} ${d.selector} { ${d.prop}: ${stops.join(', ')} }`);
      }
    }
  }
  return found;
}

function elevations(theme: Record<string, string>): string[] {
  const found: string[] = [];
  for (const d of decls('shadow')) {
    let value = resolveVars(d.value, d.local, theme);
    if (d.prop === 'filter') {
      value = [...value.matchAll(/drop-shadow\(/g)]
        .map((m) => args(value, m.index + 'drop-shadow'.length).inner)
        .join(', ');
    }
    for (const layer of topLevel(value)) {
      if (isElevation(layer)) {
        found.push(`${d.file} ${d.selector} { ${d.prop}: ${layer} }`);
      }
    }
  }
  return found;
}

// tokens.css's alias, so atoms reading `--shadow-modal` follow `--shadow-2xl`.
const ALIASES = { '--shadow-modal': 'var(--shadow-2xl)' };
const lightTheme = Object.fromEntries(shadowTokens.map((t) => [t.cssVar, t.light]));

describe('flatShadowTokens', () => {
  it('sets every whole shadow to none and every shadow colour to transparent', () => {
    const flat = flatShadowTokens();
    expect(Object.keys(flat).sort()).toEqual(shadowTokens.map((t) => t.cssVar).sort());
    expect(flat['--shadow-xl']).toBe('none');
    expect(flat['--shadow-card-color']).toBe('transparent');
    expect(flat['--shadow-ink']).toBe('transparent');
  });

  it('leaves no elevation shadow in any atom', () => {
    expect(elevations({ ...ALIASES, ...flatShadowTokens() })).toEqual([]);
  });

  it('leaves no shadow drawn as a gradient either', () => {
    expect(fades({ ...ALIASES, ...flatShadowTokens() })).toEqual([]);
  });

  it('is a real check: the default tokens do paint elevation', () => {
    const shadows = elevations({ ...ALIASES, ...lightTheme });
    for (const atom of ['side-flexpane', 'modal', 'toast', 'menu', 'listbox', 'calendar', 'bulk-action-bar', 'data-table']) {
      expect(shadows.some((s) => s.startsWith(`${atom}/`)), atom).toBe(true);
    }
    // DataTable's seam among them, and its edge fade.
    expect(shadows.some((s) => s.includes('sticky-start') && s.includes(' 6px 0 6px '))).toBe(true);
    expect(fades({ ...ALIASES, ...lightTheme }).filter((s) => s.startsWith('data-table/'))).toHaveLength(2);
  });
});
