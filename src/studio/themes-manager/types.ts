import type {
  UxmConfigDocument,
  UxmConfigOp,
  UxmConfigOpResult,
} from '@/themes';

/**
 * How a manager reaches the realm's UXM config: the host's read, and an
 * `apply` that runs `applyUxmConfigOp` in a fresh read-modify-write (client or
 * server). A refused op rejects with its `code`. See src/themes/README.md.
 */
export interface UxmThemesController {
  /** The document, read now. Called when the manager opens and before an export. */
  read(): Promise<UxmConfigDocument>;
  /** Applies one op and resolves with the document as written. */
  apply(op: UxmConfigOp): Promise<UxmConfigOpResult>;
  /** Replaces the whole document. Without it, no full backup / restore is offered. */
  replaceAll?(doc: UxmConfigDocument): Promise<void>;
  /** Writes an empty document. With it, "Init Config" shows when the document is empty or unreadable. */
  init?(): Promise<void>;
}

/** Props both managers share. */
export interface UxmConfigManagerBaseProps {
  controller: UxmThemesController;
  /** The document after every read and change. */
  onChange?: (doc: UxmConfigDocument) => void;
  /** Part of the download file names (the realm, typically). Slugified. */
  exportName?: string;
  /** The language, as `UxmApp` takes it. Omitted: a surrounding studio's, else English. */
  locale?: string;
  className?: string;
}

export interface UxmThemesManagerProps extends UxmConfigManagerBaseProps {
  /** The theme the workbench edits now. */
  activeId: string;
  /** Another theme was picked to edit. */
  onActivate: (id: string) => void;
  /** Ask before switching (unpublished edits are dropped). @default true */
  confirmActivate?: boolean;
  /** The active theme's look may have changed (an import or restore): re-apply it from `doc`. */
  onActiveThemeReplaced?: (doc: UxmConfigDocument) => void;
}

export interface UxmPortalsManagerProps extends UxmConfigManagerBaseProps {
  /** Always listed, never removable (modo lists itself). */
  lockedPortals?: { id: string; name: string }[];
}

/** The modal form of a manager. */
export interface UxmManagerModalProps {
  open: boolean;
  onClose: () => void;
}

export type UxmThemesManagerModalProps = UxmThemesManagerProps & UxmManagerModalProps;
export type UxmPortalsManagerModalProps = UxmPortalsManagerProps & UxmManagerModalProps;
