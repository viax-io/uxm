import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { dataTableDef } from '@/studio/lib/registry/composite/data-table';
import { DataTable } from '@/ui';
import type { DataTableColumn, DataTableStackAt } from '@/ui';

import { compiledCss } from './compiled-css';

/**
 * `stackAt` moves the width at which rows reflow into stacked cards.
 *
 * It is a prop rather than a `--uxm-data-table-*` knob because a container
 * query will not read a custom property: `@container (max-width: var(--bp))`
 * parses, survives in `cssRules` with its `conditionText` intact, and then
 * never matches. Measured in Chrome, not assumed. So every threshold needs its
 * own `@container` block, and the prop's type has to be a closed set that
 * matches those blocks exactly — which is what the pairing test below pins.
 */
interface Row {
  id: string;
  name: string;
}

const ROWS: Row[] = [{ id: 'r1', name: 'Alpha' }];
const COLUMNS: DataTableColumn<Row>[] = [{ key: 'name', header: 'Name' }];

const rootOf = (c: HTMLElement) => c.querySelector('.uxm-data-table') as HTMLElement;
const table = (stackAt?: DataTableStackAt | false, className?: string) => (
  <DataTable rowKey={(r) => r.id} columns={COLUMNS} rows={ROWS} stackAt={stackAt} className={className} />
);

describe('DataTable stackAt', () => {
  it('emits no modifier at the default, so an unset table is untouched', () => {
    const { container } = render(table());
    expect(rootOf(container).className).not.toMatch(/--stack-/);
  });

  it('emits no modifier for an explicit 480 either', () => {
    // 480 is the stylesheet's UNCONDITIONAL threshold. A `--stack-480` class
    // would resolve its stacked rules at one extra class of specificity, so
    // `stackAt={480}` would quietly behave unlike every table that omits it.
    const { container } = render(table(480));
    expect(rootOf(container).className).not.toMatch(/--stack-/);
  });

  it.each([320, 640, 768, 960] as const)('emits exactly one modifier for %i', (bp) => {
    const { container } = render(table(bp));
    const cls = rootOf(container).className;
    expect(cls).toContain(`uxm-data-table--stack-${bp}`);
    expect(cls.match(/--stack-\d+/g)).toHaveLength(1);
  });

  it('emits the off modifier, and no width modifier, for false', () => {
    const { container } = render(table(false));
    const cls = rootOf(container).className;
    expect(cls).toContain('uxm-data-table--stack-off');
    expect(cls).not.toMatch(/--stack-\d+/);
  });

  it('leaves the other root modifiers and a consumer className alone', () => {
    const { container } = render(table(768, 'mine'));
    const cls = rootOf(container).className;
    expect(cls).toContain('uxm-data-table--default'); // density
    expect(cls).toContain('mine');
  });
});

