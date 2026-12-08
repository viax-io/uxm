import { cn } from '@/helpers';

import type { HTMLAttributes, ReactNode } from 'react';

export type TagType = 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
/** A categorical colour, with no status meaning (a "Beta" or a "Partner" tag). */
export type TagColor = 'purple' | 'magenta' | 'teal' | 'cyan' | 'orange';
export type TagSize = 'small' | 'medium';

export interface TagProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'color'> {
  children: ReactNode;
  type?: TagType;
  /**
   * A categorical colour. When set, it paints the tag instead of `type`'s
   * colours; `type` still says what the tag means, so keep it for a status.
   */
  color?: TagColor;
  /**
   * Preset size. `medium` (default) is the standalone tag — what
   * registry knobs like paddingX / fontSize tune. `small` is a fixed
   * tighter preset for dense contexts (e.g. status pills inside a
   * data-table row).
   */
  size?: TagSize;
  iconLeft?: ReactNode;
}

/**
 * Tag — read-only status label, six semantic types (accent / success /
 * warning / danger / info / neutral) × two sizes (small / medium), plus five
 * categorical colours (`color`) that paint over the type's.
 * Styled via `.uxm-tag` + `.uxm-tag--{type}` (+ `.uxm-tag--color-{color}`)
 * + `.uxm-tag--{size}` CSS reading `--uxm-tag-*` custom properties.
 */
export function Tag({ children, type = 'neutral', color, size = 'medium', iconLeft, className, ...rest }: TagProps) {
  return (
    <span
      className={cn('uxm-tag', `uxm-tag--${type}`, color && `uxm-tag--color-${color}`, `uxm-tag--${size}`, className)}
      {...rest}
    >
      {iconLeft && (
        <span className="uxm-tag__icon-left" aria-hidden="true">
          {iconLeft}
        </span>
      )}
      <span className="uxm-tag__label">{children}</span>
    </span>
  );
}
