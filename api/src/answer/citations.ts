import type { Source } from '../types.js';

/**
 * M3. Finds citation markers like [1] or [2][3] in `text`.
 * - `cited`: the matching sources, each once, in order of first citation.
 * - `invalid`: cited numbers with no matching source, each once, in order.
 */
export function extractCitations(
  text: string,
  sources: Source[],
): { cited: Source[]; invalid: number[] } {
  void text;
  void sources;
  throw new Error('Not implemented (M3): extractCitations');
}
