import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';

import { Card } from '@/ui';

import { compiledCss } from './compiled-css';

/**
 * An interactive Card (viax-io/uxm#233): a hover look, a focus ring, and with
 * `onClick` too the button semantics apps used to wire by hand. Opt-in: a
 * card with only `onClick` renders as it always did. Its hover and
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

  it('`onClick` without `interactive` renders exactly as before', () => {
    // Existing clickable cards wire their own role and keys; they must not
    // change (no role, Tab stop, key handling or hover look appear).
    const onClick = vi.fn();
    const { container } = render(<Card onClick={onClick}>Open order</Card>);
    const card = container.firstElementChild!;
    expect(card.className).toBe('uxm-card');
    expect(card.getAttribute('role')).toBeNull();
    expect(card.getAttribute('tabindex')).toBeNull();
    fireEvent.keyDown(card, { key: 'Enter' });
    expect(onClick).not.toHaveBeenCalled();
  });

  it('`interactive` with `onClick` is a button: Enter on key down, Space on key up', () => {
    const onClick = vi.fn();
    render(
      <Card interactive onClick={onClick}>
        Open order
      </Card>,
    );
    const card = screen.getByRole('button', { name: 'Open order' });
    expect(card).toHaveClass('uxm-card--interactive');
    expect(card).toHaveAttribute('tabindex', '0');

    fireEvent.keyDown(card, { key: 'Enter' });
    expect(onClick).toHaveBeenCalledTimes(1);
    // The key clicks the element, so the handler gets a click event as usual.
    expect(onClick.mock.calls[0][0].type).toBe('click');

    // Space only stops the scroll on key down; the click comes on key up.
    expect(fireEvent.keyDown(card, { key: ' ' })).toBe(false);
    expect(onClick).toHaveBeenCalledTimes(1);
    fireEvent.keyUp(card, { key: ' ' });
    expect(onClick).toHaveBeenCalledTimes(2);

    fireEvent.keyDown(card, { key: 'a' });
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('a held Enter does not click again', () => {
    const onClick = vi.fn();
    render(
      <Card interactive onClick={onClick}>
        Open
      </Card>,
    );
    const card = screen.getByRole('button');
    fireEvent.keyDown(card, { key: 'Enter' });
    fireEvent.keyDown(card, { key: 'Enter', repeat: true });
    fireEvent.keyDown(card, { key: 'Enter', repeat: true });
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('a Space key up clicks only after its key down on the card, and not after a blur', () => {
    const onClick = vi.fn();
    render(
      <Card interactive onClick={onClick}>
        Open
      </Card>,
    );
    const card = screen.getByRole('button');
    // Focus returned from a dialog that closed on Space's key down: only the key up lands here.
    fireEvent.keyUp(card, { key: ' ' });
    expect(onClick).not.toHaveBeenCalled();

    // Focus leaving mid-press drops it, as a native button does.
    fireEvent.keyDown(card, { key: ' ' });
    fireEvent.blur(card);
    fireEvent.keyUp(card, { key: ' ' });
    expect(onClick).not.toHaveBeenCalled();

    fireEvent.keyDown(card, { key: ' ' });
    fireEvent.keyUp(card, { key: ' ' });
    expect(onClick).toHaveBeenCalledTimes(1);
    // One press, one click: a second key up on its own does nothing.
    fireEvent.keyUp(card, { key: ' ' });
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('aria-disabled turns it off for keys and pointer, and keeps the Tab stop', () => {
    const onClick = vi.fn();
    render(
      <Card interactive onClick={onClick} aria-disabled="true">
        Open
      </Card>,
    );
    const card = screen.getByRole('button');
    expect(card).toHaveAttribute('tabindex', '0');
    fireEvent.keyDown(card, { key: 'Enter' });
    fireEvent.keyDown(card, { key: ' ' });
    fireEvent.keyUp(card, { key: ' ' });
    fireEvent.click(card);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('a clickable card passes axe', async () => {
    const { container } = render(
      <Card interactive onClick={() => {}}>
        Order 1042 · Ready to ship
      </Card>,
    );
    const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  // Not a supported layout (a button's content is presentational; see the
  // README), but the guard keeps a stray inner control from opening the card.
  it('a key on a control inside stays that control\'s', () => {
    const onClick = vi.fn();
    render(
      <Card interactive onClick={onClick}>
        <button type="button">More actions</button>
      </Card>,
    );
    // The card is named by its content too, so find the inner control by its text.
    const inner = screen.getByText('More actions');
    fireEvent.keyDown(inner, { key: 'Enter' });
    fireEvent.keyUp(inner, { key: ' ' });
    expect(onClick).not.toHaveBeenCalled();
  });

  it('a consumer key handler runs first; preventDefault there skips the card\'s, else both run', () => {
    const onClick = vi.fn();
    const onKeyDown = vi.fn((event: React.KeyboardEvent) => event.preventDefault());
    const { rerender } = render(
      <Card interactive onClick={onClick} onKeyDown={onKeyDown}>
        Open
      </Card>,
    );
    fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();

    // A handler that doesn't prevent the default leaves the card's in place:
    // one that also opens on Enter would open twice. Documented in the README.
    const onKeyUp = vi.fn();
    rerender(
      <Card interactive onClick={onClick} onKeyUp={onKeyUp}>
        Open
      </Card>,
    );
    fireEvent.keyDown(screen.getByRole('button'), { key: ' ' });
    fireEvent.keyUp(screen.getByRole('button'), { key: ' ' });
    expect(onKeyUp).toHaveBeenCalledTimes(1);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('an explicit role or tabIndex wins', () => {
    const { container } = render(
      <Card interactive onClick={() => {}} role="link" tabIndex={-1}>
        Open
      </Card>,
    );
    const card = container.firstElementChild!;
    expect(card).toHaveAttribute('role', 'link');
    expect(card).toHaveAttribute('tabindex', '-1');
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
