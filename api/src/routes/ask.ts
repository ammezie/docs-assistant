import { Router } from 'express';
import { HttpError } from '../lib/errors.js';

export const askRouter = Router();

/**
 * M3. POST /ask { question }
 * Responds with an AI SDK UI message stream (createUIMessageStream +
 * pipeUIMessageStreamToResponse) carrying, in order:
 * - a `data-sources` part: { sources: Source[], declined: boolean };
 * - the answer text, or for a declined question your fixed decline message;
 * - (M4) a `data-answer` part: { id } — the id the feedback button sends back.
 *
 * Validate the body with AskRequestSchema (400 invalid_request), stop the model
 * call when the client disconnects, and never pass a provider's raw error text
 * to the client: map errors to a short, safe message.
 *
 * M4: at most ASK_RATE_LIMIT_PER_MINUTE requests per minute per client IP;
 * past that, 429 { error: 'rate_limited' }.
 */
askRouter.post('/', () => {
  throw new HttpError(501, 'not_implemented', 'POST /ask is not implemented yet (M3).');
});
