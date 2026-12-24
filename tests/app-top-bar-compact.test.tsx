import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { AppTopBar, ButtonWithIcon, Icon } from '@/ui';

import { compiledCss } from './compiled-css';

/**
 * `compactAt` hides marked text below a viewport width. jsdom can't evaluate
 * the media query, so this pins what has to agree: the class the prop emits, a
 * block for each value it takes, and the attribute reaching the button.
 */
const css = compiledCss('src/ui/app-top-bar/app-top-bar.scss').replace(/\s+/g, ' ');

describe('AppTopBar compactAt', () => {
  it('emits the modifier only when set', () => {
    const { container, rerender } = render(<AppTopBar brand="x" />);
    expect(container.querySelector('header')?.className).toBe('uxm-app-top-bar');
    rerender(<AppTopBar brand="x" compactAt={640} />);
    expect(container.querySelector('header')).toHaveClass('uxm-app-top-bar--compact-640');
  });

  it.each([640, 768, 960, 1024])('at %i hides marked text from sight, not from a screen reader', (bp) => {
    const bar = `.uxm-app-top-bar--compact-${bp}`;
    const at = css.indexOf(`@media (max-width: ${bp}px) { ${bar} `);
    expect(at).toBeGreaterThan(-1);
    const rule = css.slice(at, css.indexOf('}', at));
    expect(rule).toContain(`${bar} .uxm-app-top-bar__brand [data-uxm-wordmark]`);
    expect(rule).toContain(`${bar} .uxm-app-top-bar__actions [data-uxm-label]:not(.uxm-button-with-icon)`);
    expect(rule).toContain('.uxm-button-with-icon[data-uxm-label] > .uxm-button-with-icon__label');
    expect(rule).toContain('clip-path: inset(50%)');
    expect(rule).not.toContain('display: none');
  });

  it('finds the mark on a ButtonWithIcon, with its label one level down', () => {
    render(
      <AppTopBar compactAt={640} actions={<ButtonWithIcon icon={<Icon glyph="user" />} data-uxm-label>Sign out</ButtonWithIcon>} />,
    );
    const button = screen.getByRole('button', { name: 'Sign out' });
    expect(button).toHaveAttribute('data-uxm-label');
    expect(button.querySelector(':scope > .uxm-button-with-icon__label')).toHaveTextContent('Sign out');
  });
});
