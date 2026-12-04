/**
 * @viax.io/uxm/themes — the realm's UXM config document (themes, portal
 * assignments), the one way every app reads and writes it.
 *
 * Isomorphic and React-free: safe in a server component, a server action, a
 * browser and a Node script. The React pieces (`<UxmThemeStyle>`,
 * `<UxmFavicon>`, the live theme store) are in `@viax.io/uxm/themes/react`.
 *
 * The library never talks to a backend: the host passes a `UxmConfigSource`
 * (or an `execute` for `createGraphqlUxmConfigSource`) and keeps auth, URLs
 * and caching. See src/themes/README.md.
 */
export {
  DEFAULT_THEME_ID,
  DEFAULT_THEME_NAME,
  THEMES_VERSION,
  UXM_PORTALS_KEY,
  UXM_STUDIO_KEY,
} from './types';
export type {
  NamedTheme,
  PortalEntry,
  PortalMap,
  ThemeMeta,
  ThemeSummary,
  UxmConfigDocument,
  UxmStudioSection,
  UxmTheme,
} from './types';

export {
  UxmConfigParseError,
  assignedThemeId,
  defaultTheme,
  hasTheme,
  isThemeNameTaken,
  isValidPortalId,
  listThemes,
  namedTheme,
  normalizePortals,
  normalizeStudio,
  parseUxmConfig,
  portalsWearingTheme,
  resolveTheme,
  resolvedThemeId,
  sanitizeTheme,
  themeAccent,
  themeConfig,
  themeMeta,
  uniqueThemeName,
  withPortal,
  withPortalListed,
  withThemeAdded,
  withThemeConfig,
  withThemeDeleted,
  withThemeRenamed,
  withoutPortal,
} from './document';

export {
  PORTALS_FILE_KIND,
  THEMES_FILE_KIND,
  THEME_FILE_SCHEMA_VERSION,
  exportPortals,
  exportTheme,
  exportThemes,
  fileSlug,
  fileTimestamp,
  matchingTheme,
  parseFullConfigFile,
  parsePortalsFile,
  parseThemeFile,
  parseThemesFile,
  withPortalsImported,
  withThemeImported,
  withThemesImported,
} from './files';
export type {
  ImportConflict,
  ImportMode,
  ImportOptions,
  ImportSummary,
  PortalsFile,
  ThemeFile,
  ThemesFile,
  ThemesImport,
} from './files';

export { UxmConfigOpError, applyUxmConfigOp, isUxmConfigOpError } from './ops';
export type {
  UxmConfigOp,
  UxmConfigOpContext,
  UxmConfigOpErrorCode,
  UxmConfigOpResult,
  UxmConfigOpType,
} from './ops';

export { brandAsset, scopeUxmCss, themeCss } from './css';
export type { BrandAssetKind, ThemeCssOptions } from './css';

export {
  GET_UXM_CONFIG_QUERY,
  SAVE_UXM_CONFIG_MUTATION,
  createGraphqlUxmConfigSource,
  createUxmConfigRepository,
} from './repository';
export type { GraphqlExecute, UxmConfigRepository, UxmConfigSource } from './repository';

export { BRAND_ASSET_TYPES, createDataUrlUpload, createThemedPersistence } from './persistence';
export type { DataUrlUploadOptions, ThemedPersistenceOptions } from './persistence';
