import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';


import { registry } from '@/studio/lib/registry';
import type { BrandConfig } from '@/studio/lib/types';
import { generateOverridesCss } from '@/studio/persistence/generate-css';
import { BannerPreview } from '@/ui/banner/banner-preview';

import { compiledCss } from './compiled-css';

const css = compiledCss('src/ui/banner/banner.scss');

describe('Banner border widths (#256)', () => {
  it('draws 1px on every side by default, so an unthemed Banner looks as before', () => {
    expect(css).toMatch(/\.uxm-banner \{[^}]*border: var\(--uxm-banner-border-width, 1px\) solid;/);
  });

  it('lets the leading edge take its own width, falling back to the all-sides one', () => {
    // The bar is a logical side, so it stays on the leading edge right to left,
    // and it follows Border Width until a Start width is saved.
    expect(css).toMatch(
      /\.uxm-banner \{[^}]*border-inline-start-width: var\(--uxm-banner-border-start-width, var\(--uxm-banner-border-width, 1px\)\);/,
    );
    // Declared after the shorthand, or `border` would reset it.
    const rule = /\.uxm-banner \{([^}]*)\}/.exec(css)?.[1] ?? '';
    expect(rule.indexOf('border-inline-start-width')).toBeGreaterThan(rule.indexOf('border:'));
  });

  it('saves both knobs as the vars the stylesheet reads, never a bare border-width', () => {
    const out = generateOverridesCss({ banner: { borderWidth: 0, borderStartWidth: 3 } }, {} as BrandConfig);
    expect(out).toContain('  --uxm-banner-border-width: 0px;');
    expect(out).toContain('  --uxm-banner-border-start-width: 3px;');
    expect(out).not.toMatch(/^\s*border-width:/m);
  });

  it('registers both knobs on the Banner entry', () => {
    const keys = registry.find((d) => d.id === 'banner')?.styleProperties.map((p) => p.key);
    expect(keys).toEqual(expect.arrayContaining(['borderWidth', 'borderStartWidth']));
  });

  it('previews a lone Border Width on every side, as a save paints it', () => {
    // A save writes only the changed key, so the start width stays unset and
    // follows Border Width; the canvas must not pin it at its 1px default.
    const base = { borderRadius: 8, paddingX: 16, paddingY: 12, fontSize: 14 };
    const banner = (styles: Record<string, unknown>) =>
      render(<BannerPreview componentId="banner" styles={{ ...base, ...styles }} variants={{ variant: 'error' }} />)
        .container.querySelector<HTMLElement>('.uxm-banner')!.style;

    const lone = banner({ borderWidth: 3, borderStartWidth: 1 });
    expect(lone.getPropertyValue('--uxm-banner-border-width')).toBe('3px');
    expect(lone.getPropertyValue('--uxm-banner-border-start-width')).toBe('');

    const bar = banner({ borderWidth: 0, borderStartWidth: 3 });
    expect(bar.getPropertyValue('--uxm-banner-border-start-width')).toBe('3px');
  });
});
