import type { Chunk } from '../types.js';

/**
 * M1. Embeds chunk contents with AI SDK's embedMany and getEmbeddingModel(),
 * at most `batchSize` values per call. Returns the embeddings in the same
 * order as `chunks`, and the total tokens the provider reported.
 */
export async function embedChunks(
  chunks: Chunk[],
  options: { batchSize: number } = { batchSize: 64 },
): Promise<{ embeddings: number[][]; tokens: number }> {
  void chunks;
  void options;
  throw new Error('Not implemented (M1): embedChunks');
}
