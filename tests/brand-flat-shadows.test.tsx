import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';

import { BrandSettingsPreview } from '@/previews';
import type { PreviewShellContext } from '@/previews/types';
import type { BrandConfig } from '@/studio/lib/types';

/**
 * Brand Settings' "Remove shadows, light and dark" overwrites every shadow
 * token in both themes. "Restore default shadows" used to drop them all, so a
 * shadow the designer had tuned before was gone for good.
 */
describe('Brand Settings: remove and restore shadows', () => {
  function Host({ initial, onBrand }: { initial: BrandConfig; onBrand: (b: BrandConfig) => void }) {
    const [brand, setBrandState] = useState(initial);
    const shell: PreviewShellContext = {
      brand,
      setBrand: (patch) => setBrandState((b) => {
        const next = { ...b, ...patch };
        onBrand(next);
        return next;
      }),
      theme: 'light',
      setTheme: () => {},
    };
    return <BrandSettingsPreview componentId="brand-settings" styles={{}} variants={{}} shell={shell} />;
  }

  it('puts back the shadows tuned before Remove, in both themes, and keeps other tokens', () => {
    const initial = {
      tokens: {
        light: { '--shadow-md': '0 2px 4px red', '--color-accent': '#123456' },
        dark: { '--shadow-lg': '0 8px 16px black' },
      },
    } as BrandConfig;
    let brand = initial;
    render(<Host initial={initial} onBrand={(b) => { brand = b; }} />);

    fireEvent.click(screen.getByText('Remove shadows, light and dark'));
    expect(brand.tokens?.light?.['--shadow-md']).toBe('none');
    expect(brand.tokens?.dark?.['--shadow-lg']).toBe('none');

    fireEvent.click(screen.getByText('Restore default shadows'));
    expect(brand.tokens).toEqual(initial.tokens);
  });

  it('restores the library shadows when none were tuned', () => {
    const initial = { tokens: { light: { '--color-accent': '#123456' } } } as BrandConfig;
    let brand = initial;
    render(<Host initial={initial} onBrand={(b) => { brand = b; }} />);
    fireEvent.click(screen.getByText('Remove shadows, light and dark'));
    fireEvent.click(screen.getByText('Restore default shadows'));
    expect(brand.tokens).toEqual({ light: { '--color-accent': '#123456' }, dark: undefined });
  });
});
