import { useState, type CSSProperties } from 'react';

import type { PreviewProps } from '@/previews/types';
import { ButtonDanger, ButtonGhost, ButtonPrimary, ButtonSecondary, ButtonTertiary } from '@/ui';
import { ButtonIcon } from '@/ui';
import { Icon } from '@/ui';
import { getIcon } from '@/ui';

type PlainButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'ghost' | 'danger';

/**
 * State-aware props for plain buttons that adopt the per-state knob pattern.
 *
 * Every knob is projected as the custom property the stylesheet reads (e.g.
 * `--uxm-button-primary-background-color`), never as an inline colour, so the
 * canvas paints through the production rules and a real pointer `:hover`
 * still works in the default state.
 *
 * A forced state (hover / active / focus picked in the panel) adds the
 * button's own `--state-<state>` class, which shares its rule with the real
 * pseudo-class: the forced look is the stylesheet's, not a copy of its logic
 * that drifts when the rule changes. Disabled is the real `disabled` attribute.
 */
function plainButtonStateProps(
  props: PreviewProps,
  variant: PlainButtonVariant,
): { style: CSSProperties; disabled: boolean; className?: string } {
  const { styles, variants } = props;
  const state = (variants.state as string) ?? 'default';
  const forced = state === 'hover' || state === 'active' || state === 'focus';

  const gapVar = `--uxm-button-${variant}-gap` as const;
  // The primary's hover / active border falls back to its resting border
  // colour, so at the default (`transparent`) it stays unset here, as a saved
  // theme leaves it: projected, a resting colour set alone would vanish on
  // hover in the canvas while an app keeps it.
  const stateBorder = (value: unknown) =>
    variant === 'primary' && value === 'transparent' ? undefined : (value as string | undefined);
  const style: CSSProperties = {
    [`--uxm-button-${variant}-background-color`]: styles.backgroundColor as string | undefined,
    [`--uxm-button-${variant}-color`]: styles.color as string | undefined,
    [`--uxm-button-${variant}-border-color`]: styles.borderColor as string | undefined,
    [`--uxm-button-${variant}-hover-background-color`]: styles.hoverBackgroundColor as string | undefined,
    [`--uxm-button-${variant}-hover-color`]: styles.hoverColor as string | undefined,
    [`--uxm-button-${variant}-hover-border-color`]: stateBorder(styles.hoverBorderColor),
    [`--uxm-button-${variant}-active-background-color`]: styles.activeBackgroundColor as string | undefined,
    [`--uxm-button-${variant}-active-color`]: styles.activeColor as string | undefined,
    [`--uxm-button-${variant}-active-border-color`]: stateBorder(styles.activeBorderColor),
    [`--uxm-button-${variant}-focus-ring-color`]: styles.focusRingColor as string | undefined,
    [`--uxm-button-${variant}-focus-ring-width`]: styles.focusRingWidth != null ? `${styles.focusRingWidth}px` : undefined,
    [`--uxm-button-${variant}-focus-ring-offset`]: styles.focusRingOffset != null ? `${styles.focusRingOffset}px` : undefined,
    [`--uxm-button-${variant}-focus-color`]: styles.focusColor as string | undefined,
    [`--uxm-button-${variant}-disabled-opacity`]:
      styles.disabledOpacity != null ? String(styles.disabledOpacity) : undefined,
    [`--uxm-button-${variant}-disabled-color`]: styles.disabledColor as string | undefined,
    // Geometry and type, through the same var layer as the colours.
    [`--uxm-button-${variant}-border-radius`]: styles.borderRadius != null ? `${styles.borderRadius}px` : undefined,
    [`--uxm-button-${variant}-border-width`]: styles.borderWidth != null ? `${styles.borderWidth}px` : undefined,
    [`--uxm-button-${variant}-padding-y`]: styles.paddingY != null ? `${styles.paddingY}px` : undefined,
    [`--uxm-button-${variant}-padding-x`]: styles.paddingX != null ? `${styles.paddingX}px` : undefined,
    [`--uxm-button-${variant}-font-size`]: styles.fontSize != null ? `${styles.fontSize}px` : undefined,
    [`--uxm-button-${variant}-font-weight`]: styles.fontWeight != null ? String(styles.fontWeight) : undefined,
    [`--uxm-button-${variant}-text-transform`]: styles.textTransform as string | undefined,
    // Projected only once set: unset, the label inherits its wrapping.
    [`--uxm-button-${variant}-white-space`]: styles.whiteSpace && styles.whiteSpace !== 'inherit' ? (styles.whiteSpace as string) : undefined,
    [`--uxm-button-${variant}-letter-spacing`]: styles.letterSpacing != null ? `${styles.letterSpacing}em` : undefined,
    [gapVar]: styles.gap != null ? `${styles.gap}px` : undefined,
  } as CSSProperties;

  return {
    style,
    disabled: state === 'disabled',
    className: forced ? `uxm-button-${variant}--state-${state}` : undefined,
  };
}

