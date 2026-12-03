'use client';

import { useSyncExternalStore } from 'react';

import { sanitizeTheme } from '../document';

import type { UxmTheme } from '../types';

/** The theme a page is wearing right now, shared by everything that reads it. */
export interface UxmThemeStore {
  get(): UxmTheme;
  /** Replaces the theme, remembers it (when the store has a `storageKey`) and notifies subscribers. */
  set(theme: UxmTheme): void;
  /** Returns an unsubscribe function. */
  subscribe(listener: () => void): () => void;
}

export interface UxmThemeStoreOptions {
  /**
   * localStorage key to remember the theme under, so a repeat visit paints the
   * right look before the backend answers. Namespace it per realm/app
   * (e.g. `${realm}-uxm-theme`). Unset = memory only.
   */
  storageKey?: string;
  /** The theme before anything is set or remembered. Default: empty (the shipped look). */
  initial?: UxmTheme;
}

const EMPTY: UxmTheme = { overrides: {}, brand: {} };

/**
 * A small external store for the live theme — the applier, a header that shows
 * the brand logo and the code that loads the theme all share one value.
 * Reading storage is lazy (first `get`), so creating a store at module scope
 * touches no browser API; storage errors (private mode, quota) are ignored.
 */
export function createUxmThemeStore(opts: UxmThemeStoreOptions = {}): UxmThemeStore {
  const { storageKey, initial = EMPTY } = opts;
  const listeners = new Set<() => void>();
  let current: UxmTheme | undefined;

  const restore = (): UxmTheme => {
    if (!storageKey || typeof localStorage === 'undefined') return initial;
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? sanitizeTheme(JSON.parse(raw)) : initial;
    } catch {
      return initial;
    }
  };

  return {
    get: () => (current ??= restore()),
    set: (theme) => {
      current = theme;
      if (storageKey && typeof localStorage !== 'undefined') {
        try {
          localStorage.setItem(storageKey, JSON.stringify(theme));
        } catch {
          /* storage unavailable — the theme still applies for this page */
        }
      }
      // One failing listener must not stop the others.
      listeners.forEach((l) => {
        try {
          l();
        } catch (e) {
          console.error('[uxm] theme store listener failed', e);
        }
      });
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** The store's current theme; re-renders when it changes. On the server: the store's `initial`. */
export function useUxmThemeStore(store: UxmThemeStore): UxmTheme {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}
