/**
 * The brand document shared by the studio and the previews. It lives here,
 * below both layers, because previews may not import studio; the studio's own
 * `lib/types.ts` re-exports it, so there is one declaration of each.
 */

export interface BrandTokens {
  light?: Record<string, string>;
  dark?: Record<string, string>;
}

export interface BrandConfig {
  logoUrl?: string;
  iconUrl?: string;
  faviconUrl?: string;
  logoUrlDark?: string;
  iconUrlDark?: string;
  faviconUrlDark?: string;
  fontFamily?: string;
  /** Typeface for heading surfaces. Unset = headings inherit the body face. */
  headingFontFamily?: string;
  /** Fixed-width typeface for code, IDs and record numbers → `--brand-mono-font`
   *  (and the `--font-mono` token). Unset = each atom's own system mono stack. */
  monoFontFamily?: string;
  /** Typeface for figures → `--type-numeric-font`: DataTable `numeric` columns
   *  and the StatCard value. Unset = each follows its own face, as before. */
  numericFontFamily?: string;
  /** Weight for heading surfaces ('500' | '600' | '700'). Unset = each
   *  component keeps its own default (600, or 700 for the display sizes). */
  headingFontWeight?: string;
  /** Case for the heading titles ('uppercase' | 'capitalize' | 'none') →
   *  `--brand-heading-text-transform`. Unset = each title inherits, as before. */
  headingTextTransform?: string;
  /** Tracking for the heading titles, in em ('0.04em') →
   *  `--brand-heading-letter-spacing`. Unset = each title inherits. */
  headingLetterSpacing?: string;
  /** Per-role heading refinements, layered UNDER the umbrella above: unset =
   *  the role follows `headingFontFamily` / `headingFontWeight`. Roles are
   *  display (StatCard value, ErrorPage code, Heading `display`), h1
   *  (PageHeader / ErrorPage title, Heading `xl` / `lg`) and h2 (DetailSection /
   *  SegmentRow title, Heading `md` / `sm`). */
  displayFontFamily?: string;
  displayFontWeight?: string;
  displayScale?: string;
  pageTitleFontFamily?: string;
  pageTitleFontWeight?: string;
  pageTitleScale?: string;
  sectionTitleFontFamily?: string;
  sectionTitleFontWeight?: string;
  sectionTitleScale?: string;
  /** Base text size multiplier applied to every font-size in the library. */
  typeScale?: string;
  /** Line height for multi-line body copy. Unset = each surface's own value. */
  bodyLineHeight?: string;
  /** The library's "strong" UI weight ('500' | '600' | '700') → `--font-weight-strong`:
   *  buttons, active tabs, table headers, panel titles, badge counts. Unset = 600.
   *  Headings are separate (`headingFontWeight`); a per-component weight knob
   *  still wins locally. */
  strongFontWeight?: string;
  /** The library's "medium" UI weight ('400' | '500' | '600') → `--font-weight-medium`:
   *  inactive tabs, links, form labels, tags, chips, nav items. Unset = 500.
   *  One step under `strongFontWeight` — move both to keep the hierarchy. */
  mediumFontWeight?: string;
  tokens?: BrandTokens;
}
