import type { SearchResult } from '../types.js';

/**
 * M1. Embeds the query and returns the `k` chunks with the highest cosine
 * similarity, best first. `score` is the similarity (1 = identical direction).
 */
export async function searchByVector(query: string, k: number): Promise<SearchResult[]> {
  void query;
  void k;
  throw new Error('Not implemented (M1): searchByVector');
}
