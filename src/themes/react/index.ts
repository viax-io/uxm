/**
 * @viax.io/uxm/themes/react — applying a UXM theme to a page.
 *
 * `UxmThemeStyle` has no hooks, so a server component can render it (the theme
 * then ships with the HTML, no flash of the shipped look); `UxmFavicon` and the
 * theme store are client-only.
 */
export { UxmThemeStyle } from './theme-style';
export type { UxmThemeStyleProps } from './theme-style';
export { UxmFavicon } from './favicon';
export type { UxmFaviconProps } from './favicon';
export { createUxmThemeStore, useUxmThemeStore } from './theme-store';
export type { UxmThemeStore, UxmThemeStoreOptions } from './theme-store';
