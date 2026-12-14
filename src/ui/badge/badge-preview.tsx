import { allKnobVars } from '@/previews/knob-vars';
import type { PreviewProps } from '@/previews/types';
import { Badge, type BadgeMode, type BadgeType } from '@/ui';


export function BadgePreview({ styles, variants }: PreviewProps) {
  const mode = ((variants.mode as string) ?? 'count') as BadgeMode;
  const type = ((variants.type as string) ?? 'danger') as BadgeType;
  const badgeStyle = allKnobVars('badge', styles);

  if (mode === 'dot') {
    return (
      <Badge mode="dot" type={type} style={badgeStyle}>
        Online
      </Badge>
    );
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <Badge mode="count" type={type} count={3} style={badgeStyle} />
      <Badge mode="count" type={type} count={42} style={badgeStyle} />
      <Badge mode="count" type={type} count={128} style={badgeStyle} />
    </div>
  );
}
