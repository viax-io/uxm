'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';

import { fileTimestamp, isUxmConfigOpError, parseFullConfigFile } from '@/themes';
import type {
  ImportConflict,
  ImportMode,
  ImportSummary,
  UxmConfigDocument,
  UxmConfigOp,
  UxmConfigOpErrorCode,
  UxmConfigOpResult,
} from '@/themes';
import {
  Banner,
  ButtonDanger,
  ButtonSecondary,
  ButtonTertiary,
  Dialog,
  FormField,
  Loader,
  Modal,
  RadioGroup,
  RadioOption,
} from '@/ui';
import type { MenuEntry, ModalSize } from '@/ui';

import { StudioI18nProvider, useStudioT, useStudioTp } from '../i18n';

import type { UxmThemesController } from './types';
import type { CSSProperties, ChangeEvent, ReactNode } from 'react';

/*
 * What the theme manager and the portal manager share: the frame (a modal, or
 * a plain section a host places itself), loading the document, running ops,
 * the error copy, file download/upload, the bulk-import screen, and the
 * full-configuration backup.
 *
 * Styling is the atoms' own plus a few inline rules on design tokens — no
 * Tailwind — so a manager renders the same in a host that loads only
 * `tokens.css` + `ui.css` (modo) as in one that also loads `studio.css`.
 */

// ── Layout rules ───────────────────────────────────────────────────────────

export const styles = {
  stack: { display: 'flex', flexDirection: 'column', gap: 12 },
  row: { display: 'flex', alignItems: 'center', gap: 8 },
  toolbar: { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4 },
  grow: { flex: '1 1 auto', minWidth: 0 },
  muted: { margin: 0, color: 'var(--color-text-muted)', fontSize: 13, lineHeight: 1.45 },
  text: { margin: 0, color: 'var(--color-text)', fontSize: 14, lineHeight: 1.5 },
  footer: { display: 'flex', alignItems: 'flex-start', gap: 8, width: '100%' },
  hidden: { display: 'none' },
  inline: { display: 'flex', flexDirection: 'column', gap: 16 },
  inlineTitle: { margin: 0, fontSize: 16, fontWeight: 600, color: 'var(--color-text-strong)' },
  inlineFooter: { display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-start', gap: 8 },
} satisfies Record<string, CSSProperties>;

// ── i18n ───────────────────────────────────────────────────────────────────

/** Mounts the studio dictionary for `locale` when the host passes one; else inherits (or English). */
export function ManagerI18n({ locale, children }: { locale?: string; children: ReactNode }) {
  if (locale === undefined) return <>{children}</>;
  return <StudioI18nProvider locale={locale}>{children}</StudioI18nProvider>;
}

/** The message for a refused op, in the user's language. */
export function useOpErrorText() {
  const t = useStudioT();
  return useCallback(
    (code: UxmConfigOpErrorCode): string => {
      switch (code) {
        case 'theme-name-required':
          return t('chrome', 'A theme needs a name.');
        case 'theme-name-taken':
          return t('chrome', 'A theme with this name already exists');
        case 'theme-missing':
          return t('chrome', 'That theme no longer exists. The list has been refreshed.');
        case 'theme-default-locked':
          return t('chrome', 'The Default theme cannot be deleted.');
        case 'theme-file-invalid':
          return t('chrome', 'This file is not a valid UXM theme export.');
        case 'themes-file-invalid':
          return t('chrome', 'This file is not a valid UXM themes export.');
        case 'portal-id-invalid':
          return t('chrome', 'Portal id must not contain spaces');
        case 'portal-name-required':
          return t('chrome', 'A portal needs a name.');
        case 'portal-exists':
          return t('chrome', 'This portal is already registered');
        case 'portal-missing':
          return t('chrome', 'That portal is no longer listed. The list has been refreshed.');
        case 'portal-locked':
          return t('chrome', 'This portal always stays on the list. Set its theme to Default instead.');
        case 'portals-file-invalid':
          return t('chrome', 'This file is not a valid UXM portal list export.');
        default:
          return t('chrome', 'This change could not be applied.');
      }
    },
    [t],
  );
}

// ── Loading + running ops ──────────────────────────────────────────────────

/**
 * The document, read when `active` turns true, and a runner for ops. A refused
 * op shows its own message; a code that means "the list is stale" re-reads.
 */
export function useConfigDocument(
  controller: UxmThemesController,
  active: boolean,
  onChange: ((doc: UxmConfigDocument) => void) | undefined,
  fallbackError: string,
) {
  const errorText = useOpErrorText();
  const [doc, setDoc] = useState<UxmConfigDocument | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  // Refs so a host passing fresh closures each render doesn't re-read the document.
  const onChangeRef = useRef(onChange);
  const controllerRef = useRef(controller);
  useEffect(() => {
    onChangeRef.current = onChange;
    controllerRef.current = controller;
  });
  // A superseded read (close + reopen quickly) must not land over a newer one.
  const generation = useRef(0);

  const accept = useCallback((next: UxmConfigDocument) => {
    setDoc(next);
    setLoadFailed(false);
    onChangeRef.current?.(next);
  }, []);

  const reload = useCallback(async () => {
    const mine = ++generation.current;
    try {
      const next = await controllerRef.current.read();
      if (mine === generation.current) accept(next);
      return next;
    } catch {
      if (mine === generation.current) setLoadFailed(true);
      return null;
    }
  }, [accept]);

  useEffect(() => {
    if (active) void reload();
  }, [active, reload]);

  /** Runs `task`; a failure shows inline and resolves `null`. */
  const run = useCallback(
    async <T,>(task: () => Promise<T>, failure = fallbackError): Promise<T | null> => {
      setBusy(true);
      setError('');
      try {
        return await task();
      } catch (err) {
        if (isUxmConfigOpError(err)) {
          setError(errorText(err.code));
          if (err.code === 'theme-missing' || err.code === 'portal-missing') void reload();
        } else setError(failure);
        return null;
      } finally {
        setBusy(false);
      }
    },
    [errorText, fallbackError, reload],
  );

  /** Applies an op and takes its document. */
  const apply = useCallback(
    async (op: UxmConfigOp): Promise<UxmConfigOpResult | null> =>
      run(async () => {
        const result = await controllerRef.current.apply(op);
        accept(result.doc);
        return result;
      }),
    [accept, run],
  );

  return { doc, loadFailed, busy, error, setError, reload, run, apply, accept };
}

// ── Files ──────────────────────────────────────────────────────────────────

/** Saves `data` as pretty-printed JSON through a temporary `<a download>`. */
export function downloadJson(data: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Revoked in a later task: revoking right after click() can cancel the download it scheduled.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

/** The picked file's JSON, `undefined` when it isn't JSON. Clears the input so the same file can be picked again. */
export async function readJsonFile(e: ChangeEvent<HTMLInputElement>): Promise<unknown> {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file) return undefined;
  try {
    return JSON.parse(await file.text()) as unknown;
  } catch {
    return undefined;
  }
}

/** A hidden `<input type=file>` and a function that opens it. */
export function useFilePicker(onPick: (raw: unknown) => void) {
  const ref = useRef<HTMLInputElement>(null);
  const input = (
    <input
      ref={ref}
      type="file"
      accept="application/json,.json"
      aria-hidden="true"
      tabIndex={-1}
      style={styles.hidden}
      onChange={async (e) => onPick(await readJsonFile(e))}
    />
  );
  return { input, open: () => ref.current?.click() };
}

/** Initials for an avatar: first letters of the first two words. */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const letters = words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? '?').slice(0, 2);
  return letters.toUpperCase();
}

