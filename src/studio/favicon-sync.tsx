import { UxmFavicon } from '../themes/react/favicon';

import { useUxm } from './lib/context';

/**
 * Syncs the document favicon to the workbench brand. Host-opt-in via
 * `UxmApp`'s `syncFavicon` prop (off by default) so a host that manages its
 * own favicon (e.g. a Next app) isn't double-driven. Follows the workbench's
 * own theme (not `<html data-theme>`, which an embedding host owns), falling
 * back to the light favicon in dark. The DOM work is `UxmFavicon`'s
 * (`@viax.io/uxm/themes/react`), shared with hosts that apply a theme outside
 * the studio.
 */
export function FaviconSync() {
  const { brand, theme } = useUxm();
  return <UxmFavicon light={brand.faviconUrl} dark={brand.faviconUrlDark} mode={theme} />;
}
