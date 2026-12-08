import type { PreviewProps } from '@/previews/types';
import { Icon } from '@/ui';
import { Tag, type TagColor, type TagSize, type TagType } from '@/ui';

import type { CSSProperties } from 'react';

const SAMPLE_LABEL: Record<TagType, string> = {
  accent: 'Featured',
  success: 'Approved',
  warning: 'Pending',
  danger: 'Rejected',
  info: 'In Review',
  neutral: 'Draft',
};

const COLOR_LABEL: Record<TagColor, string> = {
  purple: 'Beta',
  magenta: 'New',
  teal: 'Partner',
  cyan: 'Trial',
  orange: 'Hot',
};

function CheckIcon() {
  return <Icon glyph="check" size={16} strokeWidth={2.5} aria-hidden />;
}

/**
 * Project the resolved style knobs onto `--uxm-tag-{kebab(key)}` CSS
 * custom properties, applied INLINE per-tag (not on a wrapper). Same
 * cascade-precedence reason as ChipPreview — saved overrides on
 * `.uxm-tag` would otherwise beat ancestor-inherited slider values.
 *
 * Per-size knobs (`smallPaddingX`, `mediumFontSize`, etc.) project as
 * `--uxm-tag-small-padding-x`, `--uxm-tag-medium-font-size`, etc. Each
 * size modifier rule reads its own namespace, so projecting all knobs
 * at once is safe — the inactive size's vars are simply unused.
 */
function stylesToCssVars(styles: PreviewProps['styles']): CSSProperties {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(styles)) {
    // Case and tracking have no stylesheet fallback (unset = inherit), so their
    // registry defaults are left unprojected to match production.
    if ((key === 'textTransform' && value === 'inherit') || (key === 'letterSpacing' && !value)) continue;
    const cssVar = '--uxm-tag-' + key.replace(/([A-Z])/g, '-$1').toLowerCase();
    if (typeof value === 'boolean') {
      out[cssVar] = value ? '1' : '0';
    } else if (typeof value === 'number') {
      // Tracking is in em, as the save path writes it (see generate-css).
      out[cssVar] = /LetterSpacing$|^letterSpacing$/.test(key) ? `${value}em` : `${value}px`;
    } else {
      out[cssVar] = String(value);
    }
  }
  return out as CSSProperties;
}

export function TagPreview({ styles, variants }: PreviewProps) {
  const type = ((variants.type as string) ?? 'success') as TagType;
  const size = ((variants.size as string) ?? 'medium') as TagSize;
  // 'none' (the Studio option) means no `color` prop: the type paints.
  const color = variants.color && variants.color !== 'none' ? (variants.color as TagColor) : undefined;
  const label = color ? COLOR_LABEL[color] : SAMPLE_LABEL[type];
  const tagStyle = stylesToCssVars(styles);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <Tag type={type} color={color} size={size} iconLeft={<CheckIcon />} style={tagStyle}>{label}</Tag>
      <Tag type={type} color={color} size={size} style={tagStyle}>{label}</Tag>
    </div>
  );
}
