#!/usr/bin/env node
// Every Studio knob against the component it styles, through the real save path.
//
// For each registry knob the default value is run through `generateOverridesCss`
// (exactly what a save writes, and where), then the compiled `src/ui` styles
// are searched for what reads it. Two things must hold:
//
//   1. THE SAVE REACHES THE COMPONENT. The variable a save writes is read by a
//      stylesheet (or projected inline by a component), and a bare property it
//      writes is one the component's root rule actually sets. Otherwise the
//      preview, which projects the variable the CSS reads, changes the canvas
//      while the app never changes (RadioGroup's card knobs saved
//      `--uxm-radio-group-card-*` while the CSS read `--uxm-radio-card-*`).
//   2. THE DEFAULT IS THE CSS DEFAULT. Studio never saves a value equal to the
//      knob's default, so an untouched knob renders the stylesheet fallback in
//      every app. A different registry default makes the canvas show what no
//      app renders (Timeline Entry's 8px dot against the 12px every app drew).
//      A `followsBrand` knob is compared with its brand token's own default.
//
// Exceptions live in ALLOWED below, each with its reason. An entry that no
// longer fails is reported too, so the list can't outlive its reason.
//
// Usage: node scripts/check-knob-defaults.mjs   (exits 1 on any finding)
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

import * as sass from 'sass';

import { readDataModule } from './_i18n-shared.mjs';

/** `id.key` → why the knob may break a rule above. */
const ALLOWED = {
  // ── The CSS default has no knob value; the preview leaves the variable unset
  //    at the default, so the canvas runs the same fallback an app does. ──
  'timeline-entry.contentPadding': 'CSS default is `6px 12px`; the preview omits it at the default',
  'stat-card.padding': 'CSS default is `16px 20px`; the preview omits it at the default',
  'data-table.sortIconColor': 'CSS default is `currentColor`; the preview omits it at the default',
  'app-top-bar.brandColor': 'CSS default is `inherit`; the preview omits it at the default',
  'icon.color': 'CSS default is `inherit`; the preview omits it at the default',
  'data-table.rowHeight': 'CSS default is `auto` (0 = unset); the preview omits it at the default',
  'input-text.borderBottomWidth': '0 = same as Border Width (CSS falls back to it); the preview omits it at the default',
  'textarea.borderBottomWidth': '0 = same as Border Width (CSS falls back to it); the preview omits it at the default',
  'select-dropdown.borderBottomWidth': '0 = same as Border Width (CSS falls back to it); the preview omits it at the default',
  'editable-cell.smallFontSize': '`inherit` and the CSS `1em` are the same font size',
  'lifecycle-group-box.targetColor': '`--color-drop-target` is itself `var(--color-accent)` in tokens.css',
  // ── The CSS default mixes the same colour from the `--shadow-ink` token, so a
  //    theme's ink (a flat theme's `transparent`) reaches it; the preview omits
  //    the knob at the default, so the canvas follows the theme too. ──
  'menu.shadowColor': 'CSS default is `color-mix(--shadow-ink 10%)`, the same rgba(0,0,0,.10); the preview omits it at the default',
  'listbox.shadowColor': 'CSS default is `color-mix(--shadow-ink 10%)`, the same rgba(0,0,0,.10); the preview omits it at the default',
  'calendar.shadowColor': 'CSS default is `color-mix(--shadow-ink 12%)`, the same rgba(0,0,0,.12); the preview omits it at the default',
  'bulk-action-bar.shadowColor': 'CSS default is `color-mix(--shadow-ink 16%)`, the same rgba(0,0,0,.16); the preview omits it at the default',
  // ── Deliberate. ──
  'timeline-entry.dotColor': 'a11y: the Studio default is accent-bold on purpose (see the TimelineEntry README)',
};

// ── Sources ──────────────────────────────────────────────────────────────────
const UI = path.resolve('src/ui');
function walk(dir, test) {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? walk(p, test) : test(p) ? [p] : [];
  });
}
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');
const css = walk(UI, (p) => p.endsWith('.scss'))
  .map((p) => stripComments(sass.compile(p, { style: 'expanded', sourceMap: false, charset: false }).css))
  .join('\n');
// Variables a component projects inline (IconTile bridges, list-item styles).
const inline = walk(UI, (p) => /\.tsx?$/.test(p) && !p.endsWith('-preview.tsx'))
  .map((p) => readFileSync(p, 'utf8'))
  .join('\n');

const { registry } = await readDataModule('src/studio/lib/registry/index.ts', 'registry');
const { generateOverridesCss } = await readDataModule('src/studio/persistence/generate-css.ts', 'generateCss');

