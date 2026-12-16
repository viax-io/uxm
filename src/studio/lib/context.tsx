import { createContext, useContext, useState, useCallback, useEffect, useReducer, useRef, type ReactNode } from 'react';

import { RETIRED_KEYS } from '../persistence/generate-css-mapping';
import { createReadOnlyPersistence } from '../persistence/read-only';

import { colorKnobTakesNone } from './none-color';
import { getComponentDef, registry } from './registry';

import type { BrandConfig, StyleOverrides } from './types';
import type { StudioPersistence } from '../persistence/types';


export type Theme = 'light' | 'dark';

/**
 * What the user PICKED, which is not the same thing as `Theme` — the concrete
 * theme actually painted. `auto` resolves by time of day, so it has no fixed
 * answer and cannot live in `Theme`.
 *
 * Deliberately a separate type rather than widening `Theme`: `useUxm().theme`
 * is public, and consumers branch on it exhaustively. Adding a third member
 * there would break every one of those at compile time for no gain, since what
 * they want is still "light or dark, right now".
 */
export type ThemeMode = Theme | 'auto';

/** Daytime is light, night is dark — the same 06:00-18:00 split modo uses. */
function themeForNow(): Theme {
  const hour = new Date().getHours();
  return hour >= 6 && hour < 18 ? 'light' : 'dark';
}

/** Collapse a picked mode to the theme that should actually paint. */
export function resolveThemeMode(mode: ThemeMode): Theme {
  return mode === 'auto' ? themeForNow() : mode;
}

/** A captured runtime event, shown in the Events tab's live log. */
export interface LoggedEvent {
  /** Unique id — used as React key. Wall-clock ms is fine for ordering
   *  and dedupe; a counter suffix handles the rare same-tick burst. */
  id: string;
  /** When the event fired (wall-clock ms). */
  ts: number;
  /** Canonical handler name, e.g. "onClick". */
  name: string;
  /** Short payload preview (already JSON-stringified, truncated). */
  payload: string;
  /** Tag name of the DOM target that fired the event, for context. */
  target: string;
}

/** Cap on the log size — prevents runaway memory if a Slider's onChange
 *  fires hundreds of times during a drag. The oldest entries fall off. */
const EVENT_LOG_LIMIT = 200;

interface UxmContextValue {
  selectedId: string;
  selectComponent: (id: string) => void;
  getOverrides: (id: string) => StyleOverrides;
  getAllOverrides: () => Record<string, StyleOverrides>;
  setOverride: (componentId: string, key: string, value: string | number | boolean) => void;
  resetOverride: (componentId: string, key: string) => void;
  resetOverrides: (componentId: string) => void;
  /** Variant selections are ephemeral UI state for the currently-selected
   * component — they decide which knobs are visible in the panel, but never
   * persist to overrides or get saved to components.css/json. Resets to
   * empty on every `selectComponent`. */
  getCurrentVariants: () => Record<string, string | number | boolean>;
  setVariant: (key: string, value: string | number | boolean) => void;
  /** The theme actually painted. `auto` is already resolved here. */
  theme: Theme;
  /** Set a concrete theme. Equivalent to `setThemeMode` with 'light' or 'dark'. */
  setTheme: (theme: Theme) => void;
  /** What the user picked — 'auto' included. Use this to drive a mode control. */
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  brand: BrandConfig;
  setBrand: (partial: Partial<BrandConfig>) => void;
  /** Event log for the currently-selected component. Resets on selection change. */
  eventLog: LoggedEvent[];
  /** Push a captured event into the log. Called by the canvas wrapper. */
  pushEvent: (e: Omit<LoggedEvent, 'id' | 'ts'>) => void;
  /** Clear the log for the current component. */
  clearEvents: () => void;
  /** Injected persistence backend (HTTP for app, read-only for static portal). */
  persistence: StudioPersistence;
  /** Convenience mirror of `persistence.capabilities` for UI gating. */
  capabilities: StudioPersistence['capabilities'];
}

const UxmContext = createContext<UxmContextValue | null>(null);

const THEME_STORAGE_KEY = 'uxm:theme';

// Stable default so consumers that omit `persistence` reuse one instance instead
// of getting a fresh object every render (which would re-run the load effect).
const defaultPersistence = createReadOnlyPersistence();

/**
 * Variant keys a def no longer DECLARES but that legacy saves may still carry,
 * because the variant was retired after it had already been persisted.
 *
 * Matching only against the live registry would let these through: the key is
 * absent from `layoutVariants`, so the filter below treats it as a style edit.
 * It then counts towards the panel's "has overrides" check (a phantom Reset
 * button on an untouched install) and, because it matches no entry in
 * `PER_COMPONENT_MAPPING` and no real CSS property, `generateOverridesCss`
 * emits it as a dead `--uxm-{id}-{key}` declaration on every save.
 *
 * Same bookkeeping as the RETIRED-knob mappings in `generate-css.ts`: a key is
 * only ever added here, never removed, because old saves never stop existing.
 */
