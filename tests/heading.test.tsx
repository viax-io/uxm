import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Heading } from '@/ui';

describe('Heading', () => {
  it('keeps the outline level and the look apart', () => {
    render(<Heading level={2} size="display">Built to carry the day</Heading>);
    const el = screen.getByRole('heading', { level: 2 });
    expect(el).toHaveClass('uxm-heading', 'uxm-heading--display');
  });

  it('takes its size from the level when none is given', () => {
    render(
      <>
        <Heading level={1}>One</Heading>
        <Heading level={3}>Three</Heading>
        <Heading level={6} className="mine" id="six">Six</Heading>
      </>,
    );
    expect(screen.getByText('One')).toHaveClass('uxm-heading--xl');
    expect(screen.getByText('Three')).toHaveClass('uxm-heading--md');
    const six = screen.getByRole('heading', { level: 6 });
    expect(six).toHaveClass('uxm-heading--sm', 'mine');
    expect(six).toHaveAttribute('id', 'six');
  });
});