// ── Frame ──────────────────────────────────────────────────────────────────

export interface FrameProps {
  /** `modal`: inside the managers' Dialog. `inline`: a plain section the host places. */
  mode: 'modal' | 'inline';
  title: ReactNode;
  size?: ModalSize;
  /** Modal: the header X. Inline: not rendered (the host owns closing). */
  onClose?: () => void;
  footer?: ReactNode;
  className?: string;
  /** The heading's id — the modal's Dialog is labelled by it. */
  titleId: string;
  children: ReactNode;
}

/** One screen of a manager — the list, or a confirm/import step that replaces it. */
export function Frame({ mode, title, size = 'md', onClose, footer, className, titleId, children }: FrameProps) {
  const t = useStudioT();
  if (mode === 'modal') {
    return (
      <Modal size={size} onClose={onClose} closeLabel={t('chrome', 'Close')} className={className}>
        <Modal.Header>
          <span id={titleId}>{title}</span>
        </Modal.Header>
        <Modal.Body>
          <div style={styles.stack}>{children}</div>
        </Modal.Body>
        {footer && <Modal.Footer>{footer}</Modal.Footer>}
      </Modal>
    );
  }
  return (
    <section aria-labelledby={titleId} className={className} style={styles.inline}>
      <h2 id={titleId} style={styles.inlineTitle}>
        {title}
      </h2>
      <div style={styles.stack}>{children}</div>
      {footer && <div style={styles.inlineFooter}>{footer}</div>}
    </section>
  );
}

