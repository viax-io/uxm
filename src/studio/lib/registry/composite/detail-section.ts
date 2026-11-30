import type { ComponentDef } from '../../types';

export const detailSectionDef: ComponentDef = {
  id: 'detail-section',
  name: 'Detail Section',
  category: 'Display',
  description: 'Card-like section with icon header, title/subtitle, and an accent rail.',
  styleProperties: [
    { key: 'backgroundColor', label: 'Background', control: 'color', defaultValue: 'var(--color-card)', section: 'colors' },
    { key: 'background', label: 'Background Image or Gradient', control: 'text', defaultValue: '', section: 'colors' },
    { key: 'borderColor', label: 'Border Color', control: 'color', defaultValue: 'var(--color-border)', section: 'colors' },
    { key: 'borderRadius', label: 'Border Radius', control: 'slider', defaultValue: 4, min: 0, max: 20, step: 1, unit: 'px' },
    { key: 'borderTopWidth', label: 'Top Border Width', control: 'slider', defaultValue: 1, min: 0, max: 8, step: 1, unit: 'px', section: 'edges' },
    { key: 'borderTopColor', label: 'Top Border Color', control: 'color', defaultValue: 'var(--color-border)', section: 'edges' },
    { key: 'borderBottomWidth', label: 'Bottom Border Width', control: 'slider', defaultValue: 1, min: 0, max: 8, step: 1, unit: 'px', section: 'edges' },
    { key: 'borderBottomColor', label: 'Bottom Border Color', control: 'color', defaultValue: 'var(--color-border)', section: 'edges' },
    { key: 'padding', label: 'Padding', control: 'number', defaultValue: 20, min: 8, max: 40, step: 2, unit: 'px' },
    { key: 'iconBg', label: 'Icon Bg', control: 'color', defaultValue: 'var(--color-surface-alt)', section: 'colors' },
    { key: 'iconColor', label: 'Icon Color', control: 'color', defaultValue: 'var(--color-text-muted)', section: 'colors' },
    { key: 'titleSize', label: 'Title Size', control: 'number', defaultValue: 15, min: 12, max: 22, step: 1, unit: 'px' },
    { key: 'titleTextTransform', label: 'Text Transform', control: 'select', defaultValue: 'inherit', followsBrand: true, options: ['inherit', 'none', 'uppercase', 'capitalize', 'lowercase'] },
    { key: 'titleLetterSpacing', label: 'Letter Spacing', control: 'number', defaultValue: 0, followsBrand: true, min: -0.05, max: 0.2, step: 0.01, unit: 'em' },
    { key: 'subtitleColor', label: 'Subtitle Color', control: 'color', defaultValue: 'var(--color-text-muted)', section: 'colors' },
    { key: 'accentWidth', label: 'Accent Rail Width', control: 'slider', defaultValue: 3, min: 0, max: 8, step: 1, unit: 'px' },
    { key: 'accentColor', label: 'Accent Color', control: 'color', defaultValue: 'var(--color-accent)', section: 'colors' },
  ],
  layoutVariants: [],
};
