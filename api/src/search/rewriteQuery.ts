/**
 * M2. Asks the chat model to turn a chatty or vague question into a short
 * search query. Returns one trimmed line. If the model call fails, returns the
 * original question unchanged: rewriting must never break search.
 */
export async function rewriteQuery(question: string): Promise<string> {
  void question;
  throw new Error('Not implemented (M2): rewriteQuery');
}
