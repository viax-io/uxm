import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ColorPicker } from '@/studio/editors/color-picker';
import { UxmProvider, useUxm } from '@/studio/lib/context';
import { colorKnobTakesNone } from '@/studio/lib/none-color';
import { registry } from '@/studio/lib/registry';
import type { BrandConfig } from '@/studio/lib/types';
import { generateOverridesCss } from '@/studio/persistence/generate-css';
import type { StudioPersistence } from '@/studio/persistence/types';

/**
 * A colour knob's "None" was saved as `none`, which no colour property takes:
 * the declaration went invalid and painted `currentColor`, so a bordered
 * button set to a None border drew it in its text colour.
 */
describe('None on a colour knob', () => {
  it('is written transparent by the picker', () => {
    const onChange = vi.fn();
    const { container } = render(<ColorPicker label="Border Color" value="var(--color-border)" onChange={onChange} allowNone />);
    fireEvent.click(container.querySelector('button[aria-haspopup]')!);
    fireEvent.click(screen.getByText('None'));
    expect(onChange).toHaveBeenCalledWith('transparent');
  });

  it('reads transparent, and an old save’s none, as None', () => {
    for (const value of ['transparent', 'none']) {
      const { container, unmount } = render(<ColorPicker label="Border Color" value={value} onChange={() => {}} />);
      expect(container.querySelector('button[aria-haspopup]')).toHaveTextContent('None');
      unmount();
    }
  });

  it('is offered only where the panel allows it', () => {
    const { container } = render(<ColorPicker label="Text Color" value="var(--color-text)" onChange={() => {}} />);
    fireEvent.click(container.querySelector('button[aria-haspopup]')!);
    expect(screen.queryByText('None')).toBeNull();
  });

  it('is allowed on border and background colours, never on text, icon or ring colours', () => {
    const takes: string[] = [];
    const refuses: string[] = [];
    for (const def of registry) {
      for (const p of def.styleProperties) {
        if (p.control === 'color') (colorKnobTakesNone(p.key) ? takes : refuses).push(p.key);
      }
    }
    // Spot checks on both sides of the split, so a widened pattern shows up here.
    for (const key of ['borderColor', 'backgroundColor', 'hoverBg', 'triggerBorder', 'onTrack', 'fillColor', 'dividerColor', 'lineColor']) {
      expect(takes, key).toContain(key);
    }
    for (const key of ['textColor', 'iconColor', 'focusRing', 'focusRingColor', 'currentRing', 'triggerFocusRing', 'placeholderColor', 'filledColor', 'shadowColor', 'thumbColor']) {
      expect(refuses, key).toContain(key);
    }
    expect(refuses.filter((k) => /ring|text|icon/i.test(k) && colorKnobTakesNone(k))).toEqual([]);
  });

  it('writes an old save’s none as transparent on border and background colours only', () => {
    for (const def of registry) {
      for (const p of def.styleProperties) {
        if (p.control !== 'color') continue;
        const css = generateOverridesCss({ [def.id]: { [p.key]: 'none' } }, {} as BrandConfig);
        // A text, icon or ring colour keeps `none`: invalid, so it paints
        // `currentColor` as it always has, never an invisible `transparent`.
        if (colorKnobTakesNone(p.key)) expect(css, `${def.id}.${p.key}`).not.toMatch(/:\s*none;/);
        else expect(css, `${def.id}.${p.key}`).not.toMatch(/:\s*transparent;/);
      }
    }
  });

  it('keeps none where it is a value: a select option, a text knob', () => {
    // Text knobs that take no `none` at all, so what is written there can't matter.
    const noNone = new Set(['responsive-grid.min' /* a length */, 'login-page.imageUrl' /* a URL */]);
    for (const def of registry) {
      for (const p of def.styleProperties) {
        if (p.previewOnly || noNone.has(`${def.id}.${p.key}`)) continue;
        const takesNone =
          p.control === 'text' ||
          (p.control === 'select' && (p.options ?? []).includes('none'));
        if (!takesNone) continue;
        const css = generateOverridesCss({ [def.id]: { [p.key]: 'none' } }, {} as BrandConfig);
        expect(css, `${def.id}.${p.key}`).toMatch(/:\s*none;/);
      }
    }
  });

  it('loads an old save’s none on a colour knob as transparent in Studio', async () => {
    const persistence: StudioPersistence = {
      load: async () => ({ overrides: { 'button-secondary': { hoverBorderColor: 'none', focusRingColor: 'none', textTransform: 'none' } } }),
      save: async () => {},
      uploadAsset: async () => ({ url: '' }),
      capabilities: { persist: false, upload: false },
    };
    let read: () => Record<string, unknown> = () => ({});
    function Probe() {
      const { getOverrides } = useUxm();
      read = () => getOverrides('button-secondary');
      return null;
    }
    render(<UxmProvider persistence={persistence}><Probe /></UxmProvider>);
    await waitFor(() => expect(read()).toEqual({ hoverBorderColor: 'transparent', focusRingColor: 'none', textTransform: 'none' }));
  });
});