export function ButtonPreview(props: PreviewProps) {
  const { componentId } = props;

  if (componentId === 'button-icon') {
    return <ButtonIconStatePreview {...props} />;
  }

  if (componentId === 'button-secondary') {
    const { style, disabled, className } = plainButtonStateProps(props, 'secondary');
    return (
      <ButtonSecondary
        className={className}
        style={style}
        disabled={disabled}
      >
        Secondary Button
      </ButtonSecondary>
    );
  }

  if (componentId === 'button-tertiary') {
    const { style, disabled, className } = plainButtonStateProps(props, 'tertiary');
    return (
      <ButtonTertiary
        className={className}
        style={style}
        disabled={disabled}
      >
        Tertiary Button
      </ButtonTertiary>
    );
  }

  if (componentId === 'button-ghost') {
    const { style, disabled, className } = plainButtonStateProps(props, 'ghost');
    return (
      <ButtonGhost className={className} style={style} disabled={disabled}>
        Ghost Button
      </ButtonGhost>
    );
  }

  if (componentId === 'button-danger') {
    const { style, disabled, className } = plainButtonStateProps(props, 'danger');
    return (
      <ButtonDanger
        className={className}
        style={style}
        disabled={disabled}
      >
        Delete
      </ButtonDanger>
    );
  }

  const { style, disabled, className } = plainButtonStateProps(props, 'primary');
  return (
    <ButtonPrimary className={className} style={style} disabled={disabled}>
      Primary Button
    </ButtonPrimary>
  );
}

/**
 * Renders the real <ButtonIcon> so the editor preview exercises the same
 * `.uxm-button-icon` CSS path as production. Forced states (hover/active/
 * disabled chosen in the panel) override the live pointer state so designers
 * can see each state without interaction.
 */
function ButtonIconStatePreview({ styles, variants }: PreviewProps) {
  const glyph = (variants.glyph as string) ?? 'plus';
  const state = (variants.state as string) ?? 'default';
  const def = getIcon(glyph);

  const [hover, setHover] = useState(false);
  const [pressed, setPressed] = useState(false);
  const forced = state !== 'default';
  const isHover = forced ? state === 'hover' : hover;
  const isPressed = forced ? state === 'active' : pressed;
  const isFocused = state === 'focus';
  const isDisabled = state === 'disabled';

  const iconSize = styles.iconSize as number;

  // Resolve current-state visible values for forced-state preview. Default
  // state skips direct overrides so real `:hover` / `:active` rules win;
  // see plainButtonStateStyle for the full rationale.
  const currentBg = isDisabled
    ? (styles.backgroundColor as string)
    : isPressed
    ? (styles.activeBackgroundColor as string)
    : isHover
    ? (styles.hoverBackgroundColor as string)
    : (styles.backgroundColor as string);
  const currentColor = isDisabled
    ? (styles.disabledColor as string)
    : isPressed
    ? (styles.activeColor as string)
    : isHover
    ? (styles.hoverColor as string)
    : isFocused
    ? (styles.focusColor as string)
    : (styles.color as string);

  const forcedDirectOverrides: CSSProperties = forced
    ? { backgroundColor: currentBg, color: currentColor }
    : {};

  const cssVars: CSSProperties = {
    '--uxm-button-icon-size': `${styles.size}px`,
    '--uxm-button-icon-icon-size': `${iconSize}px`,
    '--uxm-button-icon-background-color': styles.backgroundColor as string,
    '--uxm-button-icon-color': styles.color as string,
    '--uxm-button-icon-hover-background-color': styles.hoverBackgroundColor as string,
    '--uxm-button-icon-hover-color': styles.hoverColor as string,
    '--uxm-button-icon-active-background-color': styles.activeBackgroundColor as string,
    '--uxm-button-icon-active-color': styles.activeColor as string,
    '--uxm-button-icon-focus-ring-color': styles.focusRingColor as string,
    '--uxm-button-icon-focus-color': styles.focusColor as string,
    '--uxm-button-icon-disabled-opacity': (styles.disabledOpacity as number).toString(),
    '--uxm-button-icon-disabled-color': styles.disabledColor as string,
    ...forcedDirectOverrides,
    borderRadius: styles.borderRadius as number,
    ...(isFocused ? {
      outline: `2px solid ${styles.focusRingColor as string}`,
      outlineOffset: 2,
    } : {}),
  } as CSSProperties;

  return (
    <div style={{ padding: 16, display: 'inline-flex' }}>
      <ButtonIcon
        aria-label={def?.label ?? glyph}
        disabled={isDisabled}
        onMouseEnter={() => !forced && setHover(true)}
        onMouseLeave={() => {
          if (!forced) {
            setHover(false);
            setPressed(false);
          }
        }}
        onMouseDown={() => !forced && setPressed(true)}
        onMouseUp={() => !forced && setPressed(false)}
        style={cssVars}
      >
        <Icon glyph={glyph} size={iconSize} />
      </ButtonIcon>
    </div>
  );
}