/**
 * Lifts portaled popovers (the ⋮ menu, the portal table's theme Select) above
 * the Dialog while it is open. Popovers default to z-index 50, under the
 * Dialog's 60; they portal to <body>, so the variable is set there — and only
 * while this dialog is up, so the host's own stacking is left alone (the
 * studio's account pane does the same, see studio-shell.css).
 */
function usePopoversAboveDialog(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const { style } = document.body;
    const prev = style.getPropertyValue('--uxm-popover-z-index');
    style.setProperty('--uxm-popover-z-index', 'var(--z-popover, 90)');
    return () => {
      if (prev) style.setProperty('--uxm-popover-z-index', prev);
      else style.removeProperty('--uxm-popover-z-index');
    };
  }, [active]);
}

/** Wraps the frame in the single Dialog a modal manager owns. */
export function ManagerDialog({
  mode,
  open,
  onClose,
  locked,
  titleId,
  children,
}: {
  mode: 'modal' | 'inline';
  titleId: string;
  open: boolean;
  onClose: () => void;
  /** While a row is being edited, Escape and the backdrop must not tear the manager down. */
  locked?: boolean;
  children: ReactNode;
}) {
  usePopoversAboveDialog(mode === 'modal' && open);
  if (mode === 'inline') return <>{children}</>;
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      closeOnEscape={!locked}
      closeOnOutsideClick={!locked}
      aria-labelledby={titleId}
    >
      {children}
    </Dialog>
  );
}

/** A spinner sized for a button, so a busy button keeps its height. */
export function ButtonSpinner() {
  return <Loader variant="spinner" style={{ '--uxm-loader-size': '14px', padding: 0 } as CSSProperties} />;
}

export function ErrorBanner({ message }: { message: string }) {
  if (!message) return null;
  return (
    <Banner variant="error">
      {message}
    </Banner>
  );
}

/** Cancel + a confirming button (spinner while busy) — the footer of every confirm step. */
export function ConfirmFooter({
  busy,
  disabled,
  onCancel,
  onConfirm,
  confirmLabel,
  confirm: ConfirmButton = ButtonSecondary,
}: {
  busy: boolean;
  disabled?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  confirmLabel: string;
  confirm?: typeof ButtonSecondary;
}) {
  const t = useStudioT();
  return (
    <>
      <ButtonTertiary onClick={onCancel} disabled={busy}>
        {t('chrome', 'Cancel')}
      </ButtonTertiary>
      <ConfirmButton onClick={onConfirm} disabled={busy || disabled} aria-busy={busy || undefined}>
        {busy ? <ButtonSpinner /> : confirmLabel}
      </ConfirmButton>
    </>
  );
}

// ── Bulk import ────────────────────────────────────────────────────────────

export interface BulkImportState {
  what: 'themes' | 'portals';
  raw: unknown;
  /** Entries in the file. */
  total: number;
  /** Of those, already here. */
  existing: number;
  mode: ImportMode;
  onConflict: ImportConflict;
}

/** "2 added, 1 overwritten", leaving out what didn't happen. */
export function useSummaryText() {
  const t = useStudioT();
  const tp = useStudioTp();
  return useCallback(
    (s: ImportSummary) => {
      const parts = [
        s.added && tp('chrome', { one: '{count} added', other: '{count} added' }, s.added),
        s.overwritten && tp('chrome', { one: '{count} overwritten', other: '{count} overwritten' }, s.overwritten),
        s.skipped && tp('chrome', { one: '{count} skipped', other: '{count} skipped' }, s.skipped),
        s.removed && tp('chrome', { one: '{count} removed', other: '{count} removed' }, s.removed),
      ].filter(Boolean);
      return parts.length ? parts.join(', ') : t('chrome', 'Nothing changed.');
    },
    [t, tp],
  );
}

