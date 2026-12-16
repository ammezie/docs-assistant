// Your database schema (M1). Design the tables your pipeline needs.
//
// Things to decide:
// - what you store per page (URL, title, a content hash so unchanged pages can be skipped)
// - what you store per chunk (text, heading path, position, the embedding)
// - the vector column's size: it must equal EMBEDDING_DIMENSIONS in src/ai/models.ts
// - the index for vector search (HNSW or IVFFlat), and its distance (cosine)
// - in M2, a generated tsvector column and a GIN index for keyword search
//
// The first migration must enable the extension: CREATE EXTENSION IF NOT EXISTS vector;
// drizzle-kit won't write that for you. Generate with `pnpm db:generate`, then add it
// at the top of the generated SQL file.
//
// Drizzle supports pgvector: import { vector, index } from 'drizzle-orm/pg-core'.

export {};
