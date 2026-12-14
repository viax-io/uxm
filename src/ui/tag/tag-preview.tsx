import { allKnobVars } from '@/previews/knob-vars';
import type { PreviewProps } from '@/previews/types';
import { Icon } from '@/ui';
import { Tag, type TagColor, type TagSize, type TagType } from '@/ui';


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

export function TagPreview({ styles, variants }: PreviewProps) {
  const type = ((variants.type as string) ?? 'success') as TagType;
  const size = ((variants.size as string) ?? 'medium') as TagSize;
  // 'none' (the Studio option) means no `color` prop: the type paints.
  const color = variants.color && variants.color !== 'none' ? (variants.color as TagColor) : undefined;
  const label = color ? COLOR_LABEL[color] : SAMPLE_LABEL[type];
  // Inline per tag, not on a wrapper — same cascade reason as ChipPreview.
  // Per-size knobs (`smallPaddingX`…) project into their own size namespace,
  // so the inactive sizes' vars are simply unused.
  const tagStyle = allKnobVars('tag', styles, {
    // Tracking is in em, as the save path writes it (see generate-css).
    em: ['letterSpacing'],
    // Case and tracking have no stylesheet fallback (unset = inherit), so their
    // registry defaults are left unprojected to match production.
    omit: (key, value) => (key === 'textTransform' && value === 'inherit') || (key === 'letterSpacing' && !value),
  });
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <Tag type={type} color={color} size={size} iconLeft={<CheckIcon />} style={tagStyle}>{label}</Tag>
      <Tag type={type} color={color} size={size} style={tagStyle}>{label}</Tag>
    </div>
  );
}
