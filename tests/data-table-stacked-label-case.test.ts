import { describe, expect, it } from 'vitest';

import type { BrandConfig } from '@/studio/lib/types';
import { generateOverridesCss } from '@/studio/persistence/generate-css';

import { compiledCss } from './compiled-css';

const css = compiledCss('src/ui/data-table/data-table.scss');

describe('DataTable stacked label case (#289)', () => {
  it('themes the role field label and the data-label pseudo with the same knobs', () => {
    const term = [...css.matchAll(/\.uxm-data-table__field-term \{[^}]*\}/g)].map((m) => m[0]).find((r) => r.includes('font-size')) ?? '';
    const pseudo = css.match(/\.uxm-data-table__td::before \{[^}]*content: attr\(data-label\)[^}]*\}/)?.[0] ?? '';
    for (const rule of [term, pseudo]) {
      expect(rule).toContain('text-transform: var(--uxm-data-table-stacked-label-transform, uppercase);');
      expect(rule).toContain('letter-spacing: var(--uxm-data-table-stacked-label-letter-spacing, 0.04em);');
      expect(rule).toContain('font-size: var(--uxm-data-table-stacked-label-font-size,');
      expect(rule).toContain('font-weight: var(--uxm-data-table-stacked-label-font-weight,');
    }
    // A card without roles keeps the header-text colour it always fell back to.
    expect(pseudo).toContain(
      'color: var(--uxm-data-table-stacked-label-color, var(--uxm-data-table-header-text, var(--color-text-muted)));',
    );
  });

  it('saves the Studio knobs as the vars the stylesheet reads', () => {
    const out = generateOverridesCss(
      { 'data-table': { stackedLabelTransform: 'none', stackedLabelLetterSpacing: 0 } },
      {} as BrandConfig,
    );
    expect(out).toContain('--uxm-data-table-stacked-label-transform: none;');
    expect(out).toMatch(/--uxm-data-table-stacked-label-letter-spacing: 0(em)?;/);
  });
});
