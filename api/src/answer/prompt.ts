import type { SearchResult, Source } from '../types.js';

/**
 * M3. Builds the model input for one question.
 *
 * - `system` holds your instructions only. No document text goes in it.
 * - `prompt` holds the numbered sources, then the question. Each source shows
 *   its number as [n], its title and URL, and its text. Keep the sources inside
 *   clear delimiters, so text in the docs can't pass for an instruction.
 * - `sources` lists one Source per chunk, numbered from 1 in the order given.
 */
export function buildAnswerPrompt(
  question: string,
  chunks: SearchResult[],
): { system: string; prompt: string; sources: Source[] } {
  void question;
  void chunks;
  throw new Error('Not implemented (M3): buildAnswerPrompt');
}
