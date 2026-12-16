/**
 * M1. Turns a page's raw Markdown or MDX into clean text for chunking.
 *
 * - Removes front matter (a leading block between --- lines).
 * - Removes MDX import and export lines.
 * - Removes HTML and JSX tags, keeping the text inside them
 *   (`<Note>Back up first.</Note>` becomes `Back up first.`).
 * - Leaves fenced code blocks exactly as they are, including any tags or
 *   front-matter-looking lines inside them.
 * - Collapses runs of three or more newlines to two, and trims the result.
 */
export function cleanMarkdown(markdown: string): string {
  void markdown;
  throw new Error('Not implemented (M1): cleanMarkdown');
}
