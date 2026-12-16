import type { AnswerResult, Retriever } from '../types.js';

/** DECIDE (M3): the lowest retrieval score you'll answer from. */
export const MIN_RELEVANCE = 0.5;

/** DECIDE (M3): how many chunks go to the model. */
export const ANSWER_CHUNKS = 6;

/**
 * M3. Retrieves, then either declines or streams an answer.
 *
 * - When there are no results, or the best score is below MIN_RELEVANCE, returns
 *   { kind: 'declined', closest } without calling the chat model. `closest` lists
 *   the distinct pages of the results, numbered from 1.
 * - Otherwise builds the prompt from the top ANSWER_CHUNKS results and returns
 *   { kind: 'answer', sources, result } where `result` is streamText's result.
 *
 * `retrieve` defaults to your best search strategy; tests pass their own.
 */
export async function answerQuestion(
  question: string,
  options: { retrieve?: Retriever; abortSignal?: AbortSignal } = {},
): Promise<AnswerResult> {
  void question;
  void options;
  throw new Error('Not implemented (M3): answerQuestion');
}
