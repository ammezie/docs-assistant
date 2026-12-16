import type { Source } from '../types.js';

export interface FaithfulnessVerdict {
  /** True when every claim in the answer is supported by the cited sources. */
  faithful: boolean;
  /** Claims the sources don't support. Empty when faithful. */
  unsupportedClaims: string[];
}

/**
 * M3. Asks the judge model whether `answer` is supported by the text of the
 * sources it was given. Returns a validated verdict (structured output).
 */
export async function judgeFaithfulness(
  question: string,
  answer: string,
  sources: (Source & { content: string })[],
): Promise<FaithfulnessVerdict> {
  void question;
  void answer;
  void sources;
  throw new Error('Not implemented (M3): judgeFaithfulness');
}
