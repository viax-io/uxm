'use client';

import { useEffect } from 'react';

import { useGlobalTheme } from '../../studio/lib/use-global-theme';

const LINK_ID = 'uxm-brand-favicon';

export interface UxmFaviconProps {
  /** Favicon URL for the light theme. */
  light?: string;
  /** Favicon URL for the dark theme. Unset = the light one. */
  dark?: string;
  /**
   * Which one to show. Unset = follows `<html data-theme>`, so a host's own
   * light/dark toggle drives it.
   */
  mode?: 'light' | 'dark';
}

/**
 * Points the document's favicon at a brand favicon (e.g. `brandAsset(theme,
 * 'favicon', mode)`), light or dark. It adds its own `<link rel="icon">`
 * (cache-busted, so the tab updates immediately) and disables the page's other
 * icon links; with no URL it does nothing and leaves the page's own favicon.
 */
export function UxmFavicon({ light, dark, mode }: UxmFaviconProps) {
  const documentTheme = useGlobalTheme();
  const href = (mode ?? documentTheme) === 'dark' ? dark || light : light;

  useEffect(() => {
    if (!href) return;

    document.querySelectorAll(`link#${LINK_ID}`).forEach((el) => el.remove());
    document.querySelectorAll("link[rel='icon'], link[rel='shortcut icon']").forEach((el) => {
      if (el.id !== LINK_ID) el.setAttribute('disabled', 'true');
    });

    const link = document.createElement('link');
    link.id = LINK_ID;
    link.rel = 'icon';
    link.href = href + (href.includes('?') ? '&' : '?') + 'v=' + Date.now();
    document.head.appendChild(link);
  }, [href]);

  return null;
}
