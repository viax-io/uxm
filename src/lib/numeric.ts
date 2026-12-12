/**
 * Number helpers shared by the numeric atoms (NumberInput, CurrencyInput,
 * EditableCell's number editor, ColorInput). Internal: not re-exported from
 * any public barrel.
 */

/** Clamp `n` into `[min, max]`. */
export const clamp = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n));

/**
 * Mask raw input down to a valid numeric string. Strips non-digits
 * except an optional leading `-` (when `allowNegative`) and a single
 * `.` (when `allowDecimal`). Caps decimal places at `decimals`.
 * Permissive about partial states like `"-"` or `"12."` so the user
 * can type naturally; the empty string is a legal value.
 */
export function maskNumeric(
  raw: string,
  allowNegative: boolean,
  allowDecimal: boolean,
  decimals: number,
): string {
  if (raw === '') return '';
  let negative = false;
  let body = raw;
  if (allowNegative && body.startsWith('-')) {
    negative = true;
    body = body.slice(1);
  }
  // Drop any non-digit, non-`.` characters from the body.
  body = body.replace(/[^\d.]/g, '');
  if (!allowDecimal) {
    body = body.replace(/\./g, '');
  } else {
    // Keep only the first `.` — additional dots are typos.
    const firstDot = body.indexOf('.');
    if (firstDot !== -1) {
      body = body.slice(0, firstDot + 1) + body.slice(firstDot + 1).replace(/\./g, '');
      const [intPart, decPart = ''] = body.split('.');
      body = intPart + '.' + decPart.slice(0, decimals);
    }
  }
  return negative ? '-' + body : body;
}

/**
 * Clamp a numeric string to `[min, max]`. Partial states (`''`, `'-'`, `'.'`)
 * and unparseable strings pass through; an in-range value is returned as
 * typed, so `"12."` keeps its trailing dot instead of round-tripping to `"12"`.
 */
export function clampNumeric(value: string, min?: number, max?: number): string {
  if (value === '' || value === '-' || value === '.') return value;
  const n = Number(value);
  if (!Number.isFinite(n)) return value;
  let clamped = n;
  if (min !== undefined && clamped < min) clamped = min;
  if (max !== undefined && clamped > max) clamped = max;
  if (clamped === n) return value;
  return String(clamped);
}
