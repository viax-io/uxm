import { useState, useCallback, useRef, useEffect } from 'react';

import { UxmLocaleProvider } from '@/ui';

import { BrandFontStyles } from './brand-font-styles';
import { BrandTokenStyles } from './brand-token-styles';
import { FaviconSync } from './favicon-sync';
import { StudioI18nProvider, useStudioI18n, useStudioT } from './i18n';
import { UxmProvider, useUxm } from './lib/context';
import { getComponentDef } from './lib/registry';
import { MobileGallery } from './mobile-gallery';
import { Canvas } from './shell/canvas';
import { PropertiesPanel } from './shell/properties-panel';
import { Sidebar } from './shell/sidebar';
import { ThemeSync } from './theme-sync';

import type { StudioPersistence } from './persistence/types';
import type { StudioAccount } from './shell/account-menu';
import type { ReactNode } from 'react';

const DESKTOP_QUERY = '(min-width: 1024px)';

export interface UxmAppProps {
  /** Renders the workbench in embedded mode (no full-page chrome). */
  embed?: boolean;
  /**
   * Persistence backend. Defaults (via UxmProvider) to a read-only adapter
   * suitable for the static portal — inject `createHttpPersistence()` to
   * enable Save/Upload against a backend.
   */
  persistence?: StudioPersistence;
  /**
   * Sync the document `<link rel="icon">` to the brand favicon. Off by
   * default so a host that owns its own favicon (e.g. a Next app) isn't
   * double-driven; the static portal opts in. With `embed`, the light/dark
   * pick follows the host's `<html data-theme>`, not the workbench theme.
   */
  syncFavicon?: boolean;
  /**
   * Optional host-provided actions rendered in the canvas top bar, right after
   * the Preview & Publish button (e.g. a user avatar / account menu). Desktop
   * chrome only — the mobile gallery does not render it.
   */
  headerActions?: ReactNode;
  /**
   * BCP-47 tag for the workbench's own chrome — sidebar, canvas, the
   * properties panel, component names. Defaults to English.
   *
   * **The host decides what this is; the library never works it out.** UXM has
   * no backend, no storage and no business guessing a user's language, so
   * whatever resolved the locale in the hosting app (a user preference, a
   * realm default, a URL segment) passes the answer down here. A tag the
   * studio ships no dictionary for degrades to its base language and then to
   * English — `de-AT` renders German, `is-IS` renders English.
   *
   * Omit it and the studio starts in English and shows its own language
   * switcher in the canvas top bar; the pick lasts for the session only
   * (held in memory — never storage, never `navigator`). Pass it and the host
   * owns the language, so that switcher is not rendered.
   *
   * This also reaches the atoms rendered in the previews, via
   * `UxmLocaleProvider`, so a calendar in the canvas formats in the same
   * language the panel around it is labelled in. It does NOT translate the
   * atoms' own label props in a consuming app — those stay that app's job.
   *
   * @see STUDIO_LOCALES for the shipped list.
   */
  locale?: string;
  /**
   * The signed-in user. Pass it and the canvas top bar grows an avatar →
   * account menu (identity header, Account settings, Log out) with a settings
   * pane behind it; omit it and the header is unchanged.
   *
   * The studio has no session of its own and never fetches one — the host owns
   * auth, so it owns this data and the sign-out handler.
   */
  account?: StudioAccount;
}

export function UxmApp({
  embed = false, persistence, syncFavicon = false, headerActions, account, locale,
}: UxmAppProps) {
  return (
    <StudioI18nProvider locale={locale}>
      <UxmAppInner
        embed={embed}
        persistence={persistence}
        syncFavicon={syncFavicon}
        headerActions={headerActions}
        account={account}
      />
    </StudioI18nProvider>
  );
}

type UxmAppInnerProps = Omit<UxmAppProps, 'locale' | 'embed' | 'syncFavicon'> & {
  embed: boolean;
  syncFavicon: boolean;
};

function UxmAppInner({ embed, persistence, syncFavicon, headerActions, account }: UxmAppInnerProps) {
  // Resolved inside the provider: `locale` is what the host asked for, this is
  // what the studio could actually honour.
  const { locale: resolved, dir } = useStudioI18n();
  return (
    <UxmLocaleProvider locale={resolved}>
      <UxmProvider persistence={persistence}>
        <BrandTokenStyles />
        <BrandFontStyles />
        {syncFavicon && <FaviconSync embed={embed} />}
        {!embed && <ThemeSync />}
        {/* Flex column so the read-only DemoNotice banner takes its own height
            and the h-full shell fills the rest instead of overflowing the
            viewport. `dir` rides this root rather than <html>: the workbench may
            be embedded in an LTR host, and flipping the whole document for it
            would reverse chrome the library does not own. */}
        <div className="flex flex-col h-full" dir={dir}>
          <DemoNotice />
          <div className="flex-1 min-h-0">
            <UxmAppShell embed={embed} headerActions={headerActions} account={account} />
          </div>
        </div>
      </UxmProvider>
    </UxmLocaleProvider>
  );
}

