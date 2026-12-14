import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ButtonPreview } from '@/ui/button/button-preview';

import { registry } from '@/studio/lib/registry';
import type { BrandConfig } from '@/studio/lib/types';
import { generateOverridesCss } from '@/studio/persistence/generate-css';

import { compiledCss } from './compiled-css';

const css = compiledCss('src/ui/button/button.scss');

describe('Button — Primary border (#265)', () => {
  it('draws no border by default, so an unthemed primary button looks as before', () => {
    expect(css).toMatch(
      /\.uxm-button-primary \{[^}]*border: var\(--uxm-button-primary-border-width, 0px\) solid var\(--uxm-button-primary-border-color, transparent\);/,
    );
  });

  it('lets hover and active take their own colour, falling back to the resting one', () => {
    for (const state of ['hover', 'active']) {
      expect(css).toContain(
        `border-color: var(--uxm-button-primary-${state}-border-color, var(--uxm-button-primary-border-color, transparent));`,
      );
    }
  });

  it('saves the knobs as the vars the stylesheet reads', () => {
    const out = generateOverridesCss(
      { 'button-primary': { borderWidth: 1, borderColor: 'rgba(31, 35, 40, 0.15)', hoverBorderColor: '#000000' } },
      {} as BrandConfig,
    );
    expect(out).toContain('--uxm-button-primary-border-width: 1px;');
    expect(out).toContain('--uxm-button-primary-border-color: rgba(31, 35, 40, 0.15);');
    expect(out).toContain('--uxm-button-primary-hover-border-color: #000000;');
  });

  it('registers Border Width and a Border Color per state', () => {
    const keys = registry.find((d) => d.id === 'button-primary')?.styleProperties.map((p) => p.key);
    expect(keys).toEqual(expect.arrayContaining(['borderWidth', 'borderColor', 'hoverBorderColor', 'activeBorderColor']));
  });

  it('previews a resting colour set alone on hover too, as a save paints it', () => {
    // A save writes only the changed key, so the hover and active colours stay
    // unset and follow the resting one; the canvas must not pin them at
    // their `transparent` default.
    const style = render(
      <ButtonPreview
        componentId="button-primary"
        styles={{ borderWidth: 1, borderColor: '#123456', hoverBorderColor: 'transparent', activeBorderColor: 'transparent' }}
        variants={{ state: 'hover' }}
      />,
    ).container.querySelector<HTMLElement>('.uxm-button-primary')!.style;
    expect(style.getPropertyValue('--uxm-button-primary-border-color')).toBe('#123456');
    expect(style.getPropertyValue('--uxm-button-primary-hover-border-color')).toBe('');
    expect(style.getPropertyValue('--uxm-button-primary-active-border-color')).toBe('');
  });
});
