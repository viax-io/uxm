import { describe, expect, it } from 'vitest';

import type { BrandConfig } from '@/studio/lib/types';
import { generateOverridesCss } from '@/studio/persistence/generate-css';
import { scopeComponentCss } from '@/studio/shell/preview-modal';

// The Preview window themes its page with the CSS Publish writes. Only the
// per-component blocks may reach it, nested under the page, so the studio's
// own chrome (built from the same atoms) never picks up a saved override.
describe('scopeComponentCss', () => {
  const brand = { fontFamily: 'Inter', tokens: { light: { '--color-accent': '#123456' } } } as unknown as BrandConfig;
  const css = generateOverridesCss(
    {
      'button-primary': { borderRadius: 2 },
      listbox: { borderRadius: 4 },
    },
    brand,
  );
  const scoped = scopeComponentCss(css, '.page');

  it('nests every component selector under the scope', () => {
    expect(scoped).toMatch(/^\.page \.uxm-button-primary \{\n {2}--uxm-button-primary-border-radius: 2px;\n\}/m);
    expect(scoped).toContain('.page .uxm-listbox, .page .uxm-listbox__panel {');
  });

  it('drops the brand layer the studio already applies live', () => {
    expect(css).toContain(':root');
    expect(scoped).not.toContain(':root');
    expect(scoped).not.toContain('#123456');
    expect(scoped).not.toMatch(/@font-face|@import|^body/m);
    expect(scoped.match(/\{/g)).toHaveLength(2);
  });
});
