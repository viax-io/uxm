#!/usr/bin/env node
// Diff every studio-registry state knob (hover / active / pressed / disabled)
// against the SCSS fallback that the compiled CSS actually ships.
//
// The defect class this guards (see .claude/memory/gotchas.md → "A per-state
// var whose fallback is the resting value ships a dead rule"): the studio
// previews registry defaultValues as inline vars, so a fallback that drifts
// from the registry — or repeats the resting look where the registry declares
// a distinct state value — passes every visual check in the workbench and
// only fails in a bare consumer. Eyeballing found 5 of the first 19 drifts;
// this script found all of them.
//
// Usage: node scripts/check-state-var-drift.mjs   (exits 1 on any drift)
import { readFileSync } from 'node:fs';
import { globSync } from 'node:fs';

const read = (p) => readFileSync(p, 'utf8');
const kebab = (k) => k.replace(/(?<!^)(?=[A-Z])/g, '-').toLowerCase();
// Normalise whitespace so a fallback that spans multiple lines (ButtonPrimary's
// color-mix hover) matches the same as a single-line one — the false-positive
// shape the gotchas entry warns about.
const squash = (s) => s.replace(/\s+/g, ' ').replace(/\(\s/g, '(').replace(/\s\)/g, ')').trim();

// 1. knob → var overrides from generate-css-mapping.ts. Ids are quoted only when
// they need it (`'input-text': {` but `checkbox: {`, `card: {`), so the quote is
// optional — matching quoted keys alone silently dropped every bare id and fell
// back to guessed names (`--uxm-card-background-color` for `--uxm-card-bg`).
//
// Comments are stripped FIRST, because `[^}]*` stops at the first `}` anywhere
// in the block — including one inside a comment. `editable-cell`'s block opens
// with a note mentioning `--uxm-editable-cell-{kebab(key)}`, whose brace cut the
// body off before a single mapping line, so all five of its knobs silently fell
// back to guessed names. That is the same silent-miss shape as the quoting bug
// above, which is why the count gate below now backs this parse.
const gcRaw = read('src/studio/persistence/generate-css-mapping.ts');
const gc = gcRaw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/.*$/gm, '$1');
const mapping = {};
for (const m of gc.matchAll(/^\s*'?([a-z0-9-]+)'?:\s*\{([^}]*)\}/gm)) {
  const entries = Object.fromEntries([...m[2].matchAll(/(\w+):\s*'(--[\w-]+)'/g)].map((e) => [e[1], e[2]]));
  if (Object.keys(entries).length) mapping[m[1]] = { ...(mapping[m[1]] ?? {}), ...entries };
}

// A parse miss here is invisible: an unmapped id just guesses `--uxm-<id>-<key>`,
// which usually looks plausible and reads nothing, so the knob is skipped at
// step 3 as "no CSS read" rather than reported. Count the top-level blocks in
// the raw source and insist every one of them came back with entries.
const declared = [...gcRaw.matchAll(/^ {2}'?([a-z0-9-]+)'?:\s*\{/gm)].map((m) => m[1]);
const missed = declared.filter((id) => !mapping[id]);
if (missed.length) {
  console.error(
    `MAPPING PARSE: ${missed.length} of ${declared.length} blocks in generate-css-mapping.ts ` +
      `yielded no entries, so their knobs fall back to guessed var names: ${missed.join(', ')}`,
  );
  process.exit(1);
}

// 2. registry state knobs
const registryFiles = globSync('src/studio/lib/registry/**/*.ts');
const knobs = [];
for (const f of registryFiles) {
  const src = read(f);
  const ids = [...src.matchAll(/id:\s*'([a-z0-9-]+)'/g)].map((m) => ({ cid: m[1], at: m.index + m[0].length }));
  ids.forEach(({ cid, at }, i) => {
    const block = src.slice(at, ids[i + 1] ? ids[i + 1].at - 20 : src.length);
    for (const km of block.matchAll(/key:\s*'(\w+)'[^}]*?defaultValue:\s*(?:'([^']*)'|([\d.]+))[^}]*?state:\s*'(hover|active|pressed|disabled)'/g)) {
      const [whole, key, strDefault, numDefault] = km;
      const control = /control:\s*'(\w+)'/.exec(whole)?.[1];
      knobs.push({ cid, key, def: strDefault ?? numDefault, control });
    }
  });
}

// 3. compare against every SCSS fallback
const scss = globSync('src/ui/**/*.scss').map((f) => ({ f, text: squash(read(f)) }));
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
let drift = 0;
for (const { cid, key, def, control } of knobs) {
  const cssVar = mapping[cid]?.[key] ?? `--uxm-${cid}-${kebab(key)}`;
  // Delimited, not a prefix match: `var(--uxm-x-bg` must not count a read of
  // `--uxm-x-bg-hover` as a read of `--uxm-x-bg`.
  const readsVar = new RegExp(`var\\(${escape(cssVar)}[,)]`);
  const reads = scss.filter(({ text }) => readsVar.test(text));
  if (reads.length === 0) continue; // knob has no CSS read — a different defect class (dead emitted var)
  // A text knob whose empty default means "unset" (a whole `box-shadow`):
  // Studio never saves it and the preview leaves the variable off, so the
  // canvas and every app paint the same fallback, whatever it is. Only text
  // knobs: an empty colour or number default would still be drift.
  if (def === '' && control === 'text') continue;
  // Numeric knobs are emitted with a px suffix by generate-css, so a CSS
  // fallback of `2px` against a registry default of `2` is agreement, not drift.
  // Legacy-alias chains — var(--uxm-x-new, var(--uxm-x-old, <token>)) — are
  // agreement too when the INNERMOST token matches the registry default: the
  // middle var is an unset alias hook, so the final token is what paints. The
  // global `--font-weight-strong` / `--font-weight-medium` are the same kind of
  // hook (undeclared by the library), so they may sit in the chain too.
  const defs = [squash(def)];
  if (/^[\d.]+$/.test(def)) defs.push(`${def}px`);
  const pattern = new RegExp(
    `var\\(${escape(cssVar)}, (?:var\\(--(?:uxm-[\\w-]+|font-weight-(?:strong|medium)), )*(?:${defs.map(escape).join('|')})\\)+`,
  );
  if (!reads.some(({ text }) => pattern.test(text))) {
    drift += 1;
    console.error(`DRIFT ${cid}.${key}: registry says ${def}; no SCSS reads var(${cssVar}, ${defs[0]}) (${reads.map((r) => r.f).join(', ')})`);
  }
}
// eslint-disable-next-line no-console -- CLI summary line; this IS the program's output
console.log(drift === 0 ? 'OK — zero state-knob drift' : `${drift} drifting declaration(s)`);
process.exit(drift === 0 ? 0 : 1);