/** The body of the bulk-import step: what the file holds, merge or replace, and what happens to duplicates. */
export function BulkImportBody({
  state,
  onChange,
  disabled,
}: {
  state: BulkImportState;
  onChange: (next: BulkImportState) => void;
  disabled?: boolean;
}) {
  const t = useStudioT();
  const tp = useStudioTp();
  const themes = state.what === 'themes';
  const name = useId();
  return (
    <>
      <p style={styles.text}>
        {themes
          ? tp(
              'chrome',
              {
                one: 'The file has {count} theme, its Default theme included.',
                other: 'The file has {count} themes, its Default theme included.',
              },
              state.total,
            )
          : tp(
              'chrome',
              { one: 'The file has {count} portal.', other: 'The file has {count} portals.' },
              state.total,
            )}{' '}
        {tp(
          'chrome',
          { one: '{count} of them is already here.', other: '{count} of them are already here.' },
          state.existing,
        )}
      </p>
      <FormField label={t('chrome', 'How')}>
      <RadioGroup
        name={`${name}-mode`}
        value={state.mode}
        onChange={(mode) => onChange({ ...state, mode: mode as ImportMode })}
        direction="vertical"
      >
        <RadioOption value="merge" disabled={disabled}>
          {t('chrome', 'Merge into the current ones')}
        </RadioOption>
        <RadioOption value="replace" disabled={disabled}>
          {themes ? t('chrome', 'Replace all themes') : t('chrome', 'Replace the portal list')}
        </RadioOption>
      </RadioGroup>
      </FormField>
      {state.mode === 'merge' ? (
        <FormField
          label={t('chrome', 'When it is already here')}
          hint={
            themes
              ? t('chrome', 'A theme is already here when it has the same id or the same name. The file’s Default theme counts as this realm’s Default.')
              : t('chrome', 'A portal is already here when it has the same id.')
          }
        >
          <RadioGroup
            name={`${name}-conflict`}
            value={state.onConflict}
            onChange={(c) => onChange({ ...state, onConflict: c as ImportConflict })}
            direction="vertical"
          >
            <RadioOption value="skip" disabled={disabled}>
              {t('chrome', 'Skip it and keep this realm’s')}
            </RadioOption>
            <RadioOption value="overwrite" disabled={disabled}>
              {t('chrome', 'Overwrite it with the file’s')}
            </RadioOption>
          </RadioGroup>
        </FormField>
      ) : (
        <p style={styles.muted}>
          {themes
            ? t('chrome', 'Themes not in the file are deleted, and the portals that wore them go back to the Default theme. The Default theme becomes the file’s, so every product on it changes at once. This cannot be undone — export the themes first if you may need them.')
            : t('chrome', 'Portals not in the file come off the list and wear the Default theme. This cannot be undone — export the list first if you may need it.')}
        </p>
      )}
    </>
  );
}


// ── Full-configuration backup ──────────────────────────────────────────────

/**
 * The whole-document backup both managers offer when the controller has
 * `replaceAll`: the two menu entries, the hidden file input, and the
 * "replace everything?" confirmation. It keeps the picked document itself, so
 * the managers' screen unions don't carry it; `cancel` drops it (call it from
 * the manager's close-all too).
 */
export function useFullConfig({
  controller,
  config,
  slug,
  onReplaced,
}: {
  controller: UxmThemesController;
  config: Pick<ReturnType<typeof useConfigDocument>, 'doc' | 'busy' | 'setError' | 'run' | 'accept'>;
  slug: string;
  onReplaced?: (doc: UxmConfigDocument) => void;
}) {
  const t = useStudioT();
  const { doc, busy, setError, run, accept } = config;
  const [pending, setPending] = useState<UxmConfigDocument | null>(null);

  const cancel = () => {
    setPending(null);
    setError('');
  };

  const exportFull = () =>
    run(async () => {
      downloadJson(await controller.read(), `uxm-config-${slug}-${fileTimestamp()}.json`);
    }, t('chrome', 'Exporting the configuration failed. Please try again.'));

  const file = useFilePicker((raw) => {
    setError('');
    const parsed = parseFullConfigFile(raw);
    if (!parsed) return setError(t('chrome', 'This file is not a valid UXM configuration export.'));
    setPending(parsed);
  });

  const restore = async (next: UxmConfigDocument) => {
    const ok = await run(async () => {
      await controller.replaceAll!(next);
      accept(next);
      onReplaced?.(next);
      return true;
    });
    if (ok) cancel();
  };

  const menu: MenuEntry[] = controller.replaceAll
    ? [
        { separator: true, key: 'sep' },
        { key: 'export-full', label: t('chrome', 'Export full configuration'), icon: 'save', onSelect: () => void exportFull(), disabled: !doc },
        { key: 'import-full', label: t('chrome', 'Import full configuration…'), icon: 'upload', onSelect: file.open, disabled: !doc, danger: true },
      ]
    : [];

  const confirm = pending && {
    title: t('chrome', 'Import configuration'),
    body: (
      <p style={styles.text}>
        {t('chrome', 'Replace the entire configuration with this file? Every theme and portal assignment — including the Default theme, which published products use live — will be overwritten. This cannot be undone.')}
      </p>
    ),
    footer: (
      <ConfirmFooter
        busy={busy}
        onCancel={cancel}
        onConfirm={() => void restore(pending)}
        confirmLabel={t('chrome', 'Replace')}
        confirm={ButtonDanger}
      />
    ),
  };

  return { menu, input: file.input, confirm, cancel };
}
