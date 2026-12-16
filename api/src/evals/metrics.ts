/**
 * M2. The share of `expectedUrls` that appear among the first `k` result URLs.
 * Duplicate URLs in the results count once. Returns a number from 0 to 1.
 */
export function recallAtK(resultUrls: string[], expectedUrls: string[], k: number): number {
  void resultUrls;
  void expectedUrls;
  void k;
  throw new Error('Not implemented (M2): recallAtK');
}

/** M2. 1 / the rank of the first relevant result (rank starts at 1), or 0 if none. */
export function reciprocalRank(resultUrls: string[], expectedUrls: string[]): number {
  void resultUrls;
  void expectedUrls;
  throw new Error('Not implemented (M2): reciprocalRank');
}
