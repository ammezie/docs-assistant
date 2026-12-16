import { cp, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const FIXTURE_DOCS = fileURLToPath(new URL('../fixtures/docs', import.meta.url));
export const BASE_URL = 'https://docs.example.com';
export const url = (path: string) => `${BASE_URL}${path}`;

/** A private copy of the fixture docs that a test can change. */
export async function copyFixtureDocs(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'docs-'));
  await cp(FIXTURE_DOCS, dir, { recursive: true });
  return dir;
}