const RETIRED_VARIANT_KEYS: Record<string, readonly string[]> = {
  // Retired when the Icon preview became a whole-set grid — there is no single
  // glyph to pick any more, so the def declares no variants at all.
  icon: ['glyph'],
};

/**
 * Strip layoutVariant keys from a loaded overrides bag. Legacy saves
 * (from before variants were ephemeral) wrote variant values into the
 * same `overrides` dict as style edits — historical artifacts now,
 * ignored by everything but the panel's "has overrides" checks. Filter
 * at load time so the invariant holds: `overrides[componentId]` only
 * ever contains styleProperty edits.
 */
function stripVariantKeysFromOverrides(
  raw: Record<string, StyleOverrides>,
): Record<string, StyleOverrides> {
  const cleaned: Record<string, StyleOverrides> = {};
  for (const [compId, compOverrides] of Object.entries(raw)) {
    const def = getComponentDef(compId);
    if (!def) {
      cleaned[compId] = compOverrides;
      continue;
    }
    const variantKeys = new Set([
      ...def.layoutVariants.map((v) => v.key),
      ...(RETIRED_VARIANT_KEYS[compId] ?? []),
      // A retired style knob is dropped too: the panel no longer shows it, so
      // left in it would only raise a phantom Reset on the component.
      ...(RETIRED_KEYS[compId] ?? []),
    ]);
    const colorKeys = new Set(def.styleProperties.filter((p) => p.control === 'color').map((p) => p.key));
    const filtered: StyleOverrides = {};
    for (const [k, v] of Object.entries(compOverrides)) {
      if (variantKeys.has(k)) continue;
      // A border or background colour set to None before the picker wrote
      // `transparent` holds `none`, which no colour property takes; load it as
      // what it meant. On a text, icon or ring colour it stays `none`: it has
      // always painted `currentColor` there, and None is not offered for them.
      filtered[k] =
        colorKeys.has(k) && colorKnobTakesNone(k) && typeof v === 'string' && v.trim().toLowerCase() === 'none'
          ? 'transparent'
          : v;
    }
    if (Object.keys(filtered).length > 0) cleaned[compId] = filtered;
  }
  return cleaned;
}

