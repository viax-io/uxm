'use client';

import { useId, useState } from 'react';

import {
  DEFAULT_THEME_ID,
  exportTheme,
  exportThemes,
  fileSlug,
  fileTimestamp,
  isThemeNameTaken,
  listThemes,
  matchingTheme,
  parseFullConfigFile,
  parseThemeFile,
  parseThemesFile,
} from '@/themes';
import type { ThemeFile, ThemeSummary, UxmConfigDocument } from '@/themes';
import {
  Avatar,
  ButtonDanger,
  ButtonSecondary,
  Icon,
  IconButton,
  Loader,
  Menu,
  RadioGroup,
  RadioOption,
  Tag,
  TextInput,
} from '@/ui';
import type { MenuEntry } from '@/ui';

import { useStudioT, useStudioTp } from '../i18n';
import { useGlobalTheme } from '../lib/use-global-theme';

import {
  BulkImportBody,
  ButtonSpinner,
  ConfirmFooter,
  ErrorBanner,
  Frame,
  ManagerDialog,
  ManagerI18n,
  downloadJson,
  initialsOf,
  styles,
  useConfigDocument,
  useFilePicker,
  useSummaryText,
} from './shared';

import type { BulkImportState } from './shared';
import type { UxmThemesManagerModalProps, UxmThemesManagerProps } from './types';
import type { CSSProperties, ReactNode } from 'react';

type Screen =
  | { kind: 'list' }
  | { kind: 'activate'; row: ThemeSummary }
  | { kind: 'delete'; row: ThemeSummary }
  | { kind: 'import-theme'; file: ThemeFile; name: string; target: string }
  | ({ kind: 'import-bulk' } & BulkImportState)
  | { kind: 'restore'; doc: UxmConfigDocument }
  | { kind: 'init' };

const rowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  padding: '8px 0',
  borderBottom: '1px solid var(--color-border)',
};
const listStyle: CSSProperties = { listStyle: 'none', margin: 0, padding: 0 };
const nameStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  fontSize: 14,
  fontWeight: 500,
  color: 'var(--color-text-strong)',
};
const useButtonStyle: CSSProperties = {
  border: 0,
  padding: 0,
  background: 'none',
  cursor: 'pointer',
  font: 'inherit',
};

