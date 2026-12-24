'use client';

import { cn } from '@/helpers';

import { HoverTooltip } from './hover-tooltip';

import type { ReactNode } from 'react';

interface LineClampProps {
  /** Lines to keep. Unset, the children render as they are, in a plain span. */
  lines?: number;
  className?: string;
  children: ReactNode;
}

/**
 * Internal: a text slot of an atom (`ListItem`'s title and value, a
 * `SearchDropdown` option's label and description) that can hold its text to a
 * number of lines, with the whole of it in a tooltip when something is cut.
 * Not exported from the barrel.
 */
export function LineClamp({ lines, className, children }: LineClampProps) {
  if (lines == null) return <span className={className}>{children}</span>;
  return (
    <HoverTooltip content={children} tooltipClassName="uxm-line-clamp__tooltip">
      {/* Inline, not a variable: the clamp does not take `var()` in every engine. */}
      <span className={cn(className, 'uxm-line-clamp')} style={{ WebkitLineClamp: Math.max(1, Math.floor(lines) || 1) }}>
        {children}
      </span>
    </HoverTooltip>
  );
}
