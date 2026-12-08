import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { parseColor } from '@/lib/contrast';
import { lightDark, splitLightDark } from '@/lib/light-dark';
import { ColorPicker } from '@/studio/editors/color-picker';

/**
 * A colour knob that differs by theme is stored as `light-dark(<light>, <dark>)`
 * (viax-io/uxm#232): the theme file keeps one value per knob, and the browser
 * picks the half by `color-scheme`, which tokens.css sets from `data-theme`.
 */
describe('light-dark() knob values', () => {
  it('splits on the top-level comma only', () => {
    expect(splitLightDark('light-dark(#ffd7d9, #a2191f)')).toEqual({ light: '#ffd7d9', dark: '#a2191f' });
    expect(splitLightDark('light-dark(rgba(0, 0, 0, 0.1), var(--color-text, #fff))')).toEqual({
      light: 'rgba(0, 0, 0, 0.1)',
      dark: 'var(--color-text, #fff)',
    });
    expect(splitLightDark('LIGHT-DARK( red , blue )')).toEqual({ light: 'red', dark: 'blue' });
  });

  it('leaves every other value alone', () => {
    for (const v of ['#fff', 'var(--color-text)', 'none', 'light-dark(red)', 'light-dark(a, b, c)', 'light-dark(a, b))', 'color-mix(in srgb, red, blue)']) {
      expect(splitLightDark(v), v).toBeUndefined();
    }
    expect(splitLightDark(12)).toBeUndefined();
  });

  it('writes the pair back, with the None sentinel as transparent', () => {
    expect(lightDark('#fff', '#000')).toBe('light-dark(#fff, #000)');
    expect(lightDark('none', '#000')).toBe('light-dark(transparent, #000)');
    expect(splitLightDark(lightDark('rgba(1, 2, 3, 0.5)', 'var(--color-card)'))).toEqual({
      light: 'rgba(1, 2, 3, 0.5)',
      dark: 'var(--color-card)',
    });
  });
});

describe('parseColor on a light-dark() value', () => {
  // The Accessibility panel and the fixed-colour hint measure what paints, so
  // they take the half the scope's color-scheme picks.
  afterEach(() => document.documentElement.style.removeProperty('color-scheme'));

  it('takes the light half by default and the dark half under color-scheme: dark', () => {
    const value = 'light-dark(#ffd7d9, #a2191f)';
    expect(parseColor(value)).toEqual({ r: 255, g: 215, b: 217 });
    document.documentElement.style.setProperty('color-scheme', 'dark');
    expect(parseColor(value)).toEqual({ r: 162, g: 25, b: 31 });
  });
});

describe('ColorPicker with a dark value', () => {
  it('offers "Add a dark value", which pairs the current value with itself', () => {
    const onChange = vi.fn();
    const { container } = render(<ColorPicker label="Background" value="#ffd7d9" onChange={onChange} />);
    fireEvent.click(container.querySelector('button[aria-haspopup]')!);
    fireEvent.click(screen.getByText('Add a dark value'));
    expect(onChange).toHaveBeenCalledWith('light-dark(#ffd7d9, #ffd7d9)');
  });

  it('does not offer it for None', () => {
    const { container } = render(<ColorPicker label="Background" value="none" onChange={() => {}} />);
    fireEvent.click(container.querySelector('button[aria-haspopup]')!);
    expect(screen.queryByText('Add a dark value')).toBeNull();
  });

  it('edits each half in its own row, and removes the dark one', () => {
    const onChange = vi.fn();
    const { container } = render(
      <ColorPicker label="Background" value="light-dark(#ffd7d9, #a2191f)" onChange={onChange} />,
    );
    const triggers = container.querySelectorAll('button[aria-haspopup]');
    expect(triggers).toHaveLength(2);
    expect(triggers[0]).toHaveTextContent('#ffd7d9');
    expect(triggers[1]).toHaveTextContent('#a2191f');
    expect(screen.getByText('Dark value')).toBeInTheDocument();

    // A pair can't nest: neither half offers another dark value, nor None.
    fireEvent.click(triggers[1]);
    expect(screen.queryByText('Add a dark value')).toBeNull();
    expect(screen.queryByText('None')).toBeNull();
    fireEvent.click(screen.getByText(/Custom color/));
    fireEvent.change(screen.getByPlaceholderText('#000000'), { target: { value: '#111111' } });
    expect(onChange).toHaveBeenLastCalledWith('light-dark(#ffd7d9, #111111)');

    fireEvent.click(screen.getByRole('button', { name: 'Remove the dark value' }));
    expect(onChange).toHaveBeenLastCalledWith('#ffd7d9');
  });
});

describe('tokens.css colour scheme', () => {
  // Without it a page's `color-scheme` stays light, and `light-dark()` would
  // pick the light half on a dark page.
  const css = readFileSync(resolve(__dirname, '../src/tokens/index.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  /** Where `selector { … color-scheme: <scheme> … }` starts, or -1. */
  const at = (selector: string, scheme: string) => {
    const esc = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return css.search(new RegExp(`${esc}\\s*\\{[^}]*color-scheme:\\s*${scheme};`));
  };

  it('follows data-theme, at specificity 0, dark after the root default', () => {
    const root = at(':where(:root)', 'light');
    const dark = at(':where([data-theme="dark"])', 'dark');
    const light = at(':where([data-theme="light"])', 'light');
    expect(root).toBeGreaterThanOrEqual(0);
    expect(dark).toBeGreaterThan(root);
    expect(light).toBeGreaterThan(dark);
  });
});
