import { useState, useMemo, useCallback, useEffect, useId, type CSSProperties } from 'react';

import {
  Avatar,
  Banner,
  ButtonGroup,
  ButtonPrimary,
  ButtonSecondary,
  ButtonTertiary,
  Card,
  Checkbox,
  Chip,
  DataTable,
  FormField,
  Icon,
  IconButton,
  IconTile,
  InlineFilter,
  InputWithIcon,
  PageHeader,
  SectionHeader,
  Select,
  StatCard,
  Tabs,
  Tag,
  ToggleSwitch,
  type DataTableColumn,
  type TagType,
} from '@/ui';

import { useStudioT, useStudioTp } from '../i18n';
import { useUxm } from '../lib/context';
import { registry } from '../lib/registry';
import { useGlobalTheme } from '../lib/use-global-theme';
import { generateOverridesCss } from '../persistence/generate-css';

/**
 * This page is the last thing a user sees before Publish, so it has to show
 * what an app will render after the save. It is built from the real atoms,
 * and the component overrides reach them through `generateOverridesCss` —
 * the exact CSS Publish writes — scoped to the page by `scopeComponentCss`.
 * The brand layer (tokens, fonts, type roles) is already applied live by the
 * studio, so only the per-component blocks are taken here.
 *
 * The page keeps no copy of any atom's styling: hover, pressed, focus and
 * disabled states are the stylesheets', and a knob left at its default
 * writes nothing, so the atom paints its CSS fallback exactly as an app does.
 *
 * `scaled()` sizes the few plain-text lines the page and the success screen
 * set themselves, by the same `--type-scale` rule the stylesheets follow.
 */
type TypeRole = 'display' | 'page-title' | 'section-title';

const scaled = (px: number | string, role?: TypeRole) => {
  const base = typeof px === 'number' ? `${px}px` : px;
  return `calc(${base}${role ? ` * var(--type-${role}-scale, 1)` : ''} * var(--type-scale, 1))`;
};
const roleFont = (role: TypeRole) =>
  `var(--type-${role}-font, var(--brand-heading-font, inherit))`;
const roleWeight = (role: TypeRole, fallback: number) =>
  `var(--type-${role}-weight, var(--brand-heading-weight, ${fallback}))`;

const PAGE_CLASS = 'uxm-studio-preview-page';

/**
 * The per-component blocks of `css` (a `generateOverridesCss` output), each
 * selector nested under `scope`. Blocks on anything but a `.uxm-*` selector —
 * `:root` tokens, `body`, `@font-face`, the dark-theme token block — are
 * dropped: the studio applies the brand layer live, and these must not leak
 * onto the studio's own chrome, which is built from the same atoms.
 */
export function scopeComponentCss(css: string, scope: string): string {
  const blocks: string[] = [];
  for (const [, selector, body] of css.matchAll(/^([^\s@{}][^{}\n]*?)\s*\{\n([^{}]*)\}/gm)) {
    const parts = selector.split(',').map((part) => part.trim());
    if (!parts.every((part) => part.startsWith('.uxm-'))) continue;
    blocks.push(`${parts.map((part) => `${scope} ${part}`).join(', ')} {\n${body}}`);
  }
  return blocks.join('\n');
}

const RANGES = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
];
const TABS = [
  { value: 'overview', label: 'Overview' },
  { value: 'motions', label: 'Motions' },
  { value: 'pipelines', label: 'Pipelines' },
];
const FILTERS = ['All', 'Active', 'Draft', 'Archived'];

interface Row { name: string; status: string; amount: string }
const ROWS: Row[] = [
  { name: 'Enterprise SaaS', status: 'Active', amount: '$84,500' },
  { name: 'Product-Led Growth', status: 'Active', amount: '$215,000' },
  { name: 'Channel Partner', status: 'Draft', amount: '$32,750' },
];
const STATUS_TAG: Record<string, TagType> = { Active: 'accent', Draft: 'warning' };
const COLUMNS: DataTableColumn<Row>[] = [
  { key: 'name', header: 'Name' },
  {
    key: 'status',
    header: 'Status',
    render: (r) => <Tag type={STATUS_TAG[r.status] ?? 'neutral'} size="small">{r.status}</Tag>,
  },
  { key: 'amount', header: 'Amount', align: 'right' },
];

