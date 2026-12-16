# Docs Assistant

Answers questions about a documentation site, cites the pages it used, and says so when the docs don't cover the question.

> Work in progress. The build brief, milestones, and the tests that define each one are in this repository; the README fills in as the milestones land.

## Run the tests

```bash
pnpm install
pnpm test:m1     # or test:m2, test:m3, test:m4, or pnpm test for all
```

Tests use an in-memory Postgres with pgvector and mock models: no API key, no cost. Every test fails until its milestone is built.

## Run it locally

```bash
docker compose up -d              # Postgres with pgvector on :5432
cp api/.env.example api/.env      # add your provider key once you've chosen one
cp web/.env.example web/.env
pnpm --filter api db:migrate      # after you've written the schema (M1)
pnpm --filter api ingest
pnpm dev                          # API on :3000, web on :5173
```

## Layout

| Path | What's there |
| --- | --- |
| `api/src/ingest/` | M1: load, clean, chunk, embed, index |
| `api/src/search/` | M1–M2: vector, keyword, and hybrid search; query rewriting |
| `api/src/answer/` | M3: prompt, citations, answering or declining |
| `api/src/evals/` | M2–M3: metrics, the eval commands, the judge |
| `api/evals/` | Your retrieval and answer sets |
| `api/test/` | The milestone tests, fixture docs, and mock models |
| `reports/` | Your retrieval and answer reports |
| `DECISIONS.md` | Every decision and why |
