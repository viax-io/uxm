import { parseUxmConfig } from './document';

import type { UxmConfigDocument } from './types';

/**
 * Where a realm's UXM config document lives. The library never talks to a
 * backend itself: a host implements this (or builds one with
 * {@link createGraphqlUxmConfigSource}) and owns auth, URLs, retries and caching.
 */
export interface UxmConfigSource {
  /** The document; `{}` when the realm has none yet. Throws when it can't be read. */
  read(): Promise<UxmConfigDocument>;
  /** Replaces the whole document. */
  write(doc: UxmConfigDocument): Promise<void>;
}

/** The viax API query that reads the document (`config` is a JSON string). */
export const GET_UXM_CONFIG_QUERY = /* GraphQL */ `
  query UxmConfig { getUxmConfig { config } }
`;

/** The viax API mutation that replaces the document (`config` is a JSON string). */
export const SAVE_UXM_CONFIG_MUTATION = /* GraphQL */ `
  mutation SaveUxmConfig($config: String) { saveUxmConfig(config: $config) }
`;

/**
 * Runs one GraphQL operation and resolves with its `data`. The host's client:
 * it adds the token, picks the endpoint, refreshes on 401 and throws on
 * GraphQL `errors`.
 */
export type GraphqlExecute = <T>(query: string, variables?: Record<string, unknown>) => Promise<T>;

/**
 * A {@link UxmConfigSource} over the viax API's `getUxmConfig` / `saveUxmConfig`.
 * Reading text that isn't a JSON object throws `UxmConfigParseError`, so a
 * read-modify-write never overwrites a document it couldn't read.
 */
export function createGraphqlUxmConfigSource({ execute }: { execute: GraphqlExecute }): UxmConfigSource {
  return {
    read: async () => {
      const data = await execute<{ getUxmConfig?: { config?: unknown } | null }>(GET_UXM_CONFIG_QUERY);
      return parseUxmConfig(data?.getUxmConfig?.config);
    },
    write: async (doc) => {
      const data = await execute<{ saveUxmConfig?: boolean | null }>(SAVE_UXM_CONFIG_MUTATION, {
        config: JSON.stringify(doc),
      });
      if (data?.saveUxmConfig === false) throw new Error('The realm refused to save its UXM config.');
    },
  };
}

/** Reads the document and changes it with read-modify-write. */
export interface UxmConfigRepository {
  read(): Promise<UxmConfigDocument>;
  /**
   * Reads the document now, applies `mutate`, writes the result and resolves
   * with it. `mutate` may throw to abort (nothing is written). When it returns
   * the same object it was given, nothing is written either.
   *
   * Last write wins: the backend offers no version check, so two writers in
   * the same instant can still lose one change. The fresh read keeps that
   * window as short as it can be.
   */
  update(mutate: (doc: UxmConfigDocument) => UxmConfigDocument): Promise<UxmConfigDocument>;
}

/** A {@link UxmConfigRepository} over any source. Uncached: wrap `source.read` to add a cache. */
export function createUxmConfigRepository(source: UxmConfigSource): UxmConfigRepository {
  return {
    read: () => source.read(),
    update: async (mutate) => {
      const doc = await source.read();
      const next = mutate(doc);
      if (next === doc) return doc;
      await source.write(next);
      return next;
    },
  };
}