/** The dashboard an app would render, live-interactive so states can be tried. */
function DashboardPage({ logo }: { logo: string | undefined }) {
  const [range, setRange] = useState('week');
  const [tab, setTab] = useState('overview');
  const [filter, setFilter] = useState('All');
  const [segment, setSegment] = useState('Enterprise');
  const [confirm, setConfirm] = useState(true);
  const [autoPublish, setAutoPublish] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(true);
  const nameId = useId();
  const segmentId = useId();

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <img
          src={logo || '/viax-logo.svg'}
          alt="Logo"
          style={{ height: 22, maxWidth: 140, objectFit: 'contain', flexShrink: 0 }}
          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
        />
        <div style={{ height: 22, width: 1, backgroundColor: 'var(--color-border)', flexShrink: 0 }} />
        <PageHeader
          style={{ flex: 1, minWidth: 0 }}
          title={<span id="uxm-preview-modal-title">Dashboard</span>}
          meta="Revenue overview for Q1 2026"
          actions={
            <>
              <ButtonGroup options={RANGES} value={range} onChange={setRange} aria-label="Range" />
              <ButtonSecondary>Export</ButtonSecondary>
              <ButtonPrimary>New Report</ButtonPrimary>
              <Avatar initials="LR" />
            </>
          }
        />
      </div>

      <Tabs options={TABS} value={tab} onChange={setTab} style={{ marginBottom: 16 }} />

      {bannerVisible && (
        <div style={{ marginBottom: 16, animation: 'alertSlide 0.25s ease-out' }}>
          <Banner
            variant="success"
            title="Q1 forecast beat target by 12%. Nice work."
            onDismiss={() => setBannerVisible(false)}
          />
        </div>
      )}

      <div style={{ display: 'flex', gap: 14, marginBottom: 20 }}>
        <StatCard style={{ flex: 1 }} label="Total Revenue" value="$48.2K" trend="+12.5%" trendDirection="up" />
        <StatCard style={{ flex: 1 }} label="Active Users" value="2,847" trend="+8.2%" trendDirection="up" />
        <StatCard style={{ flex: 1 }} label="Churn Rate" value="3.1%" trend="+0.4%" trendDirection="down" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 16, marginBottom: 20 }}>
        <div style={{ minWidth: 0 }}>
          <InlineFilter
            style={{ marginBottom: 10 }}
            filters={
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {FILTERS.map((f) => (
                  <Chip key={f} mode="filter" selected={filter === f} onClick={() => setFilter(f)}>{f}</Chip>
                ))}
              </div>
            }
          />
          <DataTable columns={COLUMNS} rows={ROWS} rowKey={(r) => r.name} stackAt={false} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Card shadow>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <IconTile size={32} iconBg="var(--color-accent-subtle)" iconColor="var(--color-accent-bold)">
                <Icon glyph="bolt" size={16} />
              </IconTile>
              <SectionHeader level={3} subtitle="Updated 2h ago">Quick Analytics</SectionHeader>
            </div>
            <p style={{ fontSize: scaled(12), color: 'var(--color-text-muted)', lineHeight: 'var(--type-body-line-height, 1.5)', margin: 0 }}>
              Track key metrics and performance across active motions.
            </p>
          </Card>
          <Card>
            <SectionHeader level={3} style={{ marginBottom: 12 }}>Quick Add</SectionHeader>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <FormField label="Name" htmlFor={nameId}>
                <InputWithIcon id={nameId} placeholder="Motion name" icon={<Icon glyph="pencil" />} />
              </FormField>
              <FormField label="Segment" htmlFor={segmentId}>
                <Select id={segmentId} value={segment} onChange={(e) => setSegment(e.target.value)}>
                  {['Enterprise', 'Mid-Market', 'SMB', 'Startup'].map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </Select>
              </FormField>
              <Checkbox checked={confirm} onChange={setConfirm}>Send confirmation email</Checkbox>
              <ToggleSwitch checked={autoPublish} onChange={setAutoPublish}>Auto-publish</ToggleSwitch>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <ButtonTertiary>Cancel</ButtonTertiary>
                <ButtonPrimary>Create</ButtonPrimary>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontSize: scaled(12), color: 'var(--color-text-muted)', marginRight: 4 }}>Tags:</span>
        <Tag type="success">Active</Tag>
        <Tag type="warning">Draft</Tag>
        <Tag type="info">Q1 2026</Tag>
        <Tag type="neutral">Revenue</Tag>
      </div>
    </>
  );
}

