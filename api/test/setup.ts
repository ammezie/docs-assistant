import { afterEach, vi } from 'vitest';
import { resetChatModel } from './helpers/chat.js';

// Tests run against an in-memory Postgres (PGlite) with pgvector and YOUR
// migrations from api/drizzle, plus mock models. No network, no API key.
vi.mock('../src/db/client.js', async () => {
  const { existsSync } = await import('node:fs');
  const { PGlite } = await import('@electric-sql/pglite');
  const { vector } = await import('@electric-sql/pglite-pgvector');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const schema = await import('../src/db/schema.js');
  const client = new PGlite({ extensions: { vector } });
  const db = drizzle(client, { schema });
  if (existsSync('drizzle/meta/_journal.json')) {
    await migrate(db, { migrationsFolder: 'drizzle' });
  }
  return { db, pool: { end: async () => {} } };
});

vi.mock('../src/ai/models.js', async (importOriginal) => {
  const original = await importOriginal<typeof import('../src/ai/models.js')>();
  const { createMockEmbeddingModel } = await import('./helpers/embedding.js');
  const { currentChatModel } = await import('./helpers/chat.js');
  const embedding = createMockEmbeddingModel();
  return {
    ...original,
    getEmbeddingModel: () => embedding,
    getChatModel: () => currentChatModel(),
    getJudgeModel: () => currentChatModel(),
  };
});

afterEach(() => resetChatModel());
