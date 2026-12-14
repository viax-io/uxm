import { ICON_OPTIONS } from '@/ui';

import { disabledKnobs, focusKnobs, labelTypeKnobs, STATE_VARIANT, stateColorKnobs } from './knobs';

import type { ComponentDef } from '../types';

export const buttonsDefs: ComponentDef[] = [
  // ── Buttons ──
  {
    id: 'button-primary',
    name: 'Button — Primary',
    category: 'Buttons',
    description: 'Primary call-to-action button with solid background.',
    styleProperties: [
      // State-scoped colors — Tag-style filter via showWhen. Designers tune
      // background + text per state. Hover shades accent-bold slightly toward
      // text (contrast-safe with white text — a brighter accent would fail);
      // active returns to bold. Matches the atom's `--uxm-button-primary-*`
      // fallbacks so the studio default equals the shipped default.
      // Border: none by default (transparent, width 0). Hover and active
      // follow the resting border colour unless set.
      ...stateColorKnobs('default', { background: 'var(--color-accent-bold)', color: 'var(--color-text-inverse)', border: 'transparent' }),
      ...stateColorKnobs('hover', { background: 'color-mix(in srgb, var(--color-accent-bold) 88%, var(--color-text))', color: 'var(--color-text-inverse)', border: 'transparent' }),
      ...stateColorKnobs('active', { background: 'var(--color-accent-bold)', color: 'var(--color-text-inverse)', border: 'transparent' }),
      ...focusKnobs({ ringColor: 'var(--color-accent)', color: 'var(--color-text-inverse)' }),
      ...disabledKnobs('var(--color-text-inverse)'),
      // Shared style — always visible.
      { key: 'borderRadius', label: 'Border Radius', control: 'slider', defaultValue: 8, min: 0, max: 24, step: 1, unit: 'px' },
      { key: 'borderWidth', label: 'Border Width', control: 'number', defaultValue: 0, min: 0, max: 4, step: 0.5, unit: 'px' },
      { key: 'paddingX', label: 'Padding X', control: 'number', defaultValue: 20, min: 4, max: 48, step: 2, unit: 'px' },
      { key: 'paddingY', label: 'Padding Y', control: 'number', defaultValue: 10, min: 2, max: 24, step: 2, unit: 'px' },
      { key: 'fontSize', label: 'Font Size', control: 'number', defaultValue: 14, min: 10, max: 24, step: 1, unit: 'px' },
      ...labelTypeKnobs('600'),
      { key: 'gap', label: 'Icon Gap', control: 'number', defaultValue: 8, min: 0, max: 16, step: 1, unit: 'px' },
    ],
    layoutVariants: [STATE_VARIANT],
    events: [
      { name: 'onClick', description: 'Fires on mouse click or Enter/Space activation while focused.', payload: 'MouseEvent<HTMLButtonElement>' },
      { name: 'onFocus', description: 'Fires when the button receives keyboard focus.', payload: 'FocusEvent' },
      { name: 'onBlur', description: 'Fires when the button loses keyboard focus.', payload: 'FocusEvent' },
    ],
    api: {
      importPath: '@viax.io/uxm/ui',
      importNames: 'ButtonPrimary',
      props: [
        { name: 'children', type: 'ReactNode', description: 'Button label — text, icon, or both.' },
        { name: 'onClick', type: '(e: MouseEvent<HTMLButtonElement>) => void', description: 'Click handler.' },
        { name: 'disabled', type: 'boolean', defaultValue: 'false', description: 'Disables the button and prevents interaction.' },
        { name: 'type', type: '"button" | "submit" | "reset"', defaultValue: '"button"', description: "Native button type. Defaults to 'button' to avoid accidental form submits." },
        { name: 'className', type: 'string', description: "Extra classes appended after the atom's own `uxm-button-primary`." },
        { name: '...rest', type: 'ButtonHTMLAttributes<HTMLButtonElement>', description: 'All other native button attributes (aria-label, tabIndex, etc.) pass through to the underlying <button>.' },
      ],
    },
  },
  {
    id: 'button-secondary',
    name: 'Button — Secondary',
    category: 'Buttons',
    description: 'Secondary button with border outline.',
    styleProperties: [
      ...stateColorKnobs('default', { background: 'var(--color-card)', color: 'var(--color-accent-bold)', border: 'var(--color-accent-bold)' }),
      ...stateColorKnobs('hover', { background: 'var(--color-accent-subtle)', color: 'var(--color-accent-bold)', border: 'var(--color-accent-bold)' }),
      ...stateColorKnobs('active', { background: 'var(--color-accent-bold)', color: 'var(--color-text-inverse)', border: 'var(--color-accent-bold)' }),
      ...focusKnobs({ ringColor: 'var(--color-accent)', color: 'var(--color-accent-bold)' }),
      ...disabledKnobs('var(--color-accent-bold)'),
      // Shared style
      { key: 'borderRadius', label: 'Border Radius', control: 'slider', defaultValue: 8, min: 0, max: 24, step: 1, unit: 'px' },
      { key: 'borderWidth', label: 'Border Width', control: 'number', defaultValue: 1.5, min: 0, max: 4, step: 0.5, unit: 'px' },
      { key: 'paddingX', label: 'Padding X', control: 'number', defaultValue: 20, min: 4, max: 48, step: 2, unit: 'px' },
      { key: 'paddingY', label: 'Padding Y', control: 'number', defaultValue: 10, min: 2, max: 24, step: 2, unit: 'px' },
      { key: 'fontSize', label: 'Font Size', control: 'number', defaultValue: 14, min: 10, max: 24, step: 1, unit: 'px' },
      ...labelTypeKnobs('600'),
      { key: 'gap', label: 'Icon Gap', control: 'number', defaultValue: 8, min: 0, max: 16, step: 1, unit: 'px' },
    ],
    layoutVariants: [STATE_VARIANT],
    events: [
      { name: 'onClick', description: 'Fires on mouse click or Enter/Space activation while focused.', payload: 'MouseEvent<HTMLButtonElement>' },
      { name: 'onFocus', description: 'Fires when the button receives keyboard focus.', payload: 'FocusEvent' },
      { name: 'onBlur', description: 'Fires when the button loses keyboard focus.', payload: 'FocusEvent' },
    ],
  },
  {
    id: 'button-tertiary',
    name: 'Button — Tertiary',
    category: 'Buttons',
    description: 'Neutral outlined button for Cancel-style and supporting actions.',
    styleProperties: [
      ...stateColorKnobs('default', { background: 'transparent', color: 'var(--color-text)', border: 'var(--color-border)' }),
      ...stateColorKnobs('hover', { background: 'var(--color-surface-alt)', color: 'var(--color-text)', border: 'var(--color-border)' }),
      ...stateColorKnobs('active', { background: 'var(--color-surface)', color: 'var(--color-text)', border: 'var(--color-text-muted)' }),
      ...focusKnobs({ ringColor: 'var(--color-accent)', color: 'var(--color-text)' }),
      ...disabledKnobs('var(--color-text-muted)'),
      // Shared style
      { key: 'borderRadius', label: 'Border Radius', control: 'slider', defaultValue: 8, min: 0, max: 24, step: 1, unit: 'px' },
      { key: 'borderWidth', label: 'Border Width', control: 'number', defaultValue: 1, min: 0, max: 4, step: 0.5, unit: 'px' },
      { key: 'paddingX', label: 'Padding X', control: 'number', defaultValue: 20, min: 4, max: 48, step: 2, unit: 'px' },
      { key: 'paddingY', label: 'Padding Y', control: 'number', defaultValue: 10, min: 2, max: 24, step: 2, unit: 'px' },
      { key: 'fontSize', label: 'Font Size', control: 'number', defaultValue: 14, min: 10, max: 24, step: 1, unit: 'px' },
      ...labelTypeKnobs('600'),
      { key: 'gap', label: 'Icon Gap', control: 'number', defaultValue: 8, min: 0, max: 16, step: 1, unit: 'px' },
    ],
    layoutVariants: [STATE_VARIANT],
    events: [
      { name: 'onClick', description: 'Fires on mouse click or Enter/Space activation while focused.', payload: 'MouseEvent<HTMLButtonElement>' },
      { name: 'onFocus', description: 'Fires when the button receives keyboard focus.', payload: 'FocusEvent' },
      { name: 'onBlur', description: 'Fires when the button loses keyboard focus.', payload: 'FocusEvent' },
    ],
  },
  {
    id: 'button-ghost',
    name: 'Button — Ghost',
    category: 'Buttons',
    description: 'Transparent button with text-only styling.',
    styleProperties: [
      // Default — no bg fill, text only.
      ...stateColorKnobs('default', { background: 'transparent', color: 'var(--color-accent-bold)' }),
      // Hover — get a subtle surface fill to telegraph interactivity.
      ...stateColorKnobs('hover', { background: 'var(--color-surface-alt)', color: 'var(--color-accent-bold)' }),
      ...stateColorKnobs('active', { background: 'var(--color-surface)', color: 'var(--color-accent)' }),
      ...focusKnobs({ ringColor: 'var(--color-accent)', color: 'var(--color-accent-bold)' }),
      ...disabledKnobs('var(--color-accent-bold)'),
      // Shared style
      { key: 'borderRadius', label: 'Border Radius', control: 'slider', defaultValue: 8, min: 0, max: 24, step: 1, unit: 'px' },
      { key: 'paddingX', label: 'Padding X', control: 'number', defaultValue: 20, min: 4, max: 48, step: 2, unit: 'px' },
      { key: 'paddingY', label: 'Padding Y', control: 'number', defaultValue: 10, min: 2, max: 24, step: 2, unit: 'px' },
      { key: 'fontSize', label: 'Font Size', control: 'number', defaultValue: 14, min: 10, max: 24, step: 1, unit: 'px' },
      ...labelTypeKnobs('500'),
      { key: 'gap', label: 'Icon Gap', control: 'number', defaultValue: 8, min: 0, max: 16, step: 1, unit: 'px' },
    ],
    layoutVariants: [STATE_VARIANT],
    events: [
      { name: 'onClick', description: 'Fires on mouse click or Enter/Space activation while focused.', payload: 'MouseEvent<HTMLButtonElement>' },
      { name: 'onFocus', description: 'Fires when the button receives keyboard focus.', payload: 'FocusEvent' },
      { name: 'onBlur', description: 'Fires when the button loses keyboard focus.', payload: 'FocusEvent' },
    ],
  },
  {
    id: 'button-danger',
    name: 'Button — Destructive',
    category: 'Buttons',
    description: 'Destructive (danger) action button for irreversible operations — Delete, Remove, Discard. Outlined/subtle by default (danger-tinted surface + danger text + danger border); pressing deepens to a solid danger fill so the commit-to-destroy moment reads clearly. Reuses the semantic danger token trio — no new palette tokens. Reserve for genuinely destructive actions; everything else uses the primary/secondary/tertiary family.',
    styleProperties: [
      // Default — danger-tinted surface, danger text + border.
      ...stateColorKnobs('default', { background: 'var(--color-danger-bg)', color: 'var(--color-danger-text)', border: 'var(--color-danger-border)' }),
      // Hover — deepen the tint toward the danger text colour.
      ...stateColorKnobs('hover', { background: 'var(--color-danger-border)', color: 'var(--color-danger-text)', border: 'var(--color-danger-text)' }),
      // Pressed — solid danger fill, inverse text.
      ...stateColorKnobs('active', { background: 'var(--color-danger-text)', color: 'var(--color-text-inverse)', border: 'var(--color-danger-text)' }),
      ...focusKnobs({ ringColor: 'var(--color-danger-text)', color: 'var(--color-danger-text)' }),
      ...disabledKnobs('var(--color-danger-text)'),
      // Shared style
      { key: 'borderRadius', label: 'Border Radius', control: 'slider', defaultValue: 8, min: 0, max: 24, step: 1, unit: 'px' },
      { key: 'borderWidth', label: 'Border Width', control: 'number', defaultValue: 1, min: 0, max: 4, step: 0.5, unit: 'px' },
      { key: 'paddingX', label: 'Padding X', control: 'number', defaultValue: 20, min: 4, max: 48, step: 2, unit: 'px' },
      { key: 'paddingY', label: 'Padding Y', control: 'number', defaultValue: 10, min: 2, max: 24, step: 2, unit: 'px' },
      { key: 'fontSize', label: 'Font Size', control: 'number', defaultValue: 14, min: 10, max: 24, step: 1, unit: 'px' },
      ...labelTypeKnobs('600'),
      { key: 'gap', label: 'Icon Gap', control: 'number', defaultValue: 8, min: 0, max: 16, step: 1, unit: 'px' },
    ],
    layoutVariants: [STATE_VARIANT],
    events: [
      { name: 'onClick', description: 'Fires on mouse click or Enter/Space activation while focused.', payload: 'MouseEvent<HTMLButtonElement>' },
      { name: 'onFocus', description: 'Fires when the button receives keyboard focus.', payload: 'FocusEvent' },
      { name: 'onBlur', description: 'Fires when the button loses keyboard focus.', payload: 'FocusEvent' },
    ],
    api: {
      importPath: '@viax.io/uxm/ui',
      importNames: 'ButtonDanger',
      props: [
        { name: 'children', type: 'ReactNode', description: 'Button label — text, icon, or both. Prefer an explicit verb ("Delete", "Remove").' },
        { name: 'onClick', type: '(e: MouseEvent<HTMLButtonElement>) => void', description: 'Click handler. For irreversible actions, confirm before committing.' },
        { name: 'disabled', type: 'boolean', defaultValue: 'false', description: 'Disables the button and prevents interaction.' },
        { name: 'type', type: '"button" | "submit" | "reset"', defaultValue: '"button"', description: "Native button type. Defaults to 'button' to avoid accidental form submits." },
        { name: 'className', type: 'string', description: "Extra classes appended after the atom's own `uxm-button-danger`." },
        { name: '...rest', type: 'ButtonHTMLAttributes<HTMLButtonElement>', description: 'All other native button attributes (aria-label, tabIndex, etc.) pass through to the underlying <button>.' },
      ],
    },
  },
  {
    id: 'button-with-icon',
    name: 'Button — With Icon',
    category: 'Buttons',
    description: 'Labelled button with a leading icon; outline/secondary styling.',
    styleProperties: [
      // Default — text-muted border (a step darker than tertiary's
      // `--color-border`) gives this atom a more visible outline without
      // the accent shout. Tertiary stays softer with the lightest grey border.
      ...stateColorKnobs('default', { background: 'var(--color-card)', color: 'var(--color-text-muted)', border: 'var(--color-border)' }),
      // Hover — a faint accent-subtle wash (like button-secondary), border to
      // accent and text to `--color-text`. Defaults mirror the atom's
      // `--uxm-button-with-icon-hover-*` fallbacks so the studio default equals
      // the shipped default.
      ...stateColorKnobs('hover', { background: 'var(--color-accent-subtle)', color: 'var(--color-text)', border: 'var(--color-accent)' }),
      // Active — pressing settles back to the resting card fill (like the rest
      // of the family), keeping the hover border/text. Mirrors the atom's
      // `--uxm-button-with-icon-active-*` fallbacks.
      ...stateColorKnobs('active', { background: 'var(--color-card)', color: 'var(--color-text)', border: 'var(--color-accent)' }),
      ...focusKnobs({ ringColor: 'var(--color-accent)', color: 'var(--color-text)' }),
      ...disabledKnobs('var(--color-text-muted)'),
      // Shared style
      { key: 'borderRadius', label: 'Border Radius', control: 'slider', defaultValue: 4, min: 0, max: 20, step: 1, unit: 'px' },
      { key: 'borderWidth', label: 'Border Width', control: 'number', defaultValue: 1, min: 0, max: 4, step: 0.5, unit: 'px' },
      { key: 'paddingX', label: 'Padding X', control: 'number', defaultValue: 12, min: 4, max: 32, step: 2, unit: 'px' },
      { key: 'paddingY', label: 'Padding Y', control: 'number', defaultValue: 8, min: 2, max: 16, step: 1, unit: 'px' },
      { key: 'fontSize', label: 'Font Size', control: 'number', defaultValue: 13, min: 10, max: 18, step: 1, unit: 'px' },
      ...labelTypeKnobs('500'),
      { key: 'iconSize', label: 'Icon Size', control: 'number', defaultValue: 15, min: 12, max: 24, step: 1, unit: 'px' },
      { key: 'gap', label: 'Icon Gap', control: 'number', defaultValue: 8, min: 2, max: 16, step: 1, unit: 'px' },
    ],
    layoutVariants: [STATE_VARIANT],
    events: [
      { name: 'onClick', description: 'Fires on mouse click or Enter/Space activation while focused.', payload: 'MouseEvent<HTMLButtonElement>' },
      { name: 'onFocus', description: 'Fires when the button receives keyboard focus.', payload: 'FocusEvent' },
      { name: 'onBlur', description: 'Fires when the button loses keyboard focus.', payload: 'FocusEvent' },
    ],
  },
  {
    id: 'button-icon',
    name: 'Button — Icon (deprecated)',
    category: 'Buttons',
    description: 'DEPRECATED — use Icon Button with variant="filled" (same look; its knobs live under `--uxm-icon-button-filled-*`). Kept until the next major so saved themes keep painting.',
    styleProperties: [
      // State-scoped knobs — one "States" section, filtered to the
      // currently-selected State variant via showWhen. Matches the Tag
      // convention (colors per type). Every state owns both background
      // and icon color so designers can tune contrast independently
      // (e.g. inverse icon on a bold pressed bg).
      ...stateColorKnobs('default', { background: 'var(--color-surface-alt)', color: 'var(--color-text)' }, 'Icon Color'),
      ...stateColorKnobs('hover', { background: 'var(--color-accent-subtle)', color: 'var(--color-text)' }, 'Icon Color'),
      ...stateColorKnobs('active', { background: 'var(--color-accent-bold)', color: 'var(--color-text-inverse)' }, 'Icon Color'),
      ...focusKnobs({ ringColor: 'var(--color-accent)', color: 'var(--color-text)' }, { ring: false, colorLabel: 'Icon Color' }),
      ...disabledKnobs('var(--color-text-muted)', 'Icon Color'),
      // Always-visible sizing — shared across all states.
      { key: 'size', label: 'Size', control: 'number', defaultValue: 40, min: 24, max: 64, step: 4, unit: 'px' },
      { key: 'borderRadius', label: 'Border Radius', control: 'slider', defaultValue: 8, min: 0, max: 32, step: 1, unit: 'px' },
      { key: 'iconSize', label: 'Icon Size', control: 'number', defaultValue: 18, min: 12, max: 32, step: 1, unit: 'px' },
    ],
    layoutVariants: [
      {
        key: 'glyph',
        label: 'Glyph',
        options: ICON_OPTIONS,
        defaultValue: 'plus',
      },
      STATE_VARIANT,
    ],
    events: [
      { name: 'onClick', description: 'Fires on mouse click or Enter/Space activation while focused.', payload: 'MouseEvent<HTMLButtonElement>' },
      { name: 'onFocus', description: 'Fires when the button receives keyboard focus.', payload: 'FocusEvent' },
      { name: 'onBlur', description: 'Fires when the button loses keyboard focus.', payload: 'FocusEvent' },
    ],
  },
];
