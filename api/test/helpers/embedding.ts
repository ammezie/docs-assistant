import { MockEmbeddingModelV4 } from 'ai/test';
import { EMBEDDING_DIMENSIONS } from '../../src/ai/models.js';
import { estimateTokens } from '../../src/lib/tokens.js';

const STOPWORDS = new Set(
  'the a an and or of to in on for with by is are be it its as at from that this how do does i my you your can what which when'.split(
    ' ',
  ),
);

// A deterministic stand-in for a real embedding model: words are reduced to
// their first four letters and hashed into a fixed-size vector, then the
// vector is normalised. Texts that share words point the same way, so
// similarity search behaves sensibly in tests without any API call.
export function hashEmbedding(text: string, dimensions = EMBEDDING_DIMENSIONS): number[] {
  const vector = new Array<number>(dimensions).fill(0);
  for (const word of text.toLowerCase().match(/[a-z0-9]+/g) ?? []) {
    if (word.length < 3 || STOPWORDS.has(word)) continue;
    const stem = word.slice(0, 4);
    let hash = 2166136261;
    for (const char of stem) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
    vector[Math.abs(hash) % dimensions]! += 1;
  }
  const norm = Math.hypot(...vector) || 1;
  return vector.map((value) => value / norm);
}

export function createMockEmbeddingModel(maxEmbeddingsPerCall = 16) {
  return new MockEmbeddingModelV4({
    maxEmbeddingsPerCall,
    doEmbed: async ({ values }) => ({
      embeddings: values.map((value) => hashEmbedding(value)),
      usage: { tokens: values.reduce((total, value) => total + estimateTokens(value), 0) },
      warnings: [],
    }),
  });
}
