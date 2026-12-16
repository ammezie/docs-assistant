import type { IndexReport } from '../types.js';

/**
 * M1 (removal in M3). The ingestion pipeline: load, clean, chunk, embed, store.
 *
 * - A page whose contentHash matches what's stored is skipped: no embedding call.
 * - A changed page has its old chunks replaced, in one transaction.
 * - (M3) A page stored in the database but gone from disk is deleted, with its chunks.
 */
export async function indexDocs(options: { dir: string; baseUrl: string }): Promise<IndexReport> {
  void options;
  throw new Error('Not implemented (M1): indexDocs');
}
