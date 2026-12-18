import { readFile } from 'node:fs/promises';
import { beforeAll, describe, expect, it } from 'vitest';
import { recallAtK, reciprocalRank } from '../src/evals/metrics.js';
import { indexDocs } from '../src/ingest/indexDocs.js';
import { fuseRankings, hybridSearch } from '../src/search/fusion.js';
import { keywordSearch } from '../src/search/keywordSearch.js';
import { rewriteQuery } from '../src/search/rewriteQuery.js';
import type { RetrievalCase, SearchResult } from '../src/types.js';
import { text, useChatModel } from './helpers/chat.js';
import { resetDatabase } from './helpers/db.js';
import { BASE_URL, FIXTURE_DOCS, url } from './helpers/fixtures.js';

const hit = (chunkId: string, pageUrl = url(`/${chunkId}`)): SearchResult => ({
  chunkId,
  url: pageUrl,
  title: chunkId,
  headingPath: [],
  content: chunkId,
  score: 0,
});

describe('M2 metrics', () => {
  it('computes recall at k over distinct URLs', () => {
    const results = ['/a', '/b', '/a', '/c', '/d'].map(url);
    expect(recallAtK(results, [url('/a')], 1)).toBe(1);
    expect(recallAtK(results, [url('/a'), url('/c')], 2)).toBe(0.5);
    expect(recallAtK(results, [url('/a'), url('/c')], 4)).toBe(1);
    expect(recallAtK(results, [url('/z')], 5)).toBe(0);
  });

  it('computes the reciprocal rank of the first relevant result', () => {
    const results = ['/a', '/b', '/c'].map(url);
    expect(reciprocalRank(results, [url('/a')])).toBe(1);
    expect(reciprocalRank(results, [url('/c'), url('/b')])).toBe(0.5);
    expect(reciprocalRank(results, [url('/z')])).toBe(0);
  });
});

describe('M2 fuseRankings', () => {
  it('sums 1 / (k + rank) across lists, once per chunk, best first', () => {
    const fused = fuseRankings(
      [
        [hit('a'), hit('b'), hit('c')],
        [hit('c'), hit('a')],
      ],
      { k: 60 },
    );
    expect(fused.map((result) => result.chunkId)).toEqual(['a', 'c', 'b']);
    expect(fused[0]!.score).toBeCloseTo(1 / 61 + 1 / 62, 10);
    expect(fused[1]!.score).toBeCloseTo(1 / 63 + 1 / 61, 10);
    expect(fused[2]!.score).toBeCloseTo(1 / 62, 10);
  });

  it('defaults k to 60 and keeps first-appearance order on ties', () => {
    const fused = fuseRankings([[hit('x')], [hit('y')]]);
    expect(fused.map((result) => result.chunkId)).toEqual(['x', 'y']);
    expect(fused[0]!.score).toBeCloseTo(1 / 61, 10);
  });
});

describe('M2 keyword and hybrid search', () => {
  beforeAll(async () => {
    await resetDatabase();
    await indexDocs({ dir: FIXTURE_DOCS, baseUrl: BASE_URL });
  });

  it('finds exact terms with full-text search', async () => {
    const [top] = await keywordSearch('X-CSRF-TOKEN header', 3);
    expect(top!.url).toBe(url('/security/csrf'));
    expect(top!.score).toBeGreaterThan(0);
    const [limits] = await keywordSearch('Retry-After', 3);
    expect(limits!.url).toBe(url('/security/rate-limiting'));
  });

  it('returns nothing when no chunk matches', async () => {
    expect(await keywordSearch('xylophonic quasar', 5)).toEqual([]);
  });

  it('combines both searches', async () => {
    const results = await hybridSearch('How do I limit requests per minute for each IP?', 5);
    expect(results.length).toBeLessThanOrEqual(5);
    expect(results[0]!.url).toBe(url('/security/rate-limiting'));
    expect(new Set(results.map((result) => result.chunkId)).size).toBe(results.length);
  });
});

describe('M2 rewriteQuery', () => {
  it("returns the model's rewrite as one trimmed line", async () => {
    const model = useChatModel({ doGenerate: text('  file upload size limit validation\n') });
    expect(await rewriteQuery('hey so my users upload huge pics, how do I stop that??')).toBe(
      'file upload size limit validation',
    );
    expect(JSON.stringify(model.doGenerateCalls[0]!.prompt)).toContain('upload huge pics');
  });

  it('falls back to the original question when the model fails', async () => {
    useChatModel({
      doGenerate: async () => {
        throw new Error('provider down');
      },
    });
    expect(await rewriteQuery('how do I add CSRF tokens?')).toBe('how do I add CSRF tokens?');
  });
});

describe('M2 your retrieval set', () => {
  it('has at least 40 questions, each with expected page URLs', async () => {
    const set: RetrievalCase[] = JSON.parse(await readFile('evals/retrieval-set.json', 'utf8'));
    expect(set.length).toBeGreaterThanOrEqual(40);
    for (const item of set) {
      expect(item.question.trim().length).toBeGreaterThan(5);
      expect(item.expectedUrls.length).toBeGreaterThan(0);
      for (const expected of item.expectedUrls) expect(expected).toMatch(/^https?:\/\//);
    }
    expect(new Set(set.map((item) => item.question)).size).toBe(set.length);
  });
});
