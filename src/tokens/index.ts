export interface ThemeToken {
  name: string;
  variable: string;
  cssVar: string;
  hex: string;
  darkHex: string;
  group: 'surfaces' | 'text' | 'borders' | 'accent' | 'highlights' | 'categories' | 'categorical' | 'semantic';
  /**
   * Promoted into Brand Settings' Identity section as a top-level brand knob
   * (the full token list stays the expert layer). Curated HERE, in the
   * canonical catalog, so the promotion survives token reshuffles — a
   * hardcoded list in the editor would silently drift. Keep this rare: it
   * only earns its place on tokens that FAN OUT (the accent base drives the
   * whole ramp), not ones that merely relocate a row.
   */
  identity?: boolean;
}

export const themeTokens: ThemeToken[] = [
  // ── Surfaces ──
  { name: 'Surface', variable: 'var(--color-surface)', cssVar: '--color-surface', hex: '#F8F7F6', darkHex: '#232220', group: 'surfaces' },
  { name: 'Surface Alt', variable: 'var(--color-surface-alt)', cssVar: '--color-surface-alt', hex: '#F2F1F0', darkHex: '#2A2927', group: 'surfaces' },
  { name: 'Card', variable: 'var(--color-card)', cssVar: '--color-card', hex: '#FFFFFF', darkHex: '#1B1A18', group: 'surfaces' },

  // ── Text ──
  { name: 'Text', variable: 'var(--color-text)', cssVar: '--color-text', hex: '#1E1E1E', darkHex: '#F5F5F5', group: 'text' },
  { name: 'Text Strong', variable: 'var(--color-text-strong)', cssVar: '--color-text-strong', hex: '#4A4A4A', darkHex: '#C8C8C8', group: 'text' },
  { name: 'Text Muted', variable: 'var(--color-text-muted)', cssVar: '--color-text-muted', hex: '#6E6A64', darkHex: '#A3A3A3', group: 'text' },
  { name: 'Text Subtle', variable: 'var(--color-text-subtle)', cssVar: '--color-text-subtle', hex: '#8A857D', darkHex: '#6E6E6E', group: 'text' },
  { name: 'Text Inverse', variable: 'var(--color-text-inverse)', cssVar: '--color-text-inverse', hex: '#FFFFFF', darkHex: '#1B1A18', group: 'text' },

  // ── Borders ──
  { name: 'Border', variable: 'var(--color-border)', cssVar: '--color-border', hex: '#EBEBEA', darkHex: '#444240', group: 'borders' },

  // ── Accent ── (brand colour first; the others derive from its hue)
  { name: 'Accent', variable: 'var(--color-accent)', cssVar: '--color-accent', hex: '#3ECC87', darkHex: '#4FD99A', group: 'accent', identity: true },
  { name: 'Accent Subtle', variable: 'var(--color-accent-subtle)', cssVar: '--color-accent-subtle', hex: '#ECF8F0', darkHex: '#1A4A2C', group: 'accent' },
  { name: 'Accent Light', variable: 'var(--color-accent-light)', cssVar: '--color-accent-light', hex: '#90E9B8', darkHex: '#3AA36A', group: 'accent' },
  { name: 'Accent Bold', variable: 'var(--color-accent-bold)', cssVar: '--color-accent-bold', hex: '#1E7150', darkHex: '#8AE6B4', group: 'accent' },

  // ── Highlights ──
  { name: 'Highlight Warm', variable: 'var(--color-highlight-warm)', cssVar: '--color-highlight-warm', hex: '#FCD0A1', darkHex: '#8A5A2B', group: 'highlights' },
  { name: 'Highlight Cool', variable: 'var(--color-highlight-cool)', cssVar: '--color-highlight-cool', hex: '#C3BEF7', darkHex: '#4D4A7F', group: 'highlights' },
  { name: 'On Highlight Warm', variable: 'var(--color-on-highlight-warm)', cssVar: '--color-on-highlight-warm', hex: '#7C6B3E', darkHex: '#FCD0A1', group: 'highlights' },
  { name: 'On Highlight Cool', variable: 'var(--color-on-highlight-cool)', cssVar: '--color-on-highlight-cool', hex: '#5B54A0', darkHex: '#C3BEF7', group: 'highlights' },

  // ── Category markers ──
  { name: 'Composite', variable: 'var(--color-category-composite)', cssVar: '--color-category-composite', hex: '#F472B6', darkHex: '#F9A8D4', group: 'categories' },
  { name: 'Diagram', variable: 'var(--color-category-diagram)', cssVar: '--color-category-diagram', hex: '#6366F1', darkHex: '#818CF8', group: 'categories' },

  // ── Categorical ── (`<Tag color>`: colours with no status meaning)
  { name: 'Purple Bg', variable: 'var(--color-purple-bg)', cssVar: '--color-purple-bg', hex: '#FAF5FF', darkHex: '#2E1F47', group: 'categorical' },
  { name: 'Purple Text', variable: 'var(--color-purple-text)', cssVar: '--color-purple-text', hex: '#6B21A8', darkHex: '#D8B4FE', group: 'categorical' },
  { name: 'Purple Border', variable: 'var(--color-purple-border)', cssVar: '--color-purple-border', hex: '#E9D5FF', darkHex: '#553A7F', group: 'categorical' },
  { name: 'Magenta Bg', variable: 'var(--color-magenta-bg)', cssVar: '--color-magenta-bg', hex: '#FDF4FF', darkHex: '#3D1A42', group: 'categorical' },
  { name: 'Magenta Text', variable: 'var(--color-magenta-text)', cssVar: '--color-magenta-text', hex: '#86198F', darkHex: '#F0ABFC', group: 'categorical' },
  { name: 'Magenta Border', variable: 'var(--color-magenta-border)', cssVar: '--color-magenta-border', hex: '#F5D0FE', darkHex: '#6B3473', group: 'categorical' },
  { name: 'Teal Bg', variable: 'var(--color-teal-bg)', cssVar: '--color-teal-bg', hex: '#F0FDFA', darkHex: '#133A37', group: 'categorical' },
  { name: 'Teal Text', variable: 'var(--color-teal-text)', cssVar: '--color-teal-text', hex: '#115E59', darkHex: '#5EEAD4', group: 'categorical' },
  { name: 'Teal Border', variable: 'var(--color-teal-border)', cssVar: '--color-teal-border', hex: '#99F6E4', darkHex: '#245F59', group: 'categorical' },
  { name: 'Cyan Bg', variable: 'var(--color-cyan-bg)', cssVar: '--color-cyan-bg', hex: '#ECFEFF', darkHex: '#133744', group: 'categorical' },
  { name: 'Cyan Text', variable: 'var(--color-cyan-text)', cssVar: '--color-cyan-text', hex: '#155E75', darkHex: '#67E8F9', group: 'categorical' },
  { name: 'Cyan Border', variable: 'var(--color-cyan-border)', cssVar: '--color-cyan-border', hex: '#A5F3FC', darkHex: '#22596B', group: 'categorical' },
  { name: 'Orange Bg', variable: 'var(--color-orange-bg)', cssVar: '--color-orange-bg', hex: '#FFF7ED', darkHex: '#3D2618', group: 'categorical' },
  { name: 'Orange Text', variable: 'var(--color-orange-text)', cssVar: '--color-orange-text', hex: '#9A3412', darkHex: '#FDBA74', group: 'categorical' },
  { name: 'Orange Border', variable: 'var(--color-orange-border)', cssVar: '--color-orange-border', hex: '#FED7AA', darkHex: '#6B4128', group: 'categorical' },

  // ── Semantic ──
  { name: 'Success Bg', variable: 'var(--color-success-bg)', cssVar: '--color-success-bg', hex: '#F0FDF4', darkHex: '#1A3924', group: 'semantic' },
  { name: 'Success Text', variable: 'var(--color-success-text)', cssVar: '--color-success-text', hex: '#166534', darkHex: '#86EFAC', group: 'semantic' },
  { name: 'Success Border', variable: 'var(--color-success-border)', cssVar: '--color-success-border', hex: '#BBF7D0', darkHex: '#2F6040', group: 'semantic' },
  { name: 'Warning Bg', variable: 'var(--color-warning-bg)', cssVar: '--color-warning-bg', hex: '#FFFBEB', darkHex: '#3A2D1B', group: 'semantic' },
  { name: 'Warning Text', variable: 'var(--color-warning-text)', cssVar: '--color-warning-text', hex: '#92400E', darkHex: '#FCD34D', group: 'semantic' },
  { name: 'Warning Border', variable: 'var(--color-warning-border)', cssVar: '--color-warning-border', hex: '#FDE68A', darkHex: '#5E4D30', group: 'semantic' },
  { name: 'Danger Bg', variable: 'var(--color-danger-bg)', cssVar: '--color-danger-bg', hex: '#FEF2F2', darkHex: '#3A2022', group: 'semantic' },
  { name: 'Danger Text', variable: 'var(--color-danger-text)', cssVar: '--color-danger-text', hex: '#991B1B', darkHex: '#FCA5A5', group: 'semantic' },
  { name: 'Danger Border', variable: 'var(--color-danger-border)', cssVar: '--color-danger-border', hex: '#FECACA', darkHex: '#5E3034', group: 'semantic' },
  { name: 'Info Bg', variable: 'var(--color-info-bg)', cssVar: '--color-info-bg', hex: '#EFF6FF', darkHex: '#1A2E4C', group: 'semantic' },
  { name: 'Info Text', variable: 'var(--color-info-text)', cssVar: '--color-info-text', hex: '#1E40AF', darkHex: '#93C5FD', group: 'semantic' },
  { name: 'Info Border', variable: 'var(--color-info-border)', cssVar: '--color-info-border', hex: '#BFDBFE', darkHex: '#31507F', group: 'semantic' },
];