describe('DataTable stackAt — the prop and the stylesheet agree', () => {
  // The DOM tests above prove a class is rendered. On their own they are the
  // repo's "emitted but unread" shape, and measurably so: renaming the SCSS
  // selector to `--stak-N`, or dropping any one `@include`, left every test in
  // this file and the two sibling data-table files green while the feature did
  // nothing. So these read the COMPILED css — what the browser resolves — and
  // check each preset's block actually contains the rules.
  const css = compiledCss('src/ui/data-table/data-table.scss');

  const strip = (src: string) =>
    src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
  const tsx = strip(
    readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../src/ui/data-table/data-table.tsx'), 'utf8'),
  );

  const declared = () => {
    const m = tsx.match(/export type DataTableStackAt =([^;]+);/);
    if (!m) throw new Error('DataTableStackAt union not found');
    return [...m[1].split('|').map((v) => Number(v.trim()))].sort((a, b) => a - b);
  };

  const queryFor = (bp: number) => `@container (max-width: ${bp}px)`;

  /** The text of one `@container (max-width: Npx)` block in the compiled css. */
  const blockFor = (bp: number) => {
    const at = css.indexOf(queryFor(bp));
    if (at < 0) return '';
    const end = css.indexOf('\n}', at);
    return css.slice(at, end < 0 ? undefined : end);
  };

  const OPT_IN = [320, 640, 768, 960] as const;

  it('reads a non-empty union (a silent zero would pass the checks below)', () => {
    expect(declared().length).toBeGreaterThan(1);
    expect(blockFor(480).length).toBeGreaterThan(200);
  });

  it('every value the prop accepts has a block, and every block has a value', () => {
    const inScss = [...OPT_IN, 480].sort((a, b) => a - b);
    expect(declared()).toEqual(inScss);
    for (const bp of OPT_IN) expect(blockFor(bp), `no @container block for ${bp}`).not.toBe('');
  });

  it.each(OPT_IN)("%i's block carries all three rule groups, keyed to its own class", (bp) => {
    const block = blockFor(bp);
    const sel = `.uxm-data-table--stack-${bp}`;
    // One signature rule per mixin. Dropping any single `@include` previously
    // left the whole suite green.
    expect(block, 'cards: the header must be hidden').toMatch(
      new RegExp(`\\${sel}[^{]*__head[^}]*display:\\s*none`),
    );
    expect(block, 'no-scroll: the arrows must go').toMatch(
      new RegExp(`\\${sel}[^{]*__scroll-arrow[^}]*display:\\s*none`),
    );
    expect(block, 'active rail: the row carries it, not the first cell').toMatch(
      new RegExp(`\\${sel}[^{]*__row--active\\s*\\{[^}]*box-shadow`),
    );
    // The `min-width: 481px` clip is a second hard-coded 480, and an inverted
    // one. A table stacked by `stackAt` sits above it, so it must opt back out
    // or stacked cells clip their focus ring (2.4.7).
    expect(block, 'the fixed-layout clip must be released').toMatch(
      new RegExp(`\\${sel}[^{]*--fixed[^}]*overflow:\\s*visible`),
    );
  });

  it.each(OPT_IN)('%i keys root modifiers COMPOUND, never as descendants', (bp) => {
    const sel = `uxm-data-table--stack-${bp}`;
    // `--compact`, `--scrolled-start` and friends live on the SAME element as
    // the stack class. Nested, they compile to descendants and can never match
    // — four such selectors shipped in the first version of this change.
    expect(css, 'a root modifier written as a descendant is a dead rule').not.toMatch(
      new RegExp(`\\.${sel} \\.uxm-data-table--`),
    );
    expect(css).toContain(`.${sel}.uxm-data-table--compact`);
    expect(css).toContain(`.${sel}.uxm-data-table--scrolled-start`);
  });

  it.each(OPT_IN)('%i comes after every base rule it overrides', (bp) => {
    // Most of the overrides tie or barely beat what they override — the sticky
    // reset, the shadow reset, the 480 blocks' own rules — so they win on
    // source order. Moved above the base rules, the block still compiles, still
    // carries every rule the test above looks for, and loses every tie.
    const at = css.indexOf(`@container (max-width: ${bp}px)`);
    expect(at, 'after the unconditional 480 blocks').toBeGreaterThan(
      css.lastIndexOf(queryFor(480)),
    );
    expect(at, 'after the fixed-layout clip it releases').toBeGreaterThan(
      css.indexOf('@container (min-width: 481px)'),
    );
    // And nothing but other presets after it: a base rule appended below the
    // presets would win the same ties from the other side.
    const tail = css.slice(css.indexOf(`@container (max-width: ${OPT_IN[0]}px)`));
    const topLevel = tail.match(/^\S[^\n]*\{/gm) ?? [];
    const preset = new RegExp(`^@container \\(max-width: (${OPT_IN.join('|')})px\\)`);
    expect(topLevel.filter((r) => !preset.test(r))).toEqual([]);
  });
});

describe('DataTable stackAt — off and 320 leave the 480 blocks', () => {
  // `false` and 320 must not stack at 480. The 480 rules leave them out by a
  // zero-specificity `:where()` gate, so their specificity contests are those of
  // bare selectors. It used to be a named container that off / 320 dropped, and
  // then a host that named the root container (Tailwind `@container/foo`,
  // `container: foo / inline-size`) silently lost the default stacking.
  // Comments stripped: the stylesheet's notes quote `stackAt={false}`, whose
  // braces would end a `[^}]*` match early.
  const css = compiledCss('src/ui/data-table/data-table.scss').replace(/\/\*[\s\S]*?\*\//g, '');
  const GATE = ':where(.uxm-data-table:not(.uxm-data-table--stack-off):not(.uxm-data-table--stack-320))';

  /** Every selector of every rule inside the three 480 blocks. */
  const selectors480 = () => {
    const out: string[] = [];
    let at = css.indexOf('@container (max-width: 480px)');
    while (at >= 0) {
      let depth = 0;
      let i = css.indexOf('{', at);
      let start = i + 1;
      for (; i < css.length; i++) {
        if (css[i] === '{') {
          if (depth === 1) out.push(...css.slice(start, i).split(',').map((s) => s.trim()));
          depth++;
        } else if (css[i] === '}') {
          depth--;
          if (depth === 0) break;
          start = i + 1;
        }
      }
      at = css.indexOf('@container (max-width: 480px)', i);
    }
    return out;
  };

  it('names no container, so a host may name it', () => {
    expect(css).not.toMatch(/container-name|container:\s/);
    expect(css).not.toMatch(/@container\s+[a-z]/);
  });

  it('has three 480 blocks, and every rule in them goes through the gate', () => {
    expect(css.split('@container (max-width: 480px)').length - 1).toBe(3);
    const sel = selectors480();
    expect(sel.length).toBeGreaterThan(30);
    // Through `own-table()`'s `:is()`, or straight on the root's own children.
    expect(sel.filter((s) => !s.startsWith(GATE) && !s.startsWith(`:is(${GATE}`))).toEqual([]);
  });

  it('a table that stays a table below 481px keeps the fixed-layout clip', () => {
    // The clip is gated on `min-width: 481px` for "while this is a table";
    // off is a table at every width and 320 down to 321px.
    expect(css).toMatch(/\.uxm-data-table--stack-off [^{]*--fixed[^}]*overflow:\s*hidden/);
    const at = css.indexOf('@container (min-width: 321px)');
    expect(at).toBeGreaterThan(-1);
    expect(css.slice(at, css.indexOf('\n}', at))).toMatch(/\.uxm-data-table--stack-320 [^{]*--fixed[^}]*overflow:\s*hidden/);
  });
});

describe('DataTable stackAt — the registry, the preview and the prop agree', () => {
  // A knob the studio offers and the preview never reads is this repo's
  // recurring defect: the panel looks like it works, the canvas does nothing,
  // and no gate notices. It has bitten the DataTable preview three times. The
  // variant is only reachable through two hand-written maps — the registry's
  // option list and the preview's `STACK_AT` — so pin both against the union.
  const read = (rel: string) =>
    readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '..', rel), 'utf8');

  const union = (() => {
    const m = read('src/ui/data-table/data-table.tsx').match(/export type DataTableStackAt =([^;]+);/);
    if (!m) throw new Error('DataTableStackAt union not found');
    return m[1].split('|').map((v) => Number(v.trim())).sort((a, b) => a - b);
  })();

  const variant = dataTableDef.layoutVariants.find((v) => v.key === 'stackAt');

  it('exposes stackAt as a layout variant', () => {
    // Without it the stacked-card layout is unreachable in the studio: the
    // canvas never narrows to 480px, so its knobs cannot be tuned at all.
    expect(variant, 'the studio registry must offer the stackAt variant').toBeDefined();
  });

  it('offers exactly the widths the prop accepts, plus off', () => {
    const values = (variant?.options ?? []).map((o) => (typeof o === 'string' ? o : o.value));
    expect(values).toContain('off');
    const offered = values.filter((v) => v !== 'off').map(Number).sort((a, b) => a - b);
    expect(offered).toEqual(union);
  });

  it('defaults to the width that emits no class', () => {
    expect(Number(variant?.defaultValue)).toBe(480);
  });

  it('is read by the preview, through a map covering every option', () => {
    const src = read('src/ui/data-table/data-table-preview.tsx');
    expect(src, 'the preview must pass the variant to the atom').toMatch(/stackAt=\{STACK_AT\[/);
    const m = src.match(/const STACK_AT:[^=]+=\s*\{([^}]+)\}/);
    if (!m) throw new Error('STACK_AT map not found in the preview');
    const mapped = [...m[1].matchAll(/'(\d+)':\s*(\d+)/g)];
    // Keys are what the registry hands back; values are what reaches the atom.
    expect(mapped.map(([, k]) => Number(k)).sort((a, b) => a - b)).toEqual(union);
    expect(mapped.every(([, k, v]) => k === v), 'each key must map to its own width').toBe(true);
    expect(m[1], 'the off option must reach the atom as false').toMatch(/\boff:\s*false\b/);
  });
});

describe('DataTable stackAt — a nested table takes only its own', () => {
  // viax-io/uxm#235. A table nested in a cell of another table (a detail row, a
  // review list with a table sample in a cell) used to take the OUTER table's
  // stacked rules: they were descendant selectors from the root, so a
  // `stackAt={false}` table under a default one still stacked below 480px of
  // its own width. jsdom runs no container queries, so the contract is pinned on
  // the compiled CSS: every rule keyed off a root's stack mode walks down with
  // child combinators only, so it can never pass through a nested root.
  const css = compiledCss('src/ui/data-table/data-table.scss').replace(/\/\*[\s\S]*?\*\//g, '');

  /** Top-level selectors of every rule inside the given at-rule blocks. */
  const selectorsIn = (query: RegExp) => {
    const out: string[] = [];
    for (const m of css.matchAll(query)) {
      const body = css.slice(m.index!, css.indexOf('\n}', m.index!));
      for (const rule of body.matchAll(/\n {2}([^{}]+?)\s*\{/g)) {
        out.push(...splitTop(rule[1]));
      }
    }
    return out;
  };

  /** Split a selector list on its top-level commas (not inside `:where(…)`). */
  function splitTop(list: string) {
    const parts: string[] = [];
    let depth = 0;
    let cur = '';
    for (const ch of list) {
      if (ch === '(') depth++;
      if (ch === ')') depth--;
      if (ch === ',' && depth === 0) {
        parts.push(cur.trim());
        cur = '';
      } else cur += ch;
    }
    parts.push(cur.trim());
    return parts;
  }

  /** True when the selector, or any alternative of an `:is(…)` in it, has a
   *  descendant (whitespace) combinator. `:where(…)` / `:not(…)` arguments are
   *  single compounds (the structural steps, the gate), so they are blanked;
   *  `:is(…)` holds the paths down from the root, so each is checked. */
  const hasDescendant = (sel: string): boolean => {
    let flat = '';
    let depth = 0;
    let start = 0;
    let isArg = false;
    const nested: string[] = [];
    for (let i = 0; i < sel.length; i++) {
      const ch = sel[i];
      if (ch === '(') {
        if (depth === 0) {
          isArg = sel.slice(0, i).endsWith(':is');
          start = i + 1;
        }
        depth++;
      } else if (ch === ')') {
        depth--;
        if (depth === 0 && isArg) nested.push(...splitTop(sel.slice(start, i)));
      }
      if (depth === 0 && ch !== ')') flat += ch;
    }
    return /[^\s>~+]\s+[^\s>~+]/.test(flat.trim()) || nested.some(hasDescendant);
  };

  it.each([
    ['the 480 blocks', /@container \(max-width: 480px\)/g],
    ['the stackAt presets', /@container \(max-width: (320|640|768|960)px\)/g],
    ['the 320 clip', /@container \(min-width: 321px\)/g],
    ['the 481 fixed-layout clip', /@container \(min-width: 481px\)/g],
  ])('%s reach their cells with child combinators only', (_, query) => {
    const sel = selectorsIn(query);
    expect(sel.length).toBeGreaterThan(1);
    expect(sel.filter(hasDescendant)).toEqual([]);
  });

  it('the stack-off clip walks to its own cells too', () => {
    const off = splitTop(css.match(/^(:is\(\.uxm-data-table--stack-off[^{]+)\{/m)?.[1] ?? '');
    expect(off.length).toBeGreaterThan(1);
    expect(off.filter(hasDescendant)).toEqual([]);
  });

  it('reaches its own table both straight down and through the scroller', () => {
    // The scroller is rendered only while the table scrolls, so a rule with one
    // path and not the other silently drops out half the time. Every rule that
    // reaches into the table carries both, in one `:is()`.
    const sel = selectorsIn(/@container \(max-width: (320|480|640|768|960)px\)/g).filter(
      (s) => !/__scroller \{|__scroller$|__scroll-arrow$/.test(s),
    );
    expect(sel.length).toBeGreaterThan(30);
    const oneWay = sel.filter(
      (s) => !(/^:is\(/.test(s) && s.includes('> :where(.uxm-data-table__scroller) >')),
    );
    expect(oneWay).toEqual([]);
  });
});
