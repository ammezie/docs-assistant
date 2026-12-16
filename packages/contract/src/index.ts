import { z } from 'zod';

// Shapes shared by the API and the web app. Add to these as you build.

export const SearchHitSchema = z.object({
  chunkId: z.string(),
  url: z.string(),
  title: z.string(),
  headingPath: z.array(z.string()),
  content: z.string(),
  score: z.number(),
});
export type SearchHit = z.infer<typeof SearchHitSchema>;

export const SearchResponseSchema = z.object({ results: z.array(SearchHitSchema) });

// The page-level source the UI shows beside an answer.
export const SourceSchema = z.object({
  number: z.number().int().positive(),
  url: z.string(),
  title: z.string(),
  headingPath: z.array(z.string()),
});
export type Source = z.infer<typeof SourceSchema>;

export const AskRequestSchema = z.object({
  question: z.string().trim().min(1).max(500),
});

export const FeedbackRequestSchema = z.object({
  answerId: z.string().min(1),
  helpful: z.boolean(),
});

export const ApiErrorSchema = z.object({
  error: z.string(),
  message: z.string(),
});
export type ApiError = z.infer<typeof ApiErrorSchema>;