// ── Success state ──

function BuildSuccess({ onClose }: { onClose: () => void }) {
  const t = useStudioT();
  const tp = useStudioTp();
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      height: '100%', gap: 16, textAlign: 'center',
    }}>
      <div style={{
        width: 72, height: 72, borderRadius: '50%', backgroundColor: 'var(--color-accent-subtle)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        animation: 'scaleIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
      }}>
        {/* Animated BuildSuccess check — kept inline because the
            stroke-dasharray draw animation is per-path. <Icon> doesn't
            forward per-path style, so swapping would lose the draw
            effect. The path itself is the same as the `check` glyph. */}
        <svg width={36} height={36} fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="var(--color-accent-bold)">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5"
            style={{
              strokeDasharray: 30,
              strokeDashoffset: 0,
              animation: 'drawCheck 0.4s ease-out 0.2s both',
            }}
          />
        </svg>
      </div>
      <div>
        <h2 id="uxm-preview-modal-title" style={{
          fontFamily: roleFont('page-title'),
          textTransform: 'var(--brand-heading-text-transform)' as CSSProperties['textTransform'],
          letterSpacing: 'var(--brand-heading-letter-spacing)',
          fontSize: scaled(22, 'page-title'),
          fontWeight: roleWeight('page-title', 700),
          color: 'var(--color-text)', margin: '0 0 6px',
        }}>{t('chrome', 'Design system ready')}</h2>
        <p style={{ fontSize: scaled(14), color: 'var(--color-text-muted)', margin: 0 }}>
          {tp('chrome', { one: '{count} component configured', other: '{count} components configured' }, registry.length)}
        </p>
      </div>
      <ButtonPrimary onClick={onClose} style={{ marginTop: 8 }}>
        {t('chrome', 'Close')}
      </ButtonPrimary>
    </div>
  );
}

// ── Main modal ──

