import { act, render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { UxmFavicon, UxmThemeStyle, createUxmThemeStore } from '@/themes/react';

const red = { overrides: { badge: { color: 'red' } }, brand: {} };

describe('UxmThemeStyle', () => {
  it('renders on the server (no hooks) and nothing for no theme', () => {
    expect(renderToString(<UxmThemeStyle theme={red} />)).toContain('<style id="uxm-overrides">');
    expect(renderToString(<UxmThemeStyle theme={null} />)).toBe('');
  });
});

describe('UxmFavicon', () => {
  it('follows <html data-theme> and falls back to the light favicon', async () => {
    document.documentElement.dataset.theme = 'light';
    render(<UxmFavicon light="/l.svg" dark="/d.svg" />);
    const href = () => document.querySelector<HTMLLinkElement>('link#uxm-brand-favicon')?.getAttribute('href');
    expect(href()).toMatch(/^\/l\.svg\?v=/);
    await act(async () => { document.documentElement.dataset.theme = 'dark'; });
    expect(href()).toMatch(/^\/d\.svg\?v=/);
    delete document.documentElement.dataset.theme;
  });
});

describe('createUxmThemeStore', () => {
  it('remembers the theme under its key and survives a failing listener', () => {
    const store = createUxmThemeStore({ storageKey: 'test-uxm-theme' });
    const calls: number[] = [];
    store.subscribe(() => { throw new Error('boom'); });
    store.subscribe(() => calls.push(1));
    const error = console.error;
    console.error = () => {};
    store.set(red);
    console.error = error;
    expect(calls).toEqual([1]);
    expect(createUxmThemeStore({ storageKey: 'test-uxm-theme' }).get()).toEqual(red);
    localStorage.removeItem('test-uxm-theme');
  });
});
