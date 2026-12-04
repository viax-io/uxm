'use client';

import { useId, useState } from 'react';

import {
  DEFAULT_THEME_ID,
  UXM_PORTALS_KEY,
  exportPortals,
  fileSlug,
  fileTimestamp,
  isValidPortalId,
  listThemes,
  normalizePortals,
  parseFullConfigFile,
  parsePortalsFile,
} from '@/themes';
import type { UxmConfigDocument } from '@/themes';
import {
  ButtonDanger,
  ButtonSecondary,
  DataTable,
  Icon,
  IconButton,
  Loader,
  Menu,
  Select,
  TextInput,
} from '@/ui';
import type { DataTableColumn, MenuEntry } from '@/ui';

import { useStudioT } from '../i18n';

import {
  BulkImportBody,
  ButtonSpinner,
  ConfirmFooter,
  ErrorBanner,
  Frame,
  ManagerDialog,
  ManagerI18n,
  downloadJson,
  styles,
  useConfigDocument,
  useFilePicker,
  useSummaryText,
} from './shared';

import type { BulkImportState } from './shared';
import type { UxmPortalsManagerModalProps, UxmPortalsManagerProps } from './types';
import type { CSSProperties, ReactNode } from 'react';

interface PortalRow {
  id: string;
  name: string;
  /** A theme id, `default` for none. */
  themeId: string;
  locked: boolean;
}

type Screen =
  | { kind: 'list' }
  | { kind: 'remove'; row: PortalRow }
  | ({ kind: 'import-bulk' } & BulkImportState)
  | { kind: 'restore'; doc: UxmConfigDocument };

const idStyle: CSSProperties = {
  fontFamily: 'var(--font-mono, ui-monospace, monospace)',
  fontSize: 12,
  color: 'var(--color-text-muted)',
  wordBreak: 'break-all',
};

