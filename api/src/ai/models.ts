import type { EmbeddingModel, LanguageModel } from 'ai';

// DECIDE (M1): your provider and models. Install the provider package
// (for example @ai-sdk/google or @ai-sdk/openai), read its key from the
// environment, and return the models here. Keep model ids in env vars, not code.

/** Must equal the vector column's size in your schema. */
export const EMBEDDING_DIMENSIONS = 768;

/** The model that embeds chunks and queries. */
export function getEmbeddingModel(): EmbeddingModel {
  throw new Error('Not implemented (M1): return your embedding model');
}

/** The model that rewrites queries and writes answers. */
export function getChatModel(): LanguageModel {
  throw new Error('Not implemented (M2): return your chat model');
}

/** The model that judges answers in the eval (M3). Ideally a different, stronger model. */
export function getJudgeModel(): LanguageModel {
  throw new Error('Not implemented (M3): return your judge model');
}
