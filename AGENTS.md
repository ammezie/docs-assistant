# Docs Assistant: brief for coding agents

You're helping a senior engineer build Docs Assistant to learn AI engineering hands-on. They direct the work and own every product and AI decision; you implement. Read this whole file before changing anything, and follow the working agreement even when a shortcut looks faster.

## The product

Docs Assistant answers questions about one documentation site. It cites the pages it used, as `[1]`, `[2]`, and declines when the docs don't cover the question. It's built in four milestones, and each one is defined by a test file.

Out of scope: accounts, several doc sites at once, fine-tuning, agents.

## Working agreement

1. **Decisions belong to the human.** Before you start a milestone, read `DECISIONS.md`. If a decision that milestone needs (listed below) isn't recorded there, stop. Lay out two or three options, each with its trade-offs in a few lines, and ask which they want. Don't pick one yourself.
2. **Record what was agreed.** Once the human has decided, add the decision to `DECISIONS.md` in its existing format: what was chosen, what else was considered, and why. Use their reasons, not reasons you'd have given. Record only decisions they made explicitly in the conversation, never an assumption or your own suggestion that they didn't confirm. Show them the entry after writing it. If they later change their mind, update the entry and note what changed and why, rather than deleting the old reasoning.
3. **The tests are the spec.** Never edit, skip, delete or weaken anything in `api/test/`, and never change `api/src/types.ts` or the function signatures in the stubs. If you believe a test is wrong, stop and explain why instead of working around it.
4. **Hands off their files.** Apart from recording agreed decisions in `DECISIONS.md`, never write or edit `api/evals/*.json` (the eval sets), anything in `reports/`, or the README's design note and "what I'd do next" sections. Those are the human's work.
5. **No paid calls.** Don't run anything that calls a real model provider: `pnpm ingest` against the real docs, `pnpm eval:retrieval`, `pnpm eval:answers`, or a live server with a real key. When a live check is due, print the exact commands for the human to run, and stop.
6. **One milestone at a time,** on a branch named `m1-ingest`, `m2-retrieval`, `m3-answers` or `m4-ship`. Commit in small steps. In the pull request that completes a milestone, add it to `MILESTONES` in `.github/workflows/ci.yml` (for example `'m1 m2'`), so CI runs its tests from then on.
7. **Conventional Commits.** Write every commit message as `type(scope): summary`, following [Conventional Commits](https://www.conventionalcommits.org). Types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `ci`, `build`, `perf`. Scopes: `api`, `web`, `contract`, `db`, `evals`, `ci`, or leave it out when a change spans several. Keep the summary in the imperative and under 72 characters, with no trailing full stop, for example `feat(api): scope tool lookups to the ticket sender`. Put the why in the body. Mark a breaking change with `!` after the type or scope, and explain it in a `BREAKING CHANGE:` footer.
8. **Explain as you go.** After each meaningful change, say in two or three sentences what you did and why, and point out anything subtle: an index choice, a transaction boundary, a prompt decision. The human reviews every diff, so make it reviewable.

## Stack and commands

TypeScript, Express 5, AI SDK 7, PostgreSQL with pgvector, Drizzle ORM, React and Vite, pnpm workspaces (`api`, `web`, `packages/contract`).

| Command | Does |
| --- | --- |
| `pnpm install` | Install |
| `pnpm test:m1` … `pnpm test:m4` | One milestone's tests: mock models, in-memory Postgres, free |
| `pnpm test` | Every test |
| `pnpm typecheck` | Strict TypeScript across the workspace |
| `pnpm format` | Format everything with Prettier (CI checks it) |
| `pnpm --filter api db:generate` | Generate a migration from `api/src/db/schema.ts` |
| `docker compose up -d` | Local Postgres with pgvector, for the human's live checks |

Tests mock `api/src/ai/models.ts` and `api/src/db/client.ts`, so implementation code must get its models and database only through those two modules.

## Milestone 1: Getting the docs in

**Goal:** every page is cleaned, chunked, embedded and stored, and `GET /search?q=&k=` returns the closest chunks.

**Implement:** `api/src/db/schema.ts` and the first migration; `getEmbeddingModel` and `EMBEDDING_DIMENSIONS` in `api/src/ai/models.ts`; `loadDocs`, `cleanMarkdown`, `chunkDocument`, `embedChunks` and `indexDocs` in `api/src/ingest/`; `searchByVector` in `api/src/search/vectorSearch.ts`; the `GET /search` route; and the `pnpm ingest` command in `api/src/ingest/cli.ts`.

**Decisions needed in DECISIONS.md:** which docs to index; the provider; the embedding model and its dimensions; the chunking approach (size and overlap).

**Notes:**
- The first migration must start with `CREATE EXTENSION IF NOT EXISTS vector;`. drizzle-kit won't add it.
- The vector column's size must equal `EMBEDDING_DIMENSIONS`.
- Use `estimateTokens` from `api/src/lib/tokens.ts` for every size check. The tests use the same function.
- A page whose content hash hasn't changed is skipped with no embedding call, and a changed page's chunks are replaced in one transaction.

**Done when:** `pnpm test:m1` and `pnpm typecheck` pass. Then print the live-check commands: start Postgres, migrate, ingest the real docs, and search for a few questions.

## Milestone 2: Finding the right chunks

**Goal:** retrieval is measured, and improved where the numbers say so.

**Implement:** `recallAtK` and `reciprocalRank` in `api/src/evals/metrics.ts`; `keywordSearch`, with a generated `tsvector` column and a GIN index in a new migration; `fuseRankings` and `hybridSearch` in `api/src/search/fusion.ts`; `rewriteQuery`; `getChatModel`; and the `pnpm eval:retrieval` command, which prints recall at 1, 5 and 10 and the MRR for each strategy.

**Decisions needed:** whether to use reranking, and with what; and whether the default search uses query rewriting.

**Human's part, not yours:** `api/evals/retrieval-set.json` (40 questions they write), running the eval, and `reports/retrieval.md`. The test that checks the retrieval set will fail until they write it. That's expected, so leave it.

**Done when:** every M2 test passes except the retrieval-set check (until the human writes the set), and typecheck passes.

## Milestone 3: Grounded answers

**Goal:** `POST /ask` streams a cited answer, or declines without calling the model.

**Implement:** `buildAnswerPrompt`, `extractCitations` and `answerQuestion` in `api/src/answer/`; `judgeFaithfulness` with structured output; `getJudgeModel`; the `POST /ask` route; removing deleted pages in `indexDocs`; and the `pnpm eval:answers` command.

**Decisions needed:** `MIN_RELEVANCE` and `ANSWER_CHUNKS`; the decline wording; whether the model may also decline on its own; and the judge model.

**Notes:**
- Document text never goes in the system prompt. Sources sit inside delimiters in the user prompt, so retrieved text can't act as instructions.
- The stream sends a `data-sources` part before any text, and never passes a provider's raw error message to the client.
- Stop the model call when the client disconnects.

**Human's part, not yours:** `api/evals/answer-set.json`, scoring 20 answers by hand for judge agreement, and `reports/answers.md`.

**Done when:** `pnpm test:m3` passes except the answer-set check, and typecheck passes.

## Milestone 4: The interface and shipping

**Goal:** the assistant is live, with a UI people can use.

**Implement:** the UI in `web/`, using `useChat` and `DefaultChatTransport` against `/ask`: a question box, the streamed answer, citation markers linked to their pages, the sources list as soon as it arrives, the declined state, stop, errors, and a helpful / not helpful button. Also: a per-IP rate limit on `/ask` (`ASK_RATE_LIMIT_PER_MINUTE`), a `data-answer` part carrying an answer id, the `POST /feedback` route, and deployment config for the host the human chose.

**Decisions needed:** hosting; and how the answer and feedback records are stored.

**Done when:** `pnpm test:m4` and typecheck pass, and the UI works in every state, including errors and a phone-width screen. The README's demo, reports and design note are the human's.

## Code conventions

- Strict TypeScript, with no `any` unless you explain it in a comment.
- Provider packages are imported only in `api/src/ai/models.ts`.
- Every API error leaves as `{ error, message }`, through `api/src/middleware/errorHandler.ts`.
- Validate input at the HTTP boundary with the contract package's Zod schemas.
- Don't log question or document text at info level.
- Prefer small, plain functions over abstractions. This codebase is meant to be read and explained.

## Readable code

Write code that's clean, spacious and clear. A reader should follow it top to bottom without scrolling back.

Prettier handles layout: run `pnpm format` before every commit. CI runs `pnpm format:check` and fails on unformatted code. The rules below cover what a formatter can't.

- **Give the code room.** Leave a blank line between logical steps inside a function, and between functions. Never pack several arguments, properties or statements onto one line to save space. When a call or object doesn't fit comfortably on one line, put one argument or property per line.
- **Keep lines short:** about 100 characters at most.
- **Use names that say what something is.** For example, `senderOrders`, not `so` or `data`. Booleans read as questions: `isEligible`, `hasEscalated`.
- **One job per function.** Keep functions short enough to read without scrolling. Pull a step out into a named helper when the name explains it better than a comment would.
- **Prefer flat to nested.** Return early instead of nesting `if`s. Avoid nested ternaries and clever one-liners.
- **Comment the why, not the what.** Explain decisions, constraints and non-obvious behaviour in a sentence. Don't narrate what the code plainly does.
- **Be consistent with what's already there:** naming, file layout, error handling and import order.
- **Leave it tidy.** Remove dead code, unused imports and debugging output before committing.
