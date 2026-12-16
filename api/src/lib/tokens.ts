// A rough token estimate: about four characters per token for English text.
// Use it for chunk sizes and budgets. The tests use the same function, so your
// chunker and the tests agree on what "under the limit" means.
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}
