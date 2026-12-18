import type { SearchResult } from '../types.js';

/**
 * M2. Reciprocal rank fusion. A chunk scores the sum over lists of
 * 1 / (k + rank), where rank starts at 1. Chunks are matched by chunkId,
 * each appears once, and the result is sorted best first, with `score`
 * set to the fused score. Ties keep the order of first appearance.
 */
export function fuseRankings(
  lists: SearchResult[][],
  options: { k?: number } = {},
): SearchResult[] {
  void lists;
  void options;
  throw new Error('Not implemented (M2): fuseRankings');
}

/** M2. Vector and keyword search, fused. Returns the top `k`. */
export async function hybridSearch(query: string, k: number): Promise<SearchResult[]> {
  void query;
  void k;
  throw new Error('Not implemented (M2): hybridSearch');
}
