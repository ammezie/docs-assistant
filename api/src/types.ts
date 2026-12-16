import type { Source } from '@docs-assistant/contract';
import type { streamText } from 'ai';

// The shapes every milestone agrees on. The tests depend on these, so change
// one only if you change the tests with it (and tell your reviewer why).

/** One page of the docs, as loaded from disk. */
export interface SourceDoc {
  /** Path relative to the docs folder, with forward slashes, e.g. "guides/validation.md". */
  path: string;
  /** The page's public URL, e.g. "https://docs.example.com/guides/validation". */
  url: string;
  title: string;
  /** The raw file contents, before cleaning. */
  markdown: string;
  /** A hash of `markdown`, used to skip pages that haven't changed. */
  contentHash: string;
}

export interface ChunkOptions {
  /** Upper bound for a chunk, measured with estimateTokens(). */
  maxTokens: number;
  /** Tokens of the previous chunk repeated at the start of the next one. */
  overlapTokens: number;
}

export interface Chunk {
  /** Stable: the same page content always produces the same ids. */
  id: string;
  url: string;
  title: string;
  /** The headings the chunk sits under, outermost first, e.g. ["Validation", "File uploads"]. */
  headingPath: string[];
  content: string;
  /** estimateTokens(content). */
  tokens: number;
  /** Position within the page, starting at 0. */
  index: number;
}

export interface SearchResult {
  chunkId: string;
  url: string;
  title: string;
  headingPath: string[];
  content: string;
  /** Higher is better. For vector search, cosine similarity (1 = identical). */
  score: number;
}

export interface IndexReport {
  /** Pages found on disk. */
  pages: number;
  /** Pages (re-)embedded in this run. */
  indexed: number;
  /** Pages skipped because their content hash hadn't changed. */
  skipped: number;
  /** Pages in the database that no longer exist on disk, and were deleted. */
  removed: number;
  /** Chunks written in this run. */
  chunks: number;
  embeddingTokens: number;
}

export type Retriever = (query: string, k: number) => Promise<SearchResult[]>;

export interface RetrievalCase {
  question: string;
  /** Pages that answer the question. Retrieval succeeds if any chunk of them is returned. */
  expectedUrls: string[];
}

export interface AnswerCase {
  question: string;
  /** True when the docs don't cover the question, so the right answer is to decline. */
  expectRefusal: boolean;
}

export type AnswerResult =
  | {
      kind: 'declined';
      /** The closest pages, shown instead of an answer. */
      closest: Source[];
    }
  | {
      kind: 'answer';
      /** The sources given to the model, numbered as the prompt numbered them. */
      sources: Source[];
      result: ReturnType<typeof streamText>;
    };

export type { Source };
