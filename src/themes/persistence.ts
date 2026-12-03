import { defaultTheme, sanitizeTheme, themeConfig, themeMeta, withThemeConfig } from './document';
import { DEFAULT_THEME_ID } from './types';

import type { UxmConfigRepository } from './repository';
import type { UxmConfigDocument, UxmTheme } from './types';
import type { StudioPersistence } from '../studio/persistence/types';

/** Image types that are safe as an `<img>` source and as a favicon (SVG is inert in an `<img>`). */
export const BRAND_ASSET_TYPES: readonly string[] = [
  'image/svg+xml',
  'image/png',
  'image/webp',
  'image/jpeg',
  'image/x-icon',
  'image/vnd.microsoft.icon',
];

export interface DataUrlUploadOptions {
  /** Largest file accepted, in bytes. Unset = no limit. */
  maxBytes?: number;
  /** MIME types accepted (e.g. {@link BRAND_ASSET_TYPES}). Unset = any. */
  allowedTypes?: readonly string[];
}

// Rounds UP, so a file a byte over the cap never reads "128 KB, limit 128 KB".
const kb = (bytes: number) => `${Math.ceil(bytes / 1024)} KB`;

/**
 * A `StudioPersistence.uploadAsset` that needs no backend: the file becomes a
 * `data:` URL kept inside the theme. Rejections carry a message the studio's
 * Brand Settings shows as is.
 *
 * Note: `generateOverridesCss` drops `data:` URLs from `--brand-logo-url` /
 * `--brand-icon-url`, so an embedded logo shows wherever the brand's URL is
 * read directly but not where a page styles from those variables.
 */
export function createDataUrlUpload(opts: DataUrlUploadOptions = {}): StudioPersistence['uploadAsset'] {
  const { maxBytes, allowedTypes } = opts;
  return (file: File) => {
    if (allowedTypes && !allowedTypes.includes(file.type)) {
      const seen = file.type ? `“${file.type}”` : 'an unrecognized type';
      return Promise.reject(new Error(`Unsupported file type (${seen}). Use SVG, PNG, WebP, JPEG or ICO.`));
    }
    if (maxBytes !== undefined && file.size > maxBytes) {
      return Promise.reject(
        new Error(
          `File is too large (${kb(file.size)}). The limit is ${kb(maxBytes)} — uploaded images are kept ` +
            'in the theme. An SVG is usually a few KB.',
        ),
      );
    }
    return new Promise<{ url: string }>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ url: String(reader.result) });
      reader.onerror = () => reject(reader.error ?? new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  };
}

export interface ThemedPersistenceOptions {
  /** Where the document lives. */
  repository: UxmConfigRepository;
  /** The theme the studio edits. Default: the default theme. */
  themeId?: string;
  /** What the studio opens on when the theme was never published (e.g. the host's default logos). */
  initial?: UxmTheme;
  /** Brand-asset upload. Default: {@link createDataUrlUpload} with no limits. */
  uploadAsset?: StudioPersistence['uploadAsset'];
  /** Last change to the document before it is written, e.g. listing the host app in `portals`. */
  prepareSave?: (doc: UxmConfigDocument) => UxmConfigDocument;
  /** Called with the document as written, e.g. to refresh the page or tell other tabs. */
  onSaved?: (doc: UxmConfigDocument) => void;
}

/**
 * A `StudioPersistence` for `UxmApp` that edits one theme of the realm's
 * document. Pass a new instance (and remount `UxmApp`, e.g. via `key`) to
 * switch themes.
 *
 * - `load` reads the theme. A named theme that no longer exists is an error —
 *   never recreated from defaults.
 * - `save` writes only that theme's slot, read-modify-write, keeping every
 *   other key. It refuses when `load` never succeeded (the studio would be
 *   showing library defaults, and publishing them would overwrite the real
 *   theme), and when the named theme was deleted elsewhere in the meantime.
 */
export function createThemedPersistence(opts: ThemedPersistenceOptions): StudioPersistence {
  const { repository, themeId = DEFAULT_THEME_ID, initial, prepareSave, onSaved } = opts;
  const uploadAsset = opts.uploadAsset ?? createDataUrlUpload();
  const missing = () => new Error('That theme no longer exists. Pick another theme.');
  let loaded = false;

  return {
    load: async () => {
      const doc = await repository.read();
      if (themeId !== DEFAULT_THEME_ID && !themeMeta(doc, themeId)) throw missing();
      loaded = true;
      // A default theme that was never published (no `overrides`/`brand` at all) opens on `initial`.
      const published = themeId === DEFAULT_THEME_ID ? defaultTheme(doc) : themeConfig(doc, themeId);
      return published ?? initial ?? null;
    },
    save: async (state) => {
      if (!loaded) {
        throw new Error(
          'The published theme could not be read, so publishing now would overwrite it. Reload and try again.',
        );
      }
      const clean = sanitizeTheme(state);
      const written = await repository.update((doc) => {
        if (themeId !== DEFAULT_THEME_ID && !themeMeta(doc, themeId)) throw missing();
        const next = withThemeConfig(doc, themeId, clean);
        return prepareSave ? prepareSave(next) : next;
      });
      onSaved?.(written);
    },
    uploadAsset,
    capabilities: { persist: true, upload: true },
  };
}