export function UxmProvider({
  children,
  persistence = defaultPersistence,
}: {
  children: ReactNode;
  persistence?: StudioPersistence;
}) {
  const [selectedId, setSelectedId] = useState(registry[0].id);
  const [allOverrides, setAllOverrides] = useState<Record<string, StyleOverrides>>({});
  const [currentVariants, setCurrentVariants] = useState<Record<string, string | number | boolean>>({});
  // `mode` is the source of truth; `theme` is derived from it. Storing the
  // resolved theme too would let the two drift once 'auto' crosses 18:00.
  const [themeMode, setThemeModeState] = useState<ThemeMode>('light');
  // Deriving in render is not enough on its own: nothing re-renders at 18:00,
  // so a tab left open would keep painting the old theme until some unrelated
  // state changed. `tick` exists purely to force that re-render.
  const [tick, bumpTick] = useReducer((n: number) => n + 1, 0);
  const theme = resolveThemeMode(themeMode);

  useEffect(() => {
    if (themeMode !== 'auto') return undefined;
    const now = new Date();
    const next = new Date(now);
    next.setMinutes(0, 0, 0);
    const hour = now.getHours();
    if (hour < 6) next.setHours(6);
    else if (hour < 18) next.setHours(18);
    else { next.setDate(next.getDate() + 1); next.setHours(6); }
    // Re-running on `tick` is what re-arms it: the fire bumps the counter,
    // which re-enters this effect and schedules the following boundary.
    const id = window.setTimeout(bumpTick, Math.max(1_000, next.getTime() - now.getTime()));
    // A background tab's timer can be throttled or coalesced, so a tab woken
    // after the boundary would still show yesterday's answer. Re-check on the
    // way back in rather than trusting the timer alone.
    const onVisible = () => { if (document.visibilityState === 'visible') bumpTick(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearTimeout(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [themeMode, tick]);
  const [brand, setBrandState] = useState<BrandConfig>({});
  // The log lives on a single state array, not keyed by component id —
  // it represents the *current* selected component's recent activity.
  // Switching components clears it (via the effect below). A counter ref
  // breaks id collisions when many events fire in the same millisecond
  // (Slider drag, keyboard repeat).
  const [eventLog, setEventLog] = useState<LoggedEvent[]>([]);
  const eventCounter = useRef(0);

  // Reset log on selection change — the panel always shows fresh activity
  // for the component currently being inspected.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional reset of the event log when the inspected component changes
    setEventLog([]);
    eventCounter.current = 0;
  }, [selectedId]);

  const pushEvent = useCallback((e: Omit<LoggedEvent, 'id' | 'ts'>) => {
    const ts = Date.now();
    eventCounter.current += 1;
    const entry: LoggedEvent = {
      id: `${ts}-${eventCounter.current}`,
      ts,
      ...e,
    };
    setEventLog((prev) => {
      // Prepend so newest sits on top; cap at LIMIT.
      const next = [entry, ...prev];
      return next.length > EVENT_LOG_LIMIT ? next.slice(0, EVENT_LOG_LIMIT) : next;
    });
  }, []);

  const clearEvents = useCallback(() => {
    setEventLog([]);
    eventCounter.current = 0;
  }, []);

  // Load saved overrides + theme on mount, via the injected persistence
  // backend (HTTP in the app, read-only/seed in the static portal).
  useEffect(() => {
    persistence
      .load()
      .then((data) => {
        if (!data) return;
        if (data.overrides && Object.keys(data.overrides).length > 0) {
          setAllOverrides(stripVariantKeysFromOverrides(data.overrides));
        }
        if (data.brand && typeof data.brand === 'object') {
          setBrandState(data.brand);
        }
      })
      .catch(() => {
        /* ignore load failures — fall back to defaults */
      });

    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot read of persisted theme on mount
      if (stored === 'light' || stored === 'dark' || stored === 'auto') setThemeModeState(stored);
    } catch {
      /* ignore unavailable localStorage */
    }
  }, [persistence]);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    try { localStorage.setItem(THEME_STORAGE_KEY, mode); } catch { /* ignore */ }
  }, []);

  // Kept as-is for callers that only deal in light/dark (the canvas toggle,
  // and any host written before modes existed).
  const setTheme = useCallback((t: Theme) => { setThemeMode(t); }, [setThemeMode]);

  const setBrand = useCallback((partial: Partial<BrandConfig>) => {
    setBrandState((prev) => ({ ...prev, ...partial }));
  }, []);

  const getOverrides = useCallback(
    (id: string) => allOverrides[id] ?? {},
    [allOverrides],
  );

  const setOverride = useCallback(
    (componentId: string, key: string, value: string | number | boolean) => {
      setAllOverrides((prev) => ({
        ...prev,
        [componentId]: { ...prev[componentId], [key]: value },
      }));
    },
    [],
  );

  const getAllOverrides = useCallback(
    () => allOverrides,
    [allOverrides],
  );

  const resetOverride = useCallback((componentId: string, key: string) => {
    setAllOverrides((prev) => {
      const compOverrides = prev[componentId];
      if (!compOverrides || !(key in compOverrides)) return prev;
      const nextComp = { ...compOverrides };
      delete nextComp[key];
      const next = { ...prev };
      if (Object.keys(nextComp).length === 0) {
        delete next[componentId];
      } else {
        next[componentId] = nextComp;
      }
      return next;
    });
  }, []);

  const resetOverrides = useCallback((componentId: string) => {
    setAllOverrides((prev) => {
      const next = { ...prev };
      delete next[componentId];
      return next;
    });
  }, []);

  /**
   * Select a component and reset its variant selections to defaults.
   *
   * Variants are ephemeral UI state ("which knobs am I currently editing")
   * — they reset on every component switch so designers always land on
   * the canonical default view of an atom. Style edits stay in overrides
   * and persist; variant selections are session-only and per-component.
   */
  const selectComponent = useCallback((id: string) => {
    setSelectedId(id);
    setCurrentVariants({});
  }, []);

  const getCurrentVariants = useCallback(
    () => currentVariants,
    [currentVariants],
  );

  const setVariant = useCallback(
    (key: string, value: string | number | boolean) => {
      setCurrentVariants((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  return (
    <UxmContext.Provider
      value={{
        selectedId,
        selectComponent,
        getOverrides,
        getAllOverrides,
        setOverride,
        resetOverride,
        resetOverrides,
        getCurrentVariants,
        setVariant,
        theme,
        setTheme,
        themeMode,
        setThemeMode,
        brand,
        setBrand,
        eventLog,
        pushEvent,
        clearEvents,
        persistence,
        capabilities: persistence.capabilities,
      }}
    >
      {children}
    </UxmContext.Provider>
  );
}

export function useUxm() {
  const ctx = useContext(UxmContext);
  if (!ctx) throw new Error('useUxm must be used within UxmProvider');
  return ctx;
}