function PortalsManagerView({
  mode,
  open = true,
  onClose,
  controller,
  lockedPortals,
  onChange,
  exportName,
  className,
}: UxmPortalsManagerProps & { mode: 'modal' | 'inline'; open?: boolean; onClose?: () => void }) {
  const t = useStudioT();
  const summaryText = useSummaryText();
  const { doc, loadFailed, busy, error, setError, run, apply, accept } = useConfigDocument(
    controller,
    open,
    onChange,
    t('chrome', 'Saving portals failed. Please try again.'),
  );

  const titleId = useId();
  const [screen, setScreen] = useState<Screen>({ kind: 'list' });
  const [newId, setNewId] = useState('');
  const [newName, setNewName] = useState('');
  const [editing, setEditing] = useState<{ id: string; name: string; themeId: string } | null>(null);
  const [notice, setNotice] = useState('');

  const locked = lockedPortals ?? [];
  const portals = doc ? normalizePortals(doc[UXM_PORTALS_KEY]) : null;
  const rows: PortalRow[] = portals
    ? [
        // A locked portal is listed even before the document has it.
        ...locked
          .filter((p) => !portals[p.id])
          .map((p) => ({ id: p.id, name: p.name, themeId: DEFAULT_THEME_ID, locked: true })),
        ...Object.entries(portals).map(([id, p]) => ({
          id,
          name: p.name,
          themeId: p.themeId || DEFAULT_THEME_ID,
          locked: locked.some((l) => l.id === id),
        })),
      ].sort((a, b) => Number(b.locked) - Number(a.locked) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id))
    : [];

  const themeOptions = doc
    ? listThemes(doc).map((r) => ({ value: r.id, label: r.name }))
    : [{ value: DEFAULT_THEME_ID, label: t('chrome', 'Default') }];
  // An assignment whose theme is gone wears the default — say so instead of showing an id.
  const themeLabel = (id: string) => themeOptions.find((o) => o.value === id)?.label ?? themeOptions[0].label;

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

  const idTrimmed = newId.trim();
  const idInvalid = idTrimmed !== '' && !isValidPortalId(idTrimmed);
  const idTaken = !!idTrimmed && rows.some((r) => r.id === idTrimmed);
  const canAdd = !!portals && !!idTrimmed && !idInvalid && !idTaken && !!newName.trim() && !busy;

  const add = async () => {
    if (await apply({ type: 'portal.save', id: idTrimmed, name: newName, isNew: true })) {
      setNewId('');
      setNewName('');
    }
  };

  const saveEdit = async () => {
    if (!editing) return;
    const r = await apply({ type: 'portal.save', id: editing.id, name: editing.name, themeId: editing.themeId });
    if (r) setEditing(null);
  };

  const remove = async (row: PortalRow) => {
    if (await apply({ type: 'portal.remove', id: row.id })) back();
  };

  const exportList = () =>
    run(async () => {
      downloadJson(exportPortals(await controller.read()), `uxm-portals-${slug}-${fileTimestamp()}.json`);
    }, t('chrome', 'Exporting failed. Please try again.'));

  const exportFull = () =>
    run(async () => {
      downloadJson(await controller.read(), `uxm-config-${slug}-${fileTimestamp()}.json`);
    }, t('chrome', 'Exporting the configuration failed. Please try again.'));

  const listFile = useFilePicker((raw) => {
    setError('');
    const file = parsePortalsFile(raw);
    if (!file || !portals) return setError(t('chrome', 'This file is not a valid UXM portal list export.'));
    const ids = Object.keys(file);
    const existing = ids.filter((id) => rows.some((r) => r.id === id)).length;
    setScreen({ kind: 'import-bulk', what: 'portals', raw, total: ids.length, existing, mode: 'merge', onConflict: 'skip' });
  });

  const fullFile = useFilePicker((raw) => {
    setError('');
    const parsed = parseFullConfigFile(raw);
    if (!parsed) return setError(t('chrome', 'This file is not a valid UXM configuration export.'));
    setScreen({ kind: 'restore', doc: parsed });
  });

  const importBulk = async (s: BulkImportState) => {
    const r = await apply({ type: 'portals.import', file: s.raw, options: { mode: s.mode, onConflict: s.onConflict } });
    if (!r) return;
    setNotice(`${t('chrome', 'Portal list imported:')} ${r.summary ? summaryText(r.summary) : ''}`);
    back();
  };

  const restore = async (next: UxmConfigDocument) => {
    const ok = await run(async () => {
      await controller.replaceAll!(next);
      accept(next);
      return true;
    });
    if (ok) back();
  };

  // ── Screens ──

  const frame = (title: string, body: ReactNode, footer: ReactNode) => (
    <ManagerDialog titleId={titleId} mode={mode} open={open} onClose={closeAll}>
      <Frame titleId={titleId} mode={mode} title={title} size="sm" onClose={mode === 'modal' ? back : undefined} footer={footer} className={className}>
        {body}
        <ErrorBanner message={error} />
      </Frame>
    </ManagerDialog>
  );

  if (screen.kind === 'remove') {
    return frame(
      t('chrome', 'Remove portal'),
      <p style={styles.text}>
        {t('chrome', 'Remove portal “{name}”? It will use the Default theme at runtime until it is registered again.', {
          name: screen.row.name,
        })}
      </p>,
      <ConfirmFooter
        busy={busy}
        onCancel={back}
        onConfirm={() => void remove(screen.row)}
        confirmLabel={t('chrome', 'Remove')}
        confirm={ButtonDanger}
      />,
    );
  }

  if (screen.kind === 'import-bulk') {
    return frame(
      t('chrome', 'Import a portal list'),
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

  // ── The list ──

  const columns: DataTableColumn<PortalRow>[] = [
    {
      key: 'id',
      header: t('chrome', 'Portal ID'),
      render: (row) => <span style={idStyle}>{row.id}</span>,
      maxWidth: 240,
    },
    {
      key: 'name',
      header: t('chrome', 'Name'),
      render: (row) =>
        editing?.id === row.id ? (
          <TextInput
            clearLabel={t('chrome', 'Clear')}
            value={editing.name}
            onChange={(e) => setEditing({ ...editing, name: e.target.value })}
            placeholder={t('chrome', 'Portal name')}
            aria-label={t('chrome', 'Portal name')}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setEditing(null);
              if (e.key === 'Enter' && editing.name.trim() && !busy) void saveEdit();
            }}
            disabled={busy}
          />
        ) : (
          row.name
        ),
    },
    {
      key: 'theme',
      header: t('chrome', 'Theme'),
      render: (row) =>
        editing?.id === row.id ? (
          <Select
            value={editing.themeId}
            onChange={(e) => setEditing({ ...editing, themeId: e.target.value })}
            aria-label={t('chrome', 'Portal theme')}
            disabled={busy}
          >
            {themeOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        ) : (
          themeLabel(row.themeId)
        ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (row) => (
        <div style={{ ...styles.row, gap: 4, justifyContent: 'flex-end' }}>
          {editing?.id === row.id ? (
            <>
              <IconButton
                aria-label={t('chrome', 'Save changes')}
                title={t('chrome', 'Save')}
                onClick={() => void saveEdit()}
                disabled={busy || !editing.name.trim()}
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
              <IconButton
                aria-label={t('chrome', 'Edit {name}', { name: row.name })}
                title={t('chrome', 'Edit name / theme')}
                onClick={() => setEditing({ id: row.id, name: row.name, themeId: row.themeId })}
                disabled={busy}
              >
                <Icon glyph="pencil" size={14} />
              </IconButton>
              {row.locked ? (
                <IconButton aria-hidden="true" aria-label="" tabIndex={-1} disabled style={{ visibility: 'hidden' }}>
                  <Icon glyph="trash" size={14} />
                </IconButton>
              ) : (
                <IconButton
                  aria-label={t('chrome', 'Remove {name}', { name: row.name })}
                  title={t('chrome', 'Remove portal')}
                  onClick={() => setScreen({ kind: 'remove', row })}
                  disabled={busy}
                >
                  <Icon glyph="trash" size={14} />
                </IconButton>
              )}
            </>
          )}
        </div>
      ),
    },
  ];

  const menu: MenuEntry[] = [
    { key: 'export-list', label: t('chrome', 'Export the portal list'), icon: 'save', onSelect: () => void exportList(), disabled: !doc },
    { key: 'import-list', label: t('chrome', 'Import a portal list…'), icon: 'upload', onSelect: listFile.open, disabled: !doc },
    ...(controller.replaceAll
      ? ([
          { separator: true, key: 'sep' },
          { key: 'export-full', label: t('chrome', 'Export full configuration'), icon: 'save', onSelect: () => void exportFull(), disabled: !doc },
          { key: 'import-full', label: t('chrome', 'Import full configuration…'), icon: 'upload', onSelect: fullFile.open, disabled: !doc, danger: true },
        ] satisfies MenuEntry[])
      : []),
  ];

  return (
    <ManagerDialog titleId={titleId} mode={mode} open={open} onClose={closeAll} locked={!!editing}>
      {/* lg: DataTable stacks into cards under 480px, and md minus the modal's padding lands below that. */}
      <Frame titleId={titleId}
        mode={mode}
        title={t('chrome', 'Portals')}
        size="lg"
        onClose={closeAll}
        className={className}
        footer={
          <div style={styles.footer}>
            <div style={styles.grow}>
              <TextInput
                clearLabel={t('chrome', 'Clear')}
                value={newId}
                onChange={(e) => setNewId(e.target.value)}
                placeholder={t('chrome', 'Portal id (vx-…)')}
                aria-label={t('chrome', 'New portal id')}
                error={idInvalid ? t('chrome', 'Portal id must not contain spaces') : idTaken ? t('chrome', 'This portal is already registered') : ''}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && canAdd) void add();
                }}
                disabled={busy || !portals}
              />
            </div>
            <div style={styles.grow}>
              <TextInput
                clearLabel={t('chrome', 'Clear')}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder={t('chrome', 'Portal name')}
                aria-label={t('chrome', 'New portal name')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && canAdd) void add();
                }}
                disabled={busy || !portals}
              />
            </div>
            <ButtonSecondary onClick={() => void add()} disabled={!canAdd}>
              <Icon glyph="plus" size={14} /> {t('chrome', 'Add')}
            </ButtonSecondary>
          </div>
        }
      >
        <div style={styles.row}>
          <p style={{ ...styles.muted, ...styles.grow }}>
            {t('chrome', 'Assign a theme to each generated portal. A portal reads its assignment at runtime; portals without one — or not listed here — use the Default theme.')}
          </p>
          <Menu
            items={menu}
            aria-label={t('chrome', 'More portal actions')}
            renderTrigger={({ triggerProps }) => (
              <IconButton {...triggerProps} aria-label={t('chrome', 'More portal actions')} disabled={busy}>
                <Icon glyph="kebab" size={16} />
              </IconButton>
            )}
          />
          {listFile.input}
          {fullFile.input}
        </div>

        {!doc && !loadFailed && (
          <div style={styles.row}>
            <Loader variant="spinner" />
            <span style={styles.muted}>{t('chrome', 'Loading portals…')}</span>
          </div>
        )}
        {loadFailed && !doc && (
          <p style={styles.muted}>{t('chrome', 'Loading portals failed. Close the dialog and try again.')}</p>
        )}
        {doc && rows.length === 0 && (
          <p style={styles.muted}>
            {t('chrome', 'No portals yet. Copy the portal id from the generated portal’s package.json ({field}) and add it below.', {
              field: 'package.json → portal.id',
            })}
          </p>
        )}
        {rows.length > 0 && (
          <DataTable columns={columns} rows={rows} rowKey={(row) => row.id} density="compact" />
        )}

        {notice && !error && <p style={styles.muted} role="status">{notice}</p>}
        <ErrorBanner message={error} />
      </Frame>
    </ManagerDialog>
  );
}

/**
 * The realm's portals and the theme each wears: add one by id, rename it,
 * change its theme, remove it, export / import the list, and — when the
 * controller allows — back up or restore the whole configuration.
 *
 * Rendered in place; for the dialog form use {@link UxmPortalsManagerModal}.
 */
export function UxmPortalsManager({ locale, ...props }: UxmPortalsManagerProps) {
  return (
    <ManagerI18n locale={locale}>
      <PortalsManagerView mode="inline" {...props} />
    </ManagerI18n>
  );
}

/** {@link UxmPortalsManager} in a modal dialog. */
export function UxmPortalsManagerModal({ locale, open, onClose, ...props }: UxmPortalsManagerModalProps) {
  return (
    <ManagerI18n locale={locale}>
      <PortalsManagerView mode="modal" open={open} onClose={onClose} {...props} />
    </ManagerI18n>
  );
}