function ThemesManagerView({
  mode,
  open = true,
  onClose,
  controller,
  activeId,
  onActivate,
  confirmActivate = true,
  onChange,
  onActiveThemeReplaced,
  exportName,
  className,
}: UxmThemesManagerProps & { mode: 'modal' | 'inline'; open?: boolean; onClose?: () => void }) {
  const t = useStudioT();
  const tp = useStudioTp();
  const summaryText = useSummaryText();
  const uiTheme = useGlobalTheme();
  const { doc, loadFailed, busy, error, setError, reload, run, apply, accept } = useConfigDocument(
    controller,
    open,
    onChange,
    t('chrome', 'Saving themes failed. Please try again.'),
  );

  const titleId = useId();
  const [screen, setScreen] = useState<Screen>({ kind: 'list' });
  const [newName, setNewName] = useState('');
  const [editing, setEditing] = useState<{ id: string; name: string; description: string } | null>(null);
  const [notice, setNotice] = useState('');

  const rows = doc ? listThemes(doc) : [];
  const taken = (name: string, exceptId?: string) => !!doc && !!name.trim() && isThemeNameTaken(doc, name, exceptId);
  const missing = loadFailed || (!!doc && Object.keys(doc).length === 0);
  const slug = fileSlug(exportName ?? 'default', 'default');

  const back = () => {
    setScreen({ kind: 'list' });
    setError('');
  };
  const closeAll = () => {
    setScreen({ kind: 'list' });
    setEditing(null);
    setError('');
    setNotice('');
    onClose?.();
  };

  // ── Actions ──

  const add = async () => {
    const name = newName.trim();
    if (await apply({ type: 'theme.add', name, cloneFromId: activeId })) setNewName('');
  };

  const saveEdit = async () => {
    if (!editing) return;
    const r = await apply({ type: 'theme.rename', id: editing.id, name: editing.name, description: editing.description });
    if (r) setEditing(null);
  };

  const activate = (row: ThemeSummary) => {
    if (confirmActivate) setScreen({ kind: 'activate', row });
    else onActivate(row.id);
  };

  const remove = async (row: ThemeSummary) => {
    if (await apply({ type: 'theme.delete', id: row.id })) back();
  };

  const download = (row: ThemeSummary) => {
    const file = doc && exportTheme(doc, row.id);
    if (file) downloadJson(file, `${fileSlug(String(file.name))}.uxm-theme.json`);
  };

  const exportAll = () =>
    run(async () => {
      downloadJson(exportThemes(await controller.read()), `uxm-themes-${slug}-${fileTimestamp()}.json`);
    }, t('chrome', 'Exporting failed. Please try again.'));

  const exportFull = () =>
    run(async () => {
      downloadJson(await controller.read(), `uxm-config-${slug}-${fileTimestamp()}.json`);
    }, t('chrome', 'Exporting the configuration failed. Please try again.'));

  const themeFile = useFilePicker((raw) => {
    setError('');
    const file = parseThemeFile(raw);
    if (!file) return setError(t('chrome', 'This file is not a valid UXM theme export.'));
    setScreen({
      kind: 'import-theme',
      file,
      name: String(file.name ?? '').trim() || t('chrome', 'Imported theme'),
      target: 'create',
    });
  });

  const themesFile = useFilePicker((raw) => {
    setError('');
    const file = parseThemesFile(raw);
    if (!file || !doc) return setError(t('chrome', 'This file is not a valid UXM themes export.'));
    const named = rows.filter((r) => !r.isDefault);
    const existing = file.themes.filter((x) => matchingTheme(named, x)).length + (file.defaultTheme ? 1 : 0);
    const total = file.themes.length + (file.defaultTheme ? 1 : 0);
    setScreen({ kind: 'import-bulk', what: 'themes', raw, total, existing, mode: 'merge', onConflict: 'skip' });
  });

  const fullFile = useFilePicker((raw) => {
    setError('');
    const parsed = parseFullConfigFile(raw);
    if (!parsed) return setError(t('chrome', 'This file is not a valid UXM configuration export.'));
    setScreen({ kind: 'restore', doc: parsed });
  });

  const importTheme = async (s: Extract<Screen, { kind: 'import-theme' }>) => {
    const r = await apply({
      type: 'theme.import',
      file: s.file,
      name: s.name,
      targetId: s.target === 'create' ? undefined : s.target,
    });
    if (!r) return;
    if (r.themeId === activeId) onActiveThemeReplaced?.(r.doc);
    back();
  };

  const importBulk = async (s: BulkImportState) => {
    const r = await apply({ type: 'themes.import', file: s.raw, options: { mode: s.mode, onConflict: s.onConflict } });
    if (!r) return;
    if (r.summary && (r.summary.overwritten || r.summary.removed)) onActiveThemeReplaced?.(r.doc);
    setNotice(`${t('chrome', 'Themes imported:')} ${r.summary ? summaryText(r.summary) : ''}`);
    back();
  };

  const restore = async (next: UxmConfigDocument) => {
    const ok = await run(async () => {
      await controller.replaceAll!(next);
      accept(next);
      onActiveThemeReplaced?.(next);
      return true;
    });
    if (ok) back();
  };

  const init = async () => {
    const ok = await run(async () => {
      await controller.init!();
      return true;
    });
    if (ok) {
      await reload();
      back();
    }
  };

  // ── Screens ──

  const frame = (title: string, body: ReactNode, footer?: ReactNode, size: 'sm' | 'md' = 'sm') => (
    <ManagerDialog titleId={titleId} mode={mode} open={open} onClose={closeAll}>
      <Frame titleId={titleId} mode={mode} title={title} size={size} onClose={mode === 'modal' ? back : undefined} footer={footer} className={className}>
        {body}
        <ErrorBanner message={error} />
      </Frame>
    </ManagerDialog>
  );

  if (screen.kind === 'activate') {
    return frame(
      t('chrome', 'Switch theme'),
      <p style={styles.text}>
        {t('chrome', 'Switch to “{name}”? Unpublished changes in the studio will be discarded.', { name: screen.row.name })}
      </p>,
      <ConfirmFooter
        busy={false}
        onCancel={back}
        onConfirm={() => {
          onActivate(screen.row.id);
          back();
        }}
        confirmLabel={t('chrome', 'Switch')}
      />,
    );
  }

  if (screen.kind === 'delete') {
    const wornBy = screen.row.wornBy.length;
    return frame(
      t('chrome', 'Delete theme'),
      <p style={styles.text}>
        {t('chrome', 'Delete theme “{name}”?', { name: screen.row.name })}{' '}
        {wornBy > 0 &&
          tp(
            'chrome',
            {
              one: '{count} portal uses it and will fall back to the Default theme.',
              other: '{count} portals use it and will fall back to the Default theme.',
            },
            wornBy,
          )}{' '}
        {t('chrome', 'This cannot be undone.')}
      </p>,
      <ConfirmFooter
        busy={busy}
        onCancel={back}
        onConfirm={() => void remove(screen.row)}
        confirmLabel={t('chrome', 'Delete')}
        confirm={ButtonDanger}
      />,
    );
  }

  if (screen.kind === 'import-theme') {
    const exceptId = screen.target === 'create' ? undefined : screen.target;
    const nameTaken = taken(screen.name, exceptId);
    const targetOk = screen.target === 'create' || rows.some((r) => r.id === screen.target);
    return frame(
      t('chrome', 'Import theme'),
      <>
        <TextInput
          clearLabel={t('chrome', 'Clear')}
          value={screen.name}
          onChange={(e) => setScreen({ ...screen, name: e.target.value })}
          placeholder={t('chrome', 'Theme name')}
          aria-label={t('chrome', 'Theme name')}
          error={nameTaken ? t('chrome', 'A theme with this name already exists') : ''}
          disabled={busy}
        />
        <RadioGroup
          name="uxm-theme-import-target"
          value={screen.target}
          onChange={(target) => setScreen({ ...screen, target })}
          direction="vertical"
        >
          <RadioOption value="create" disabled={busy}>
            {t('chrome', 'Create a new theme')}
          </RadioOption>
          {rows.map((row) => (
            <RadioOption key={row.id} value={row.id} disabled={busy}>
              {row.isDefault
                ? t('chrome', 'Replace “{name}” — Default, published live', { name: row.name })
                : t('chrome', 'Replace “{name}”', { name: row.name })}
            </RadioOption>
          ))}
        </RadioGroup>
      </>,
      <ConfirmFooter
        busy={busy}
        disabled={!doc || !screen.name.trim() || nameTaken || !targetOk}
        onCancel={back}
        onConfirm={() => void importTheme(screen)}
        confirmLabel={t('chrome', 'Import')}
      />,
    );
  }

  if (screen.kind === 'import-bulk') {
    return frame(
      t('chrome', 'Import themes'),
      <BulkImportBody state={screen} onChange={(next) => setScreen({ kind: 'import-bulk', ...next })} disabled={busy} />,
      <ConfirmFooter
        busy={busy}
        disabled={screen.total === 0 && screen.mode !== 'replace'}
        onCancel={back}
        onConfirm={() => void importBulk(screen)}
        confirmLabel={t('chrome', 'Import')}
      />,
    );
  }

  if (screen.kind === 'restore') {
    return frame(
      t('chrome', 'Import configuration'),
      <p style={styles.text}>
        {t('chrome', 'Replace the entire configuration with this file? Every theme and portal assignment — including the Default theme, which published products use live — will be overwritten. This cannot be undone.')}
      </p>,
      <ConfirmFooter
        busy={busy}
        onCancel={back}
        onConfirm={() => void restore(screen.doc)}
        confirmLabel={t('chrome', 'Replace')}
        confirm={ButtonDanger}
      />,
    );
  }

  if (screen.kind === 'init') {
    return frame(
      t('chrome', 'Initialize configuration'),
      <p style={styles.text}>
        {t('chrome', 'Save an empty configuration to the server? Publish and the theme and portal managers need one to save into. If a configuration already exists, it will be overwritten — every theme and portal assignment, including the Default theme that published products use live. This cannot be undone.')}
      </p>,
      <ConfirmFooter
        busy={busy}
        onCancel={back}
        onConfirm={() => void init()}
        confirmLabel={t('chrome', 'Init Config')}
        confirm={ButtonDanger}
      />,
    );
  }

  // ── The list ──

  const menu: MenuEntry[] = [
    { key: 'export-themes', label: t('chrome', 'Export all themes'), icon: 'save', onSelect: () => void exportAll(), disabled: !doc },
    { key: 'import-themes', label: t('chrome', 'Import themes…'), icon: 'upload', onSelect: themesFile.open, disabled: !doc },
    ...(controller.replaceAll
      ? ([
          { separator: true, key: 'sep' },
          { key: 'export-full', label: t('chrome', 'Export full configuration'), icon: 'save', onSelect: () => void exportFull(), disabled: !doc },
          { key: 'import-full', label: t('chrome', 'Import full configuration…'), icon: 'upload', onSelect: fullFile.open, disabled: !doc, danger: true },
        ] satisfies MenuEntry[])
      : []),
  ];

  const newTaken = taken(newName);
  const canAdd = !!doc && !busy && !!newName.trim() && !newTaken;

  return (
    <ManagerDialog titleId={titleId} mode={mode} open={open} onClose={closeAll} locked={!!editing}>
      <Frame titleId={titleId}
        mode={mode}
        title={t('chrome', 'UXM Theme')}
        size="md"
        onClose={closeAll}
        className={className}
        footer={
          <div style={styles.footer}>
            <div style={styles.grow}>
              <TextInput
                clearLabel={t('chrome', 'Clear')}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder={t('chrome', 'New theme name…')}
                aria-label={t('chrome', 'New theme name')}
                error={newTaken ? t('chrome', 'A theme with this name already exists') : ''}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && canAdd) void add();
                }}
                disabled={busy || !doc}
              />
            </div>
            <ButtonSecondary onClick={() => void add()} disabled={!canAdd}>
              <Icon glyph="plus" size={14} /> {t('chrome', 'Add')}
            </ButtonSecondary>
            <ButtonSecondary onClick={themeFile.open} disabled={busy || !doc} title={t('chrome', 'Import theme')}>
              {t('chrome', 'Import')}
            </ButtonSecondary>
            {themeFile.input}
          </div>
        }
      >
        <div style={styles.row}>
          <p style={{ ...styles.muted, ...styles.grow }}>
            {t('chrome', 'Switch the active theme, or create / rename / remove one. Published products use the Default theme unless a portal is assigned another theme in Portals — unassigned themes are drafts, and the active choice applies to this browser only.')}
          </p>
          {controller.init && missing && (
            <ButtonDanger onClick={() => setScreen({ kind: 'init' })} disabled={busy} title={t('chrome', 'No configuration exists on the server yet — create an empty one')}>
              {t('chrome', 'Init Config')}
            </ButtonDanger>
          )}
          <Menu
            items={menu}
            aria-label={t('chrome', 'More theme actions')}
            renderTrigger={({ triggerProps }) => (
              <IconButton {...triggerProps} aria-label={t('chrome', 'More theme actions')} disabled={busy}>
                <Icon glyph="kebab" size={16} />
              </IconButton>
            )}
          />
          {themesFile.input}
          {fullFile.input}
        </div>

        {!doc && !loadFailed && (
          <div style={styles.row}>
            <Loader variant="spinner" />
            <span style={styles.muted}>{t('chrome', 'Loading themes…')}</span>
          </div>
        )}
        {loadFailed && !doc && (
          <p style={styles.muted}>{t('chrome', 'Themes are unavailable — the configuration could not be loaded. Close the dialog and try again.')}</p>
        )}

        {doc && (
          <ul style={listStyle} aria-label={t('chrome', 'Themes')}>
            {rows.map((row) => {
              const isActive = row.id === activeId;
              const isDefault = row.id === DEFAULT_THEME_ID;
              const isEditing = editing?.id === row.id;
              const accent = row.accent[uiTheme];
              const avatarStyle = accent
                ? ({
                    '--uxm-avatar-background-color': accent,
                    '--uxm-avatar-color': 'var(--color-text-inverse)',
                  } as CSSProperties)
                : undefined;
              const editTaken = isEditing && taken(editing.name, row.id);
              return (
                <li key={row.id} style={rowStyle}>
                  <Avatar initials={initialsOf(row.name)} style={avatarStyle} />
                  {isEditing ? (
                    <div style={{ ...styles.stack, ...styles.grow, gap: 6 }}>
                      <TextInput
                        clearLabel={t('chrome', 'Clear')}
                        value={editing.name}
                        onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                        placeholder={t('chrome', 'Theme name')}
                        aria-label={t('chrome', 'Theme name')}
                        error={editTaken ? t('chrome', 'A theme with this name already exists') : ''}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') setEditing(null);
                          if (e.key === 'Enter' && editing.name.trim() && !editTaken && !busy) void saveEdit();
                        }}
                        disabled={busy}
                      />
                      <TextInput
                        clearLabel={t('chrome', 'Clear')}
                        value={editing.description}
                        onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                        placeholder={t('chrome', 'Description')}
                        aria-label={t('chrome', 'Theme description')}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') setEditing(null);
                        }}
                        disabled={busy}
                      />
                    </div>
                  ) : (
                    <div style={{ ...styles.grow, display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span style={nameStyle}>
                        {row.name}
                        {isDefault && (
                          <Tag type="neutral" size="small">
                            {t('chrome', 'Default')}
                          </Tag>
                        )}
                      </span>
                      {row.description && <span style={styles.muted}>{row.description}</span>}
                    </div>
                  )}

                  <div style={{ ...styles.row, gap: 4, flexShrink: 0 }}>
                    {isEditing ? (
                      <>
                        <IconButton
                          aria-label={t('chrome', 'Save changes')}
                          title={t('chrome', 'Save')}
                          onClick={() => void saveEdit()}
                          disabled={busy || !editing.name.trim() || editTaken}
                        >
                          {busy ? <ButtonSpinner /> : <Icon glyph="check" size={14} />}
                        </IconButton>
                        <IconButton
                          aria-label={t('chrome', 'Cancel editing')}
                          title={t('chrome', 'Cancel')}
                          onClick={() => setEditing(null)}
                          disabled={busy}
                        >
                          <Icon glyph="close" size={14} />
                        </IconButton>
                      </>
                    ) : (
                      <>
                        {isActive ? (
                          <Tag type="success" size="small">
                            {t('chrome', 'Active')}
                          </Tag>
                        ) : (
                          <button
                            type="button"
                            onClick={() => activate(row)}
                            disabled={busy}
                            style={useButtonStyle}
                            aria-label={t('chrome', 'Use {name}', { name: row.name })}
                          >
                            <Tag type="accent" size="small">
                              {t('chrome', 'Use')}
                            </Tag>
                          </button>
                        )}
                        <IconButton
                          aria-label={t('chrome', 'Download {name}', { name: row.name })}
                          title={t('chrome', 'Download theme configuration')}
                          onClick={() => download(row)}
                        >
                          <Icon glyph="save" size={14} />
                        </IconButton>
                        <IconButton
                          aria-label={t('chrome', 'Edit {name}', { name: row.name })}
                          title={t('chrome', 'Edit name / description')}
                          onClick={() => setEditing({ id: row.id, name: row.name, description: row.description })}
                          disabled={busy}
                        >
                          <Icon glyph="pencil" size={14} />
                        </IconButton>
                        {/* Neither the default nor the active theme is deletable — switch away first.
                            The hidden twin keeps the column aligned across rows. */}
                        {!isDefault && !isActive ? (
                          <IconButton
                            aria-label={t('chrome', 'Delete {name}', { name: row.name })}
                            title={t('chrome', 'Delete theme')}
                            onClick={() => setScreen({ kind: 'delete', row })}
                            disabled={busy}
                          >
                            <Icon glyph="trash" size={14} />
                          </IconButton>
                        ) : (
                          <IconButton aria-hidden="true" aria-label="" tabIndex={-1} disabled style={{ visibility: 'hidden' }}>
                            <Icon glyph="trash" size={14} />
                          </IconButton>
                        )}
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {notice && !error && <p style={styles.muted} role="status">{notice}</p>}
        <ErrorBanner message={error} />
      </Frame>
    </ManagerDialog>
  );
}

/**
 * The realm's themes: switch the one the workbench edits, add (a copy of the
 * active one), rename, delete, download / import one theme, export / import
 * them all, and — when the controller allows — back up or restore the whole
 * configuration.
 *
 * Rendered in place: the host decides where (a side pane, a page). For the
 * dialog form, use {@link UxmThemesManagerModal}.
 */
export function UxmThemesManager({ locale, ...props }: UxmThemesManagerProps) {
  return (
    <ManagerI18n locale={locale}>
      <ThemesManagerView mode="inline" {...props} />
    </ManagerI18n>
  );
}

/** {@link UxmThemesManager} in a modal dialog. */
export function UxmThemesManagerModal({ locale, open, onClose, ...props }: UxmThemesManagerModalProps) {
  return (
    <ManagerI18n locale={locale}>
      <ThemesManagerView mode="modal" open={open} onClose={onClose} {...props} />
    </ManagerI18n>
  );
}
