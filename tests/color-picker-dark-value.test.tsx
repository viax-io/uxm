import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { parseColor } from '@/lib/contrast';
import { lightDark, splitLightDark } from '@/lib/light-dark';
import { ColorPicker } from '@/studio/editors/color-picker';
import { isFixedColor } from '@/studio/lib/fixed-color';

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
    expect(splitLightDark('light-dark(#fff,#000)')).toEqual({ light: '#fff', dark: '#000' });
    // A nested pair is one half like any other function; it is edited as text.
    expect(splitLightDark('light-dark(light-dark(red, blue), #000)')).toEqual({
      light: 'light-dark(red, blue)',
      dark: '#000',
    });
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
  afterEach(() => {
    document.documentElement.style.removeProperty('color-scheme');
    vi.unstubAllGlobals();
  });
  const value = 'light-dark(#ffd7d9, #a2191f)';
  const LIGHT = { r: 255, g: 215, b: 217 };
  const DARK = { r: 162, g: 25, b: 31 };
  const systemDark = (matches: boolean) =>
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: matches && q.includes('dark'), media: q }));

  it('takes the light half by default and the dark half under color-scheme: dark', () => {
    expect(parseColor(value)).toEqual(LIGHT);
    document.documentElement.style.setProperty('color-scheme', 'dark');
    expect(parseColor(value)).toEqual(DARK);
  });

  it('under `light dark` follows the system, as the browser does', () => {
    document.documentElement.style.setProperty('color-scheme', 'light dark');
    systemDark(true);
    expect(parseColor(value)).toEqual(DARK);
    systemDark(false);
    expect(parseColor(value)).toEqual(LIGHT);
  });
});

describe('the fixed-colour hint on a pair', () => {
  it('still calls a pair of one colour fixed, and a real pair not', () => {
    expect(isFixedColor('light-dark(#ffd7d9, #FFD7D9)')).toBe(true);
    expect(isFixedColor('light-dark(#ffd7d9, #a2191f)')).toBe(false);
    expect(isFixedColor('light-dark(var(--color-text), var(--color-text))')).toBe(false);
  });
});

/** A ColorPicker that keeps its own value, so a change re-renders it as in Studio. */
function Controlled({ initial }: { initial: string }) {
  const [value, setValue] = useState(initial);
  return <ColorPicker label="Background" value={value} onChange={(v) => setValue(String(v))} />;
}

describe('ColorPicker with a dark value', () => {
  it('offers "Add a dark value", which pairs the current value with itself', () => {
    const onChange = vi.fn();
    const { container } = render(<ColorPicker label="Background" value="#ffd7d9" onChange={onChange} />);
    fireEvent.click(container.querySelector('button[aria-haspopup]')!);
    fireEvent.click(screen.getByText('Add a dark value'));
    expect(onChange).toHaveBeenCalledWith('light-dark(#ffd7d9, #ffd7d9)');
  });

  it('pairs None too, written as transparent', () => {
    const onChange = vi.fn();
    const { container } = render(<ColorPicker label="Background" value="none" onChange={onChange} />);
    fireEvent.click(container.querySelector('button[aria-haspopup]')!);
    fireEvent.click(screen.getByText('Add a dark value'));
    expect(onChange).toHaveBeenCalledWith('light-dark(transparent, transparent)');
  });

  it('keeps focus on the knob after Add, and hands it to the light row after Remove', () => {
    render(<Controlled initial="#ffd7d9" />);
    const light = screen.getByRole('button', { name: /^Background/ });
    fireEvent.click(light);
    fireEvent.click(screen.getByText('Add a dark value'));
    expect(screen.getByText('Dark value')).toBeInTheDocument();
    // The same trigger element, still in the document and focused.
    expect(screen.getByRole('button', { name: /^Background/ })).toBe(light);
    expect(document.activeElement).toBe(light);

    const remove = screen.getByRole('button', { name: 'Remove the dark value' });
    remove.focus();
    fireEvent.click(remove);
    expect(screen.queryByText('Dark value')).toBeNull();
    expect(document.activeElement).toBe(light);
  });

  it('names each trigger by its label and value, and groups the pair under the knob', () => {
    render(<ColorPicker label="Background" value="light-dark(#ffd7d9, #a2191f)" onChange={() => {}} />);
    expect(screen.getByRole('group', { name: 'Background' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Background #ffd7d9' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Dark value #a2191f' })).toBeInTheDocument();
  });

  it('paints each half in its own theme and shows a transparent half as None', () => {
    const { container } = render(
      <ColorPicker label="Border" value="light-dark(transparent, var(--color-border))" onChange={() => {}} />,
    );
    const [light, dark] = container.querySelectorAll('button[aria-haspopup]');
    expect(light).toHaveTextContent('None');
    expect(light.querySelector('[data-theme="light"]')).not.toBeNull();
    expect(dark.querySelector('[data-theme="dark"]')).not.toBeNull();
  });

  it('edits each half in its own row, and removes the dark one', () => {
    const onChange = vi.fn();
    const { container } = render(
      <ColorPicker label="Background" value="light-dark(#ffd7d9, #a2191f)" onChange={onChange} allowNone />,
    );
    const triggers = container.querySelectorAll('button[aria-haspopup]');
    expect(triggers).toHaveLength(2);
    expect(triggers[0]).toHaveTextContent('#ffd7d9');
    expect(triggers[1]).toHaveTextContent('#a2191f');
    expect(screen.getByText('Dark value')).toBeInTheDocument();

    // A pair can't nest: neither half offers another dark value. None writes transparent.
    fireEvent.click(triggers[1]);
    expect(screen.queryByText('Add a dark value')).toBeNull();
    fireEvent.click(screen.getByText('None'));
    expect(onChange).toHaveBeenLastCalledWith('light-dark(#ffd7d9, transparent)');
    fireEvent.click(triggers[1]);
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

  it('follows data-theme at specificity 0, and leaves a page without it alone', () => {
    const dark = at(':where([data-theme="dark"])', 'dark');
    const light = at(':where([data-theme="light"])', 'light');
    expect(dark).toBeGreaterThanOrEqual(0);
    expect(light).toBeGreaterThan(dark);
    // No root default: a host on `<meta name="color-scheme" content="light dark">`
    // keeps it, and `normal` already takes the light half.
    expect(at(':where(:root)', '[a-z ]+')).toBe(-1);
    expect(at(':root', '[a-z ]+')).toBe(-1);
    // Below the token blocks: check-token-parity finds each by its first occurrence.
    expect(dark).toBeGreaterThan(css.indexOf('[data-theme="dark"] {'));
  });
});
