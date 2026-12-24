import { cn } from '@/helpers';

import type { HTMLAttributes, ReactNode } from 'react';

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize = 'display' | 'xl' | 'lg' | 'md' | 'sm';

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  /** The place in the page's outline: `1` renders an `h1`, and so on. */
  level: HeadingLevel;
  /**
   * The look, whatever the level: 48 / 32 / 22 / 18 / 15px. Unset, it follows
   * the level (`1` is `xl`, `2` `lg`, `3` `md`, the rest `sm`).
   */
  size?: HeadingSize;
  children?: ReactNode;
}

const SIZE_BY_LEVEL: Record<HeadingLevel, HeadingSize> = { 1: 'xl', 2: 'lg', 3: 'md', 4: 'sm', 5: 'sm', 6: 'sm' };

/**
 * A heading in the brand's type: a hero's headline (`size="display"`), the
 * title of a block. `level` is for the outline and `size` for the eye, so an
 * `h2` can be the largest text on the page.
 *
 * A page's own title with its icon, meta line and actions is `PageHeader`; the
 * title of a bordered section is `DetailSection`'s `title`.
 */
export function Heading({ level, size = SIZE_BY_LEVEL[level], className, ...rest }: HeadingProps) {
  const Element = `h${level}` as const;
  return <Element className={cn('uxm-heading', `uxm-heading--${size}`, className)} {...rest} />;
}