/**
 * An elevation token: a whole `box-shadow` value, or a colour (Card Shadow
 * Color, which Card's `shadow` composes its own shadow from, and Shadow Ink,
 * which Menu, Listbox, Calendar, BulkActionBar and DataTable's scroll seam mix
 * theirs from — see
 * `isShadowColorToken`). Kept apart from `themeTokens` because elevation is
 * not a brand colour: it has no swatch in the palette and no contrast to
 * check. Brand Settings edits these as text, per theme, into the same
 * `brand.tokens` map the colours use; `flatShadowTokens()` is the set a theme
 * writes to have no shadows at all.
 *
 * Mirrors `index.css` (`:root` for `light`, `[data-theme="dark"]` for `dark`);
 * `scripts/check-token-parity.mjs` fails when the two drift. `--shadow-modal`
 * is left out: it is an alias of `--shadow-2xl`, so it follows that one.
 */
export interface ShadowToken {
  name: string;
  cssVar: string;
  light: string;
  dark: string;
}

export const shadowTokens: ShadowToken[] = [
  { name: 'Shadow XS', cssVar: '--shadow-xs', light: '0 1px 2px rgba(0, 0, 0, 0.06)', dark: '0 1px 2px rgba(0, 0, 0, 0.30)' },
  { name: 'Shadow SM', cssVar: '--shadow-sm', light: '0 1px 3px rgba(0, 0, 0, 0.10)', dark: '0 1px 3px rgba(0, 0, 0, 0.40)' },
  { name: 'Shadow MD', cssVar: '--shadow-md', light: '0 4px 12px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.04)', dark: '0 4px 12px rgba(0, 0, 0, 0.35), 0 1px 3px rgba(0, 0, 0, 0.25)' },
  { name: 'Shadow LG', cssVar: '--shadow-lg', light: '0 6px 20px rgba(0, 0, 0, 0.10)', dark: '0 6px 20px rgba(0, 0, 0, 0.45)' },
  { name: 'Shadow XL', cssVar: '--shadow-xl', light: '0 8px 24px rgba(0, 0, 0, 0.12)', dark: '0 8px 24px rgba(0, 0, 0, 0.50)' },
  { name: 'Shadow 2XL', cssVar: '--shadow-2xl', light: '0 24px 48px rgba(0, 0, 0, 0.18)', dark: '0 24px 48px rgba(0, 0, 0, 0.55)' },
  { name: 'Card Shadow', cssVar: '--shadow-card', light: '0 1px 2px rgba(0, 0, 0, 0.04), 0 4px 12px rgba(0, 0, 0, 0.04)', dark: '0 1px 2px rgba(0, 0, 0, 0.30), 0 4px 12px rgba(0, 0, 0, 0.25)' },
  { name: 'Card Shadow Color', cssVar: '--shadow-card-color', light: 'rgba(0, 0, 0, 0.12)', dark: 'rgba(0, 0, 0, 0.30)' },
  { name: 'Shadow Ink', cssVar: '--shadow-ink', light: '#000000', dark: '#000000' },
];

/**
 * The shadow tokens that hold a colour rather than a whole `box-shadow`: a
 * theme removes those with `transparent`, the rest with `none`.
 */
export function isShadowColorToken(cssVar: string): boolean {
  return cssVar === '--shadow-card-color' || cssVar === '--shadow-ink';
}

/**
 * The `brand.tokens` values for one theme that remove every shadow an atom
 * paints for elevation: each whole shadow `none`, each shadow colour
 * `transparent`. Focus rings and inset bars are not shadows and stay.
 */
export function flatShadowTokens(): Record<string, string> {
  return Object.fromEntries(
    shadowTokens.map((tok) => [tok.cssVar, isShadowColorToken(tok.cssVar) ? 'transparent' : 'none']),
  );
}

/** Look up a token by its CSS variable string */
export function findToken(value: string): ThemeToken | undefined {
  return themeTokens.find((t) => t.variable === value);
}

/** Check if a value is a theme token reference (vs a raw hex) */
export function isTokenValue(value: string): boolean {
  return value.startsWith('var(--color-');
}

/** Get the display hex for a value — resolves tokens to their hex, passes through raw hex */
export function resolveHex(value: string): string {
  const token = findToken(value);
  return token ? token.hex : value;
}
