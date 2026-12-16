import { Router } from 'express';
import { HttpError } from '../lib/errors.js';

export const feedbackRouter = Router();

/**
 * M4. POST /feedback { answerId, helpful }
 * - 204 when stored against the answer (one vote per answer; a second vote replaces the first).
 * - 404 { error: 'not_found' } for an unknown answerId.
 * - 400 { error: 'invalid_request' } for a bad body.
 */
feedbackRouter.post('/', () => {
  throw new HttpError(501, 'not_implemented', 'POST /feedback is not implemented yet (M4).');
});
