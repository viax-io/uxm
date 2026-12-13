
import { knobVars } from '@/previews/knob-vars';
import type { PreviewProps } from '@/previews/types';
import { ProgressBar, type ProgressBarVariant } from '@/ui';

import type { CSSProperties } from 'react';

type Styles = PreviewProps['styles'];

// Map the registry knobs onto the atom's `--uxm-progress-bar-*` custom
// properties. `value` is NOT emitted here — it rides the component's `value`
// prop (set inline as the unitless `--uxm-progress-bar-value`), so the editor
// slider drives the live fill directly and the saved rule stays inert.
function buildVars(styles: Styles): CSSProperties {
  return knobVars('progress-bar', styles, {
    raw: ['fillColor', 'trackColor', 'valueColor', 'labelColor'],
    px: [
      'barHeight', 'barRadius', 'ringSize', 'ringThickness', 'valueSize', 'labelSize',
      'stackGap',
    ],
  });
}

export function ProgressBarPreview({ styles, variants }: PreviewProps & { componentId: string }) {
  const variant = (variants.variant as ProgressBarVariant) ?? 'linear';
  const value = Math.max(0, Math.min(100, (styles.value as number) ?? 0));
  const label = ((styles.label as string) ?? '').trim() || undefined;

  return <ProgressBar variant={variant} value={value} label={label} style={buildVars(styles)} />;
}