export function PreviewModal({ onClose }: { onClose: () => void }) {
  const t = useStudioT();
  const { getAllOverrides, brand, persistence, capabilities } = useUxm();
  const globalTheme = useGlobalTheme();
  const activeLogo = globalTheme === 'dark' ? (brand.logoUrlDark || brand.logoUrl) : brand.logoUrl;
  const activeFavicon = globalTheme === 'dark' ? (brand.faviconUrlDark || brand.faviconUrl) : brand.faviconUrl;
  const [built, setBuilt] = useState(false);
  const [building, setBuilding] = useState(false);
  const [buildError, setBuildError] = useState<string | null>(null);
  const pageCss = useMemo(
    () => scopeComponentCss(generateOverridesCss(getAllOverrides(), brand), `.${PAGE_CLASS}`),
    [getAllOverrides, brand],
  );

  // Escape-to-close — the modal has no focus trap, so this is the primary
  // keyboard dismissal path.
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleBuild = useCallback(async () => {
    setBuilding(true);
    setBuildError(null);
    try {
      await persistence.save({ overrides: getAllOverrides(), brand });
      setBuilt(true);
    } catch (err) {
      setBuildError(err instanceof Error ? err.message : t('chrome', 'Build failed'));
    } finally {
      setBuilding(false);
    }
  }, [getAllOverrides, brand, persistence, t]);

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events -- modal backdrop click-to-dismiss; the close control inside is keyboard-accessible
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 50,
        backgroundColor: 'rgba(0,0,0,0.4)',
        backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        animation: 'fadeIn 0.2s ease-out',
      }}
      onClick={onClose}
    >
      <style>{`
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(16px) } to { opacity: 1; transform: translateY(0) } }
        @keyframes scaleIn { from { transform: scale(0) } to { transform: scale(1) } }
        @keyframes drawCheck { from { stroke-dashoffset: 30 } to { stroke-dashoffset: 0 } }
        @keyframes alertSlide { from { opacity: 0; transform: translateY(-6px) } to { opacity: 1; transform: translateY(0) } }

        .uxm-browser-tab {
          position: relative;
          display: flex;
          align-items: center;
          gap: 8px;
          max-width: 240px;
          padding: 6px 16px 6px 12px;
          background-color: var(--color-card);
          border-top-left-radius: 10px;
          border-top-right-radius: 10px;
        }
        .uxm-browser-tab::before,
        .uxm-browser-tab::after {
          content: "";
          position: absolute;
          bottom: 0;
          width: 10px;
          height: 10px;
          background-color: transparent;
        }
        .uxm-browser-tab::before {
          left: -10px;
          border-bottom-right-radius: 10px;
          box-shadow: 4px 0 0 0 var(--color-card);
        }
        .uxm-browser-tab::after {
          right: -10px;
          border-bottom-left-radius: 10px;
          box-shadow: -4px 0 0 0 var(--color-card);
        }
      `}</style>

      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events -- backdrop-dismiss guard: stops clicks inside the dialog from bubbling to the backdrop; the dialog panel isn't itself an interactive control */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="uxm-preview-modal-title"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '90vw', maxWidth: 960, height: '85vh', maxHeight: 680,
          backgroundColor: 'var(--color-surface)', borderRadius: 16,
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
          boxShadow: 'var(--shadow-2xl)',
          animation: 'slideUp 0.25s ease-out',
        }}
      >
        {built ? (
          <BuildSuccess onClose={onClose} />
        ) : (
          <>
            {/* Browser tab strip */}
            <div style={{
              display: 'flex', alignItems: 'flex-end', gap: 0,
              paddingTop: 8, paddingLeft: 24, paddingRight: 12,
              backgroundColor: 'var(--color-surface-alt)',
            }}>
              <div className="uxm-browser-tab">
                <img
                  src={activeFavicon || '/favicon.ico'}
                  alt=""
                  width={14}
                  height={14}
                  style={{ flexShrink: 0, objectFit: 'contain' }}
                  onError={(e) => { (e.currentTarget as HTMLImageElement).style.visibility = 'hidden'; }}
                />
                <span style={{
                  fontSize: scaled(12), color: 'var(--color-text)', fontWeight: 500,
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                }}>
                  Modo — Dashboard
                </span>
              </div>
              <IconButton
                aria-label={t('chrome', 'Close preview')}
                onClick={onClose}
                style={{ marginLeft: 'auto', marginBottom: 6 }}
              >
                <Icon glyph="close" size={16} strokeWidth={1.5} />
              </IconButton>
            </div>

            {/* The app's page: real atoms, themed by the CSS Publish writes. */}
            <style>{pageCss}</style>
            <div className={PAGE_CLASS} style={{ flex: 1, overflow: 'auto', padding: 24 }}>
              <DashboardPage logo={activeLogo} />
            </div>

            {/* Build CTA — hidden in read-only mode (static portal) */}
            {capabilities.persist && (
              <div style={{
                padding: '16px 24px', borderTop: '1px solid var(--color-border)', backgroundColor: 'var(--color-card)',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <p style={{ fontSize: scaled(13), color: buildError ? 'var(--color-danger-text)' : 'var(--color-text-muted)', margin: 0 }}>
                  {buildError ?? t('chrome', 'Publish saves your changes to the environment')}
                </p>
                <ButtonPrimary
                  onClick={handleBuild}
                  disabled={building}
                  style={{
                    cursor: building ? 'not-allowed' : 'pointer',
                    opacity: building ? 0.6 : 1,
                  }}
                >
                  <Icon glyph="cursor-arrow-rays" size={16} strokeWidth={2} />
                  {building ? t('chrome', 'Publishing…') : t('chrome', 'Publish')}
                </ButtonPrimary>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
