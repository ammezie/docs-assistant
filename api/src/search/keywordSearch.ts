import type { SearchResult } from '../types.js';

/**
 * M2. Postgres full-text search over the same chunks, best first. Returns an
 * empty list when nothing matches. `score` is the text-search rank (> 0).
 */
export async function keywordSearch(query: string, k: number): Promise<SearchResult[]> {
  void query;
  void k;
  throw new Error('Not implemented (M2): keywordSearch');
}
