'use client';

import { HoverTooltip } from '../hover-tooltip';

import type { TextElement } from './text';
import type { HTMLAttributes } from 'react';

interface ClampedTextProps extends HTMLAttributes<HTMLElement> {
  as: TextElement;
  lines: number;
}

/**
 * `Text` with `lines`. A client module of its own because the tooltip clones
 * its anchor to attach handlers, which a server-rendered `Text` can't be; a
 * `Text` without `lines` stays usable in a server component.
 */
export function ClampedText({ as: Element, lines, style, children, ...rest }: ClampedTextProps) {
  return (
    <HoverTooltip content={children} tooltipClassName="uxm-text__tooltip">
      <Element
        // Inline, not a variable: the clamp does not take `var()` in every engine.
        style={{ ...style, WebkitLineClamp: Math.max(1, Math.floor(lines) || 1) }}
        {...rest}
      >
        {children}
      </Element>
    </HoverTooltip>
  );
}
