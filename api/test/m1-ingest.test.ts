import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { MockEmbeddingModelV4 } from 'ai/test';
import { describe, expect, it } from 'vitest';
import { getEmbeddingModel } from '../src/ai/models.js';
import { chunkDocument } from '../src/ingest/chunkDocument.js';
import { cleanMarkdown } from '../src/ingest/cleanMarkdown.js';
import { embedChunks } from '../src/ingest/embedChunks.js';
import { loadDocs } from '../src/ingest/loadDocs.js';
import { estimateTokens } from '../src/lib/tokens.js';
import type { Chunk } from '../src/types.js';
import { BASE_URL, FIXTURE_DOCS, url } from './helpers/fixtures.js';

const fence = /^\s*```/;

function nonEmptyLines(text: string) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

async function cleaned(path: string) {
  return cleanMarkdown(await readFile(join(FIXTURE_DOCS, path), 'utf8'));
}

describe('M1 loadDocs', () => {
  it('loads every Markdown and MDX page, sorted by path, and nothing else', async () => {
    const docs = await loadDocs(FIXTURE_DOCS, BASE_URL);
    expect(docs.map((doc) => doc.path)).toEqual([
      'guides/database.md',
      'guides/index.md',
      'guides/installation.md',
      'guides/routing.mdx',
      'guides/validation.md',
      'index.md',
      'security/csrf.md',
      'security/rate-limiting.md',
    ]);
  });

  it('maps paths to public URLs, with index pages mapping to their folder', async () => {
    const byPath = new Map((await loadDocs(FIXTURE_DOCS, BASE_URL)).map((doc) => [doc.path, doc]));
    expect(byPath.get('guides/validation.md')!.url).toBe(url('/guides/validation'));
    expect(byPath.get('guides/routing.mdx')!.url).toBe(url('/guides/routing'));
    expect(byPath.get('guides/index.md')!.url).toBe(url('/guides'));
    expect(byPath.get('index.md')!.url).toBe(url('/'));
  });

  it('takes the title from front matter, then the first heading', async () => {
    const byPath = new Map((await loadDocs(FIXTURE_DOCS, BASE_URL)).map((doc) => [doc.path, doc]));
    expect(byPath.get('security/csrf.md')!.title).toBe('CSRF protection');
    expect(byPath.get('guides/index.md')!.title).toBe('Guides');
  });

  it('hashes the raw contents, so the same file always gets the same hash', async () => {
    const first = await loadDocs(FIXTURE_DOCS, BASE_URL);
    const second = await loadDocs(FIXTURE_DOCS, BASE_URL);
    expect(first.map((doc) => doc.contentHash)).toEqual(second.map((doc) => doc.contentHash));
    expect(new Set(first.map((doc) => doc.contentHash)).size).toBe(first.length);
    expect(first[0]!.markdown).toContain('# Database');
  });
});

describe('M1 cleanMarkdown', () => {
  it('removes front matter, MDX imports and exports, and tags, keeping their text', async () => {
    const text = await cleaned('guides/routing.mdx');
    expect(text).not.toContain('title: Routing');
    expect(text).not.toMatch(/^import /m);
    expect(text).not.toMatch(/^export /m);
    expect(text).not.toContain('<Callout');
    expect(text).toContain('Route definitions are read once at boot');
    expect(text.startsWith('# Routing')).toBe(true);
  });

  it('leaves code blocks exactly as written', async () => {
    const text = await cleaned('guides/routing.mdx');
    expect(text).toContain('```tsx\n<Route path="/admin" middleware={auth} />\n```');
    expect(text).toContain('  // # This comment is not a heading');
  });

  it('collapses long runs of blank lines', () => {
    expect(cleanMarkdown('one\n\n\n\n\ntwo\n')).toBe('one\n\ntwo');
  });
});

describe('M1 chunkDocument', () => {
  const doc = { url: url('/guides/validation'), title: 'Validation' };
  const options = { maxTokens: 120, overlapTokens: 20 };

  async function validationChunks(): Promise<{ text: string; chunks: Chunk[] }> {
    const text = await cleaned('guides/validation.md');
    return { text, chunks: chunkDocument(doc, text, options) };
  }

  it('splits a long page into several chunks under the token limit', async () => {
    const { chunks } = await validationChunks();
    expect(chunks.length).toBeGreaterThan(2);
    for (const chunk of chunks) {
      const isLoneCodeBlock =
        chunk.content.trim().startsWith('```') && chunk.content.trim().endsWith('```');
      if (!isLoneCodeBlock) expect(chunk.tokens).toBeLessThanOrEqual(options.maxTokens);
      expect(chunk.tokens).toBe(estimateTokens(chunk.content));
      expect(chunk.content.trim()).not.toBe('');
    }
  });

  it('never cuts a code block in two', async () => {
    const { chunks } = await validationChunks();
    for (const chunk of chunks) {
      const fences = chunk.content.split('\n').filter((line) => fence.test(line)).length;
      expect(fences % 2, `odd number of fences in chunk ${chunk.index}`).toBe(0);
    }
  });

  it('keeps a code block larger than the limit whole, as its own chunk', () => {
    const big = `# Big\n\n\`\`\`ts\n${Array.from({ length: 80 }, (_, i) => `const line${i} = ${i};`).join('\n')}\n\`\`\``;
    const chunks = chunkDocument({ url: url('/big'), title: 'Big' }, big, options);
    const code = chunks.find((chunk) => chunk.content.includes('const line0 = 0;'))!;
    expect(code.content).toContain('const line79 = 79;');
  });

  it('records the headings each chunk sits under', async () => {
    const { chunks } = await validationChunks();
    const upload = chunks.find((chunk) => chunk.content.includes('multipart form data'))!;
    expect(upload.headingPath.at(-1)).toBe('File uploads');
    const routing = chunkDocument(
      { url: url('/guides/routing'), title: 'Routing' },
      await cleaned('guides/routing.mdx'),
      options,
    );
    expect(
      routing.some((chunk) => chunk.headingPath.includes('This comment is not a heading')),
    ).toBe(false);
  });

  it('loses no text', async () => {
    const { text, chunks } = await validationChunks();
    const squash = (value: string) => value.replace(/\s+/g, ' ');
    const joined = squash(chunks.map((chunk) => chunk.content).join(' '));
    // Every sentence of the page survives, even when a long paragraph is split.
    for (const line of nonEmptyLines(text)) {
      for (const sentence of line.split(/(?<=[.!?])\s+/))
        expect(joined).toContain(squash(sentence));
    }
  });

  it('numbers chunks from 0 and gives them stable, unique ids', async () => {
    const first = (await validationChunks()).chunks;
    const second = (await validationChunks()).chunks;
    expect(first.map((chunk) => chunk.index)).toEqual(first.map((_, i) => i));
    expect(first.map((chunk) => chunk.id)).toEqual(second.map((chunk) => chunk.id));
    expect(new Set(first.map((chunk) => chunk.id)).size).toBe(first.length);
    expect(first.every((chunk) => chunk.url === doc.url && chunk.title === doc.title)).toBe(true);
  });

  it('repeats some text between consecutive chunks of a section', () => {
    const paragraph = Array.from(
      { length: 30 },
      (_, i) => `Sentence number ${i} explains one more detail of the topic.`,
    ).join(' ');
    const chunks = chunkDocument(
      { url: url('/long'), title: 'Long' },
      `# Long\n\n${paragraph}`,
      options,
    );
    expect(chunks.length).toBeGreaterThan(1);
    const lastWords = chunks[0]!.content.trim().split(/\s+/).slice(-3).join(' ');
    expect(chunks[1]!.content).toContain(lastWords);
  });
});

describe('M1 embedChunks', () => {
  it('embeds in batches and keeps the order', async () => {
    const model = getEmbeddingModel() as unknown as MockEmbeddingModelV4;
    const before = model.doEmbedCalls.length;
    const chunks = Array.from({ length: 10 }, (_, i): Chunk => ({
      id: `c${i}`,
      url: url('/x'),
      title: 'X',
      headingPath: [],
      content: `chunk number ${i} about topic${i}`,
      tokens: 8,
      index: i,
    }));

    const { embeddings, tokens } = await embedChunks(chunks, { batchSize: 4 });

    const calls = model.doEmbedCalls.slice(before);
    expect(calls.map((call) => call.values.length)).toEqual([4, 4, 2]);
    expect(embeddings).toHaveLength(10);
    expect(calls.flatMap((call) => call.values)).toEqual(chunks.map((chunk) => chunk.content));
    expect(tokens).toBeGreaterThan(0);
  });
});
