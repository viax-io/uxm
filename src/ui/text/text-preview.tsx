import { knobVars } from '@/previews/knob-vars';
import type { PreviewProps } from '@/previews/types';
import { Stack, Text, type TextSize, type TextTone } from '@/ui';

const TONES: TextTone[] = ['default', 'muted', 'subtle', 'accent', 'success', 'warning', 'danger'];
const SIZES: TextSize[] = ['xs', 'sm', 'md', 'lg'];

const LONG =
  'Carbon frame with a mid-drive motor and a removable battery, built to order and delivered ready to ride, with the first service included.';

export function TextPreview({ styles, variants }: PreviewProps) {
  // Every tone and size at once, with the picked pair leading: a tone only
  // reads as one next to the others.
  const tone = TONES.find((t) => t === variants.tone) ?? 'muted';
  const size = SIZES.find((s) => s === variants.size) ?? 'md';
  const vars = knobVars('text', styles, {
    raw: TONES.map((t) => `${t}Color`),
    px: SIZES.map((s) => `${s}Size`),
  });
  return (
    <Stack gap={20} style={{ ...vars, width: 360 }}>
      <Text as="p" tone={tone} size={size}>Configured price, each</Text>
      <Stack gap={6}>
        {TONES.map((t) => (
          <Text key={t} tone={t} size={size}>{`${t[0].toUpperCase()}${t.slice(1)}`}</Text>
        ))}
      </Stack>
      <Text as="p" tone={tone} size={size} lines={2}>{LONG}</Text>
    </Stack>
  );
}
