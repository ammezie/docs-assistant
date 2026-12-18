import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { MockEmbeddingModelV4 } from 'ai/test';
import { beforeEach, describe, expect, it } from 'vitest';
import { getEmbeddingModel } from '../src/ai/models.js';
import { indexDocs } from '../src/ingest/indexDocs.js';
import { searchByVector } from '../src/search/vectorSearch.js';
import { resetDatabase } from './helpers/db.js';
import { BASE_URL, copyFixtureDocs, FIXTURE_DOCS, url } from './helpers/fixtures.js';
import { useServer } from './helpers/server.js';

const embeddingCalls = () =>
  (getEmbeddingModel() as unknown as MockEmbeddingModelV4).doEmbedCalls.length;

describe('M1 indexDocs', () => {
  beforeEach(resetDatabase);

  it('indexes every page and reports what it did', async () => {
    const report = await indexDocs({ dir: FIXTURE_DOCS, baseUrl: BASE_URL });
    expect(report).toMatchObject({ pages: 8, indexed: 8, skipped: 0, removed: 0 });
    expect(report.chunks).toBeGreaterThanOrEqual(8);
    expect(report.embeddingTokens).toBeGreaterThan(0);
  });

  it('skips unchanged pages on a second run, without embedding anything', async () => {
    await indexDocs({ dir: FIXTURE_DOCS, baseUrl: BASE_URL });
    const before = embeddingCalls();
    const report = await indexDocs({ dir: FIXTURE_DOCS, baseUrl: BASE_URL });
    expect(report).toMatchObject({ pages: 8, indexed: 0, skipped: 8, chunks: 0 });
    expect(embeddingCalls()).toBe(before);
  });

  it('re-indexes only the page that changed, replacing its old chunks', async () => {
    const dir = await copyFixtureDocs();
    await indexDocs({ dir, baseUrl: BASE_URL });
    const file = join(dir, 'security/csrf.md');
    await writeFile(
      file,
      (await readFile(file, 'utf8')).replace('hidden input', 'hidden zebracorn input'),
    );

    const report = await indexDocs({ dir, baseUrl: BASE_URL });

    expect(report).toMatchObject({ indexed: 1, skipped: 7 });
    const results = await searchByVector('zebracorn', 20);
    const csrf = results.filter((result) => result.url === url('/security/csrf'));
    expect(csrf.some((result) => result.content.includes('zebracorn'))).toBe(true);
    expect(csrf.some((result) => result.content.includes('hidden input'))).toBe(false);
  });
});

describe('M1 searchByVector', () => {
  beforeEach(async () => {
    await resetDatabase();
    await indexDocs({ dir: FIXTURE_DOCS, baseUrl: BASE_URL });
  });

  it('finds the page that answers the question first', async () => {
    const [top] = await searchByVector('How do I validate file uploads and their size limit?', 3);
    expect(top!.url).toBe(url('/guides/validation'));
    expect(top!.headingPath).toContain('File uploads');
    const [migrations] = await searchByVector('run pending database migrations', 3);
    expect(migrations!.url).toBe(url('/guides/database'));
  });

  it('returns at most k results, best first, with full details', async () => {
    const results = await searchByVector('routing parameters', 4);
    expect(results).toHaveLength(4);
    const scores = results.map((result) => result.score);
    expect(scores).toEqual([...scores].sort((a, b) => b - a));
    expect(scores[0]).toBeLessThanOrEqual(1.0001);
    for (const result of results) {
      expect(result).toMatchObject({
        chunkId: expect.any(String),
        url: expect.stringMatching(/^https:\/\/docs\.example\.com\//),
        title: expect.any(String),
        content: expect.any(String),
      });
      expect(Array.isArray(result.headingPath)).toBe(true);
    }
  });
});

describe('M1 GET /search', () => {
  const server = useServer();
  beforeEach(async () => {
    await resetDatabase();
    await indexDocs({ dir: FIXTURE_DOCS, baseUrl: BASE_URL });
  });

  it('returns the closest chunks as JSON', async () => {
    const res = await fetch(
      `${server.url}/search?q=${encodeURIComponent('csrf token header')}&k=2`,
    );
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.results).toHaveLength(2);
    expect(body.results[0].url).toBe(url('/security/csrf'));
  });

  it('defaults k to 5 and caps it at 20', async () => {
    const defaults = await (await fetch(`${server.url}/search?q=routing`)).json();
    expect(defaults.results).toHaveLength(5);
    const capped = await (await fetch(`${server.url}/search?q=routing&k=500`)).json();
    expect(capped.results.length).toBeLessThanOrEqual(20);
  });

  it('rejects a missing query', async () => {
    const res = await fetch(`${server.url}/search`);
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ error: 'invalid_request' });
  });
});