/**
 * Read-only banner shown when persistence is disabled (static portal). Makes
 * it clear that live edits are preview-only and won't be saved (R2).
 */
function DemoNotice() {
  const { capabilities } = useUxm();
  const t = useStudioT();
  if (capabilities.persist) return null;
  return (
    <div
      role="status"
      className="bg-accent-subtle text-accent-bold text-xs text-center px-4 py-1.5 border-b border-border"
    >
      {t('chrome', 'Demo mode — changes are preview-only and won’t be saved.')}
    </div>
  );
}

function UxmAppShell({ embed, headerActions, account }: { embed: boolean; headerActions?: ReactNode; account?: StudioAccount }) {
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia(DESKTOP_QUERY);
    const apply = (matches: boolean) => setIsDesktop(matches);
    apply(mql.matches);
    const onChange = (e: MediaQueryListEvent) => apply(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  if (!isDesktop) {
    return <MobileGallery />;
  }

  return <DesktopShell embed={embed} headerActions={headerActions} account={account} />;
}

type Orientation = 'horizontal' | 'vertical';

function DesktopShell({ embed, headerActions, account }: { embed: boolean; headerActions?: ReactNode; account?: StudioAccount }) {
  const { selectedId } = useUxm();
  const [orientation, setOrientation] = useState<Orientation>('horizontal');
  const [panelWidth, setPanelWidth] = useState(320);
  const [panelHeight, setPanelHeight] = useState(280);
  const [headerSlot, setHeaderSlot] = useState<HTMLElement | null>(null);
  const def = getComponentDef(selectedId);
  const showPropertiesPanel = !!def && (def.styleProperties.length > 0 || def.layoutVariants.length > 0);
  const dragging = useRef(false);
  const startPos = useRef(0);
  const startSize = useRef(0);
  const dragCleanup = useRef<(() => void) | null>(null);

  const onResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    dragging.current = true;
    const isHorizontal = orientation === 'horizontal';
    startPos.current = isHorizontal ? e.clientX : e.clientY;
    startSize.current = isHorizontal ? panelWidth : panelHeight;

    const onMouseMove = (ev: MouseEvent) => {
      if (!dragging.current) return;
      if (isHorizontal) {
        const delta = startPos.current - ev.clientX;
        setPanelWidth(Math.min(600, Math.max(240, startSize.current + delta)));
      } else {
        const delta = startPos.current - ev.clientY;
        setPanelHeight(Math.min(560, Math.max(160, startSize.current + delta)));
      }
    };

    const cleanup = () => {
      dragging.current = false;
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      dragCleanup.current = null;
    };

    const onMouseUp = () => {
      cleanup();
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    document.body.style.cursor = isHorizontal ? 'col-resize' : 'row-resize';
    document.body.style.userSelect = 'none';
    dragCleanup.current = cleanup;
  }, [orientation, panelWidth, panelHeight]);

  useEffect(() => {
    return () => {
      dragCleanup.current?.();
    };
  }, []);

  const toggleOrientation = useCallback(
    () => setOrientation((o) => (o === 'horizontal' ? 'vertical' : 'horizontal')),
    [],
  );

  const grid = (
    <div
      className={embed ? 'grid flex-1 min-h-0 text-text border-t border-border' : 'grid h-full text-text'}
      style={{ gridTemplateColumns: '260px 1fr' }}
    >
      <Sidebar embed={embed} />
      <div
        className={`flex min-w-0 min-h-0 ${
          orientation === 'horizontal' ? 'flex-row' : 'flex-col'
        }`}
      >
        <div className="flex-1 min-w-0 min-h-0">
          <Canvas embed={embed} headerActions={headerActions} account={account} headerSlot={embed ? headerSlot : undefined} />
        </div>
        {showPropertiesPanel && (
          <div
            className="relative flex shrink-0"
            style={
              orientation === 'horizontal'
                ? { width: panelWidth }
                : { height: panelHeight }
            }
          >
            {/* Resize handle */}
            {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions -- pointer-driven splitter handle; keyboard resize is out of scope */}
            <div
              onMouseDown={onResizeStart}
              className={`absolute z-20 group ${
                orientation === 'horizontal'
                  ? 'left-0 top-0 bottom-0 w-1.5 cursor-col-resize'
                  : 'left-0 right-0 top-0 h-1.5 cursor-row-resize'
              }`}
              style={
                orientation === 'horizontal'
                  ? { marginLeft: -3 }
                  : { marginTop: -3 }
              }
            >
              <div className="h-full w-full transition-colors group-hover:bg-accent/30 group-active:bg-accent/50" />
            </div>
            <PropertiesPanel
              embed={embed}
              orientation={orientation}
              onToggleOrientation={toggleOrientation}
            />
          </div>
        )}
      </div>
    </div>
  );

  // Embedded, the studio sits on the host's page background with the
  // component's header as a page header above it; standalone it keeps its
  // own white workbench.
  if (!embed) return grid;
  return (
    <div className="flex h-full flex-col bg-surface">
      <div ref={setHeaderSlot} />
      {grid}
    </div>
  );
}
