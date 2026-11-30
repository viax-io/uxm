import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { registry } from '@/studio/lib/registry';
import { resolvePreviewStyles } from '@/studio/lib/resolve-preview-styles';
import type { BrandConfig, ComponentDef } from '@/studio/lib/types';
import { generateOverridesCss } from '@/studio/persistence/generate-css';

/**
 * A knob whose stylesheet fallback is a brand token must not reach the preview
 * while untouched: Studio never saves a value equal to the default, so an app
 * follows the brand there, and a projected default pins the canvas to the
 * number. `followsBrand` marks those knobs; this file keeps the marks and the
 * stylesheets in step.
 */

const UI = resolve(process.cwd(), 'src/ui');
function scssFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? scssFiles(p) : p.endsWith('.scss') ? [p] : [];
  });
}
const scss = scssFiles(UI).map((f) => readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')).join('\n');

/** Every fallback the stylesheets give `var(<name>, …)`, parentheses balanced. */
function fallbacksOf(name: string): string[] {
  const out: string[] = [];
  const re = new RegExp(`var\\(\\s*${name}\\s*,`, 'g');
  let m: RegExpExecArray | null;
  while ((m = re.exec(scss))) {
    let depth = 1;
    let i = m.index + m[0].length;
    const start = i;
    for (; i < scss.length && depth > 0; i++) {
      if (scss[i] === '(') depth++;
      else if (scss[i] === ')') depth--;
    }
    out.push(scss.slice(start, i - 1).trim());
  }
  return out;
}

const BRAND_TOKEN = /^var\(\s*--(font-weight-|type-|brand-)/;

/** Follows a fallback through `var(--uxm-alias, …)` links (e.g. a renamed
 *  knob kept as an alias) to the first value that isn't one. */
function unalias(fallback: string): string {
  let f = fallback;
  for (let m = f.match(/^var\(\s*--uxm-[\w-]+\s*,([\s\S]*)\)$/); m; m = f.match(/^var\(\s*--uxm-[\w-]+\s*,([\s\S]*)\)$/)) {
    f = m[1].trim();
  }
  return f;
}

const brand = {} as BrandConfig;

/** The custom property a save writes for this knob, if it writes one. */
function savedVar(def: ComponentDef, key: string, value: string | number | boolean): string | undefined {
  const css = generateOverridesCss({ [def.id]: { [key]: value } }, brand);
  return css.match(/^\s+(--uxm-[\w-]+):/m)?.[1];
}

const knobs = registry.flatMap((def) => def.styleProperties.map((p) => ({ def, p })));

describe('followsBrand knobs', () => {
  it('marks every knob whose stylesheet fallback is a brand token, and only those', () => {
    const unmarked: string[] = [];
    const wrong: string[] = [];
    for (const { def, p } of knobs) {
      const name = savedVar(def, p.key, p.defaultValue);
      const brandFallback = !!name && fallbacksOf(name).some((f) => BRAND_TOKEN.test(unalias(f)));
      if (brandFallback && !p.followsBrand) unmarked.push(`${def.id}.${p.key}`);
      if (p.followsBrand && !brandFallback) wrong.push(`${def.id}.${p.key}`);
    }
    expect(unmarked, 'brand-token fallback, but not marked followsBrand').toEqual([]);
    expect(wrong, 'marked followsBrand, but no stylesheet fallback is a brand token').toEqual([]);
  });

  it('leaves an untouched followsBrand knob out of the preview styles', () => {
    const def = registry.find((d) => d.id === 'button-primary')!;
    expect(def.styleProperties.find((p) => p.key === 'fontWeight')?.followsBrand).toBe(true);

    expect(resolvePreviewStyles(def, {})).not.toHaveProperty('fontWeight');
    // An override equal to the default is untouched too, whatever its type.
    expect(resolvePreviewStyles(def, { fontWeight: '600' })).not.toHaveProperty('fontWeight');
    expect(resolvePreviewStyles(def, { fontWeight: 600 })).not.toHaveProperty('fontWeight');
    expect(resolvePreviewStyles(def, { fontWeight: '700' })).toHaveProperty('fontWeight', '700');
  });

  it('still passes every other knob, overridden or not', () => {
    const def = registry.find((d) => d.id === 'button-primary')!;
    const styles = resolvePreviewStyles(def, { borderRadius: 3 });
    expect(styles.borderRadius).toBe(3);
    for (const p of def.styleProperties.filter((q) => !q.followsBrand)) {
      expect(styles, p.key).toHaveProperty(p.key);
    }
  });
});