// ── Reading values ───────────────────────────────────────────────────────────
/** Every `var(<name>[, fallback])` in `src`, parentheses balanced; null = no fallback. */
function reads(src, name) {
  const out = [];
  const re = new RegExp(`var\\(\\s*${name.replace(/[-]/g, '\\-')}\\s*([,)])`, 'g');
  for (let m; (m = re.exec(src)); ) {
    if (m[1] === ')') { out.push(null); continue; }
    let depth = 1;
    let i = m.index + m[0].length;
    const start = i;
    for (; i < src.length && depth > 0; i++) {
      if (src[i] === '(') depth++;
      else if (src[i] === ')') depth--;
    }
    out.push(src.slice(start, i - 1).trim());
  }
  return out;
}
/** First declared value of a private pipe (`--_uxm-*`), e.g. EmptyState's. */
const pipe = (name) => css.match(new RegExp(`${name.replace(/[-]/g, '\\-')}:\\s*([^;]+);`))?.[1].trim();
/** Follows `--uxm-*` alias links and private pipes to the value an untouched knob paints. */
function settle(value, brandToken = false, seen = new Set()) {
  if (value == null) return value;
  const v = value.trim();
  const alias = v.match(/^var\(\s*(--uxm-[\w-]+)\s*(?:,([\s\S]*))?\)$/);
  if (alias && !seen.has(alias[1])) {
    seen.add(alias[1]);
    return alias[2] === undefined ? null : settle(alias[2], brandToken, seen);
  }
  const priv = v.match(/^var\(\s*(--_uxm-[\w-]+)\s*\)$/);
  if (priv) return settle(pipe(priv[1]), brandToken, seen);
  // A followsBrand knob's default is the brand token's own default; a token
  // with none (the heading case and tracking) is unset, so it inherits.
  const token = v.match(/^var\(\s*--(?:font-weight-|type-|brand-)[\w-]+\s*(?:,([\s\S]*))?\)$/);
  if (brandToken && token) return token[1] === undefined ? null : settle(token[1], brandToken, seen);
  // Private pipes inside an expression, then a plain `calc(Apx ± Bpx)`.
  const inlined = v.replace(/var\(\s*(--_uxm-[\w-]+)\s*\)/g, (_, name) => settle(pipe(name), brandToken, new Set(seen)) ?? _);
  const sum = inlined.match(/^calc\((-?[\d.]+)px\s*([+-])\s*(-?[\d.]+)px\)$/);
  if (sum) return `${sum[2] === '+' ? +sum[1] + +sum[3] : +sum[1] - +sum[3]}px`;
  return inlined;
}
const norm = (v) => v == null ? v : String(v)
  .replace(/\s+/g, ' ').replace(/\s*,\s*/g, ',').replace(/\(\s/g, '(').replace(/\s\)/g, ')').trim()
  // A token's own fallback doesn't change which token it is.
  .replace(/^var\((--color-[\w-]+),[\s\S]*\)$/, 'var($1)')
  .replace(/^(-?\d*\.?\d+)rem$/, (_, n) => `${parseFloat(n) * 16}px`)
  .replace(/(^|[ (,])(-?)0\./g, '$1$2.')
  .replace(/(\.\d*?[1-9])0+\b/g, '$1').replace(/\.0+\b/g, '')
  .replace(/(^|[ (,])\.?0+(px|em|rem)\b/g, '$10')
  // SVG lengths and letter spacing: `1.5px` is `1.5`, `0` is `normal`.
  .replace(/^(-?\d*\.?\d+)px$/, '$1')
  .replace(/^normal$/, '0');
function rootDecls(selector, prop) {
  const sel = selector.replace(/[.-]/g, (c) => `\\${c}`);
  const re = new RegExp(`(?:^|})\\s*${sel}\\s*\\{([^}]*)\\}`, 'g');
  const out = [];
  for (let m; (m = re.exec(css)); ) {
    for (const d of m[1].split(';')) {
      const [k, ...v] = d.split(':');
      if (k?.trim() === prop) out.push(v.join(':').trim());
    }
  }
  return out;
}

// ── The check ────────────────────────────────────────────────────────────────
const findings = [];
const stillNeeded = new Set();
let knobs = 0;
for (const def of registry) {
  // Studio-only demos (a login page, a form) style no single component.
  if (!css.includes(`.uxm-${def.id}`) && !readdirSync(UI).includes(def.id)) continue;
  for (const p of def.styleProperties ?? []) {
    if (p.defaultValue === undefined || p.defaultValue === '') continue;
    // A canvas control (a prop, demo content): a save writes no CSS for it.
    if (p.previewOnly) continue;
    knobs++;
    const id = `${def.id}.${p.key}`;
    const fail = (msg) => (ALLOWED[id] ? stillNeeded.add(id) : findings.push(`${id}: ${msg}`));
    const out = generateOverridesCss({ [def.id]: { [p.key]: p.defaultValue } }, {});
    const decls = [...out.matchAll(/^\s+([\w-]+):\s*([^;]+);/gm)]
      .filter(([, k]) => !/^--(brand|type|font)-/.test(k))
      .map(([, k, v]) => [k, v.trim()]);
    for (const [prop, saved] of decls) {
      if (prop.startsWith('--')) {
        const found = reads(css, prop);
        if (!found.length) {
          if (reads(inline, prop).length || inline.includes(`'${prop}'`)) continue;
          fail(`saves ${prop}, which no stylesheet reads`);
          continue;
        }
        const defaults = [...new Set(found.map((f) => norm(settle(f, p.followsBrand))))];
        // Read with no fallback anywhere: unset means inherit, by design.
        if (defaults.every((d) => d == null)) continue;
        // Several fallbacks (per size or state): the default must be one of them.
        if (!defaults.includes(norm(saved))) fail(`default ${saved}, CSS default ${defaults.map((d) => d ?? '(none)').join(' | ')}`);
      } else {
        const selector = `.uxm-${def.id}`;
        const set = rootDecls(selector, prop).map((v) => norm(settle(v, p.followsBrand)));
        if (!set.length) fail(`saves a bare \`${prop}\` on ${selector}, whose rule never sets it`);
        else if (!set.includes(norm(saved))) fail(`default ${saved}, CSS sets ${set.join(' | ')}`);
      }
    }
  }
}

const stale = Object.keys(ALLOWED).filter((id) => !stillNeeded.has(id));
if (findings.length || stale.length) {
  for (const f of findings) console.error(`✗ ${f}`);
  for (const id of stale) console.error(`✗ ${id}: allowed in check-knob-defaults.mjs, but no longer fails — remove it`);
  console.error(`\n${findings.length} knob(s) where the Studio and the component disagree, ${stale.length} stale exception(s).`);
  process.exit(1);
}
process.stdout.write(`OK — ${knobs} Studio knobs reach their component with its CSS default; ${Object.keys(ALLOWED).length} documented exceptions\n`);
