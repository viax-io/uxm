import { cn } from '@/helpers';

import { ClampedText } from './clamped-text';

import type { HTMLAttributes, ReactNode } from 'react';

export type TextTone = 'default' | 'muted' | 'subtle' | 'accent' | 'success' | 'warning' | 'danger';
export type TextSize = 'xs' | 'sm' | 'md' | 'lg';
export type TextElement = 'span' | 'p' | 'small' | 'div';

export interface TextProps extends HTMLAttributes<HTMLElement> {
  children?: ReactNode;
  /** What the text means, as a colour. Unset, it takes the colour around it. */
  tone?: TextTone;
  /** 12 / 13 / 14 / 16px. Unset, it takes the size around it. */
  size?: TextSize;
  /** The element. Default `span`; `p` and `small` lose the browser's margin and size. */
  as?: TextElement;
  /**
   * Hold the text to this many lines, then an ellipsis. The whole text is in a
   * tooltip that opens only when something is cut. The text becomes a block.
   */
  lines?: number;
}

/**
 * A run of text with a meaning (`tone`) and a step of the type scale (`size`):
 * the secondary line under a name, a note, an inline status. Both are optional
 * and inherit when unset, so `<Text tone="muted">` recolours and nothing else.
 *
 * For a title use `PageHeader` or `SectionHeader`; for a long description that
 * should open in place, `ExpandableText`.
 */
export function Text({ tone, size, as: Element = 'span', lines, className, ...rest }: TextProps) {
  const classes = cn(
    'uxm-text',
    tone && `uxm-text--${tone}`,
    size && `uxm-text--${size}`,
    className,
  );
  if (lines != null) {
    return <ClampedText as={Element} lines={lines} className={cn(classes, 'uxm-text--clamped')} {...rest} />;
  }
  return <Element className={classes} {...rest} />;
}
