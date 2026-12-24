import { knobVars } from '@/previews/knob-vars';
import type { PreviewProps } from '@/previews/types';
import { Heading, Stack, type HeadingLevel, type HeadingSize } from '@/ui';

const SIZES: { size: HeadingSize; level: HeadingLevel; sample: string }[] = [
  { size: 'display', level: 1, sample: 'Built to carry the day' },
  { size: 'xl', level: 2, sample: 'Choose your frame' },
  { size: 'lg', level: 2, sample: 'Delivery and assembly' },
  { size: 'md', level: 3, sample: 'What happens next' },
  { size: 'sm', level: 4, sample: 'Service history' },
];

export function HeadingPreview({ styles, variants }: PreviewProps) {
  // The picked size leads, the full scale under it.
  const picked = SIZES.find((s) => s.size === variants.size) ?? SIZES[0];
  const vars = knobVars('heading', styles, {
    raw: ['color', 'textTransform', ...SIZES.flatMap(({ size }) => [`${size}Weight`, `${size}LineHeight`])],
    px: SIZES.map(({ size }) => `${size}Size`),
    em: SIZES.map(({ size }) => `${size}LetterSpacing`),
  });
  return (
    <Stack gap={40} style={{ ...vars, width: 440 }}>
      <Heading level={picked.level} size={picked.size}>{picked.sample}</Heading>
      <Stack gap={12}>
        {SIZES.filter((s) => s !== picked).map(({ size, level, sample }) => (
          <Heading key={size} level={level} size={size}>{sample}</Heading>
        ))}
      </Stack>
    </Stack>
  );
}
