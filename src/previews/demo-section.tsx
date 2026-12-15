import type { CSSProperties, ReactNode } from 'react';

/**
 * The small uppercase caption above each block of a preview's canvas
 * ("default state", "Interactive", …). Exported for the odd caption that sits
 * outside a {@link DemoSection}.
 */
export const demoSectionLabel: CSSProperties = {
  fontSize: 11,
  color: 'var(--color-text-muted)',
  marginBottom: 12,
  letterSpacing: 0.5,
  textTransform: 'uppercase',
};

const dividedStyle: CSSProperties = { borderTop: '1px solid var(--color-border)', paddingTop: 16 };

export interface DemoSectionProps {
  /** Caption text; may mix in knob values (`<>{state} state</>`). */
  label: ReactNode;
  /** Draw a rule above the section, separating it from the one before. */
  divided?: boolean;
  children?: ReactNode;
}

/**
 * One captioned block of a preview's canvas — typically the static
 * state showcase, then a `divided` "Interactive" block with the live atom.
 * Previews only, like `knob-vars`: not part of any public entry.
 */
export function DemoSection({ label, divided = false, children }: DemoSectionProps) {
  return (
    <div style={divided ? dividedStyle : undefined}>
      <div style={demoSectionLabel}>{label}</div>
      {children}
    </div>
  );
}
