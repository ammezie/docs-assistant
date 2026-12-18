import { beforeAll, describe, expect, it } from 'vitest';
import { indexDocs } from '../src/ingest/indexDocs.js';
import { streamed, useChatModel } from './helpers/chat.js';
import { resetDatabase } from './helpers/db.js';
import { BASE_URL, FIXTURE_DOCS } from './helpers/fixtures.js';
import { postJson, useServer } from './helpers/server.js';

const QUESTION = 'How do I validate file uploads and their size limit?';

// Each test pretends to be a different client, so rate limits don't leak between tests.
let clientCounter = 0;
const asClient = () => ({ headers: { 'x-forwarded-for': `203.0.113.${++clientCounter}` } });

async function ask(serverUrl: string, init = asClient()) {
  useChatModel({ doStream: streamed('Use the file() rule [1].') });
  const res = await postJson(`${serverUrl}/ask`, { question: QUESTION }, init);
  return { res, body: await res.text() };
}

// Reads the `data-answer` part out of the server-sent events.
function answerIdFrom(body: string): string {
  for (const line of body.split('\n')) {
    if (!line.startsWith('data: ') || line === 'data: [DONE]') continue;
    const part = JSON.parse(line.slice(6)) as { type: string; data?: { id?: string } };
    if (part.type === 'data-answer' && part.data?.id) return part.data.id;
  }
  throw new Error('No data-answer part with an id in the stream');
}

describe('M4 API', () => {
  const server = useServer();
  beforeAll(async () => {
    await resetDatabase();
    await indexDocs({ dir: FIXTURE_DOCS, baseUrl: BASE_URL });
  });

  it('sends an answer id with every answer', async () => {
    const { body } = await ask(server.url);
    expect(answerIdFrom(body)).toBeTruthy();
  });

  it('limits each client to ASK_RATE_LIMIT_PER_MINUTE questions a minute', async () => {
    const client = asClient();
    for (let i = 0; i < 10; i++) {
      const { res } = await ask(server.url, client);
      expect(res.status).toBe(200);
    }
    const { res, body } = await ask(server.url, client);
    expect(res.status).toBe(429);
    expect(JSON.parse(body)).toMatchObject({ error: 'rate_limited' });

    const other = await ask(server.url);
    expect(other.res.status).toBe(200);
  });

  it('rejects a question over 500 characters', async () => {
    const res = await postJson(`${server.url}/ask`, { question: 'x'.repeat(501) }, asClient());
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ error: 'invalid_request' });
  });

  it('records feedback on an answer, and replaces a second vote', async () => {
    const id = answerIdFrom((await ask(server.url)).body);
    expect((await postJson(`${server.url}/feedback`, { answerId: id, helpful: true })).status).toBe(
      204,
    );
    expect(
      (await postJson(`${server.url}/feedback`, { answerId: id, helpful: false })).status,
    ).toBe(204);
  });

  it('rejects feedback for an unknown answer or a bad body', async () => {
    const unknown = await postJson(`${server.url}/feedback`, {
      answerId: 'no-such-answer',
      helpful: true,
    });
    expect(unknown.status).toBe(404);
    expect(await unknown.json()).toMatchObject({ error: 'not_found' });
    const bad = await postJson(`${server.url}/feedback`, { helpful: 'yes' });
    expect(bad.status).toBe(400);
  });
});
