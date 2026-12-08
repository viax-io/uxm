import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Card } from '@/ui';

import { compiledCss } from './compiled-css';

/**
 * An interactive Card (viax-io/uxm#233): a hover look, a focus ring, and with
 * `onClick` the button semantics apps used to wire by hand. Its hover and
 * focus rules also take `--state-*` classes, so a still sample can show them.
 */
describe('Card: interactive', () => {
  it('a static card stays a plain div', () => {
    const { container } = render(<Card>Body</Card>);
    const card = container.firstElementChild!;
    expect(card.className).toBe('uxm-card');
    expect(card.getAttribute('role')).toBeNull();
    expect(card.getAttribute('tabindex')).toBeNull();
  });

  it('`interactive` alone adds the look, not a button: the click target sits inside', () => {
    const { container } = render(
      <Card interactive>
        <a href="/orders/1">Order 1</a>
      </Card>,
    );
    const card = container.firstElementChild!;
    expect(card).toHaveClass('uxm-card--interactive');
    expect(card.getAttribute('role')).toBeNull();
    expect(card.getAttribute('tabindex')).toBeNull();
  });

  it('`onClick` makes it a button: the look, a Tab stop, Enter and Space', () => {
    const onClick = vi.fn();
    render(<Card onClick={onClick}>Open order</Card>);
    const card = screen.getByRole('button', { name: 'Open order' });
    expect(card).toHaveClass('uxm-card--interactive');
    expect(card).toHaveAttribute('tabindex', '0');

    fireEvent.keyDown(card, { key: 'Enter' });
    fireEvent.keyDown(card, { key: ' ' });
    fireEvent.keyDown(card, { key: 'a' });
    expect(onClick).toHaveBeenCalledTimes(2);
    // The key clicks the element, so the handler gets a click event as usual.
    expect(onClick.mock.calls[0][0].type).toBe('click');
  });

  it('a key on a control inside stays that control\'s', () => {
    const onClick = vi.fn();
    render(
      <Card onClick={onClick}>
        <button type="button">More actions</button>
      </Card>,
    );
    // The card is named by its content too, so find the inner control by its text.
    fireEvent.keyDown(screen.getByText('More actions'), { key: 'Enter' });
    expect(onClick).not.toHaveBeenCalled();
  });

  it('a consumer onKeyDown runs first, and preventDefault there skips the card\'s', () => {
    const onClick = vi.fn();
    const onKeyDown = vi.fn((event: React.KeyboardEvent) => event.preventDefault());
    render(
      <Card onClick={onClick} onKeyDown={onKeyDown}>
        Open
      </Card>,
    );
    fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('an explicit role or tabIndex wins, and interactive={false} keeps the resting look', () => {
    const { container } = render(
      <Card onClick={() => {}} role="link" tabIndex={-1} interactive={false}>
        Open
      </Card>,
    );
    const card = container.firstElementChild!;
    expect(card).toHaveAttribute('role', 'link');
    expect(card).toHaveAttribute('tabindex', '-1');
    expect(card).not.toHaveClass('uxm-card--interactive');
  });
});

/** Every selector list whose rule body contains `declaration`. */
function ruleSelectors(css: string, declaration: string): string[][] {
  const out: string[][] = [];
  const flat = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const match of flat.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (match[2].includes(declaration)) out.push(match[1].split(',').map((sel) => sel.trim()));
  }
  return out;
}

const sharesRule = (css: string, declaration: string, pseudo: string, stateClass: string) =>
  ruleSelectors(css, declaration).some((list) => list.includes(pseudo) && list.includes(stateClass));

describe('Card: forced state classes', () => {
  const css = compiledCss('src/ui/card/card.scss');
  const i = '.uxm-card--interactive';

  it('hover and focus share the pseudos\' rules, at their specificity', () => {
    expect(sharesRule(css, '--uxm-card-hover-border-color', `${i}:hover`, `${i}.uxm-card--state-hover`)).toBe(true);
    expect(sharesRule(css, '--uxm-card-hover-background-color', `${i}:hover`, `${i}.uxm-card--state-hover`)).toBe(true);
    expect(sharesRule(css, '--uxm-card-focus-ring-color', `${i}:focus-visible`, `${i}.uxm-card--state-focus`)).toBe(true);
  });

  it('the hover shadow sits low: 0 on a flat card, the --shadow modifier\'s on a raised one', () => {
    expect(
      sharesRule(css, '--uxm-card-hover-shadow', `:where(${i}:hover)`, `:where(${i}.uxm-card--state-hover)`),
    ).toBe(true);
    expect(
      sharesRule(
        css,
        '--uxm-card-hover-shadow',
        `.uxm-card--shadow:where(${i}:hover)`,
        `.uxm-card--shadow:where(${i}.uxm-card--state-hover)`,
      ),
    ).toBe(true);
    // After the modifier's own shadow, so the same specificity wins on hover.
    expect(css.indexOf(`.uxm-card--shadow:where(${i}:hover)`)).toBeGreaterThan(css.indexOf('.uxm-card--shadow {'));
  });
});
