import { UxmFavicon } from '../themes/react/favicon';

import { useUxm } from './lib/context';

/**
 * Syncs the document favicon to the workbench brand. Host-opt-in via
 * `UxmApp`'s `syncFavicon` prop (off by default) so a host that manages its
 * own favicon (e.g. a Next app) isn't double-driven. Picks light or dark to
 * match the page the tab shows: standalone, that is the workbench's own theme
 * (which `ThemeSync` mirrors onto `<html data-theme>`); embedded, the host owns
 * `<html data-theme>` and the workbench theme can disagree with it, so the
 * favicon follows the document instead. Dark falls back to the light favicon.
 * The DOM work is `UxmFavicon`'s (`@viax.io/uxm/themes/react`), shared with
 * hosts that apply a theme outside the studio.
 */
export function FaviconSync({ embed = false }: { embed?: boolean }) {
  const { brand, theme } = useUxm();
  return (
    <UxmFavicon
      light={brand.faviconUrl}
      dark={brand.faviconUrlDark}
      mode={embed ? undefined : theme}
    />
  );
}
