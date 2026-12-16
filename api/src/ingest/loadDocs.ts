import type { SourceDoc } from '../types.js';

/**
 * M1. Reads every .md and .mdx file under `dir`, recursively, and returns one
 * SourceDoc per file, sorted by path.
 *
 * - `path` is relative to `dir`, with forward slashes.
 * - `url` is `baseUrl` + the path without its extension. An index file maps to
 *   its folder: "index.md" -> baseUrl + "/", "guides/index.md" -> baseUrl + "/guides".
 * - `title` comes from the front matter's `title`, else the first `# ` heading,
 *   else the file name.
 * - `contentHash` is a hash of the raw file contents (sha256 is fine).
 * - Other files (images, JSON) are ignored.
 */
export async function loadDocs(dir: string, baseUrl: string): Promise<SourceDoc[]> {
  void dir;
  void baseUrl;
  throw new Error('Not implemented (M1): loadDocs');
}
