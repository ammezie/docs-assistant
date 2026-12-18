import type { Chunk, ChunkOptions, SourceDoc } from '../types.js';

/**
 * M1. Splits one cleaned page into chunks for embedding.
 *
 * - Every chunk has at most `maxTokens` tokens (estimateTokens), except a single
 *   code block that is larger on its own: it becomes one chunk, unsplit.
 * - A fenced code block is never cut in two.
 * - `headingPath` lists the headings the chunk starts under, outermost first.
 *   Lines starting with "#" inside a code block are not headings.
 * - No text is lost: every non-empty line of the page appears in some chunk.
 * - Consecutive chunks in the same section repeat about `overlapTokens` of
 *   text, so a sentence near a boundary is findable from both sides.
 * - `index` counts from 0, and `id` is stable for the same content.
 *
 * Takes the doc's cleaned text as `text` so you can test chunking apart from cleaning.
 */
export function chunkDocument(
  doc: Pick<SourceDoc, 'url' | 'title'>,
  text: string,
  options: ChunkOptions,
): Chunk[] {
  void doc;
  void text;
  void options;
  throw new Error('Not implemented (M1): chunkDocument');
}
