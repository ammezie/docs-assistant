import { Router } from 'express';
import { HttpError } from '../lib/errors.js';

export const searchRouter = Router();

/**
 * M1. GET /search?q=<query>&k=<n>
 * - 200 { results: SearchHit[] } (see the contract package), best first.
 * - `k` defaults to 5 and can't exceed 20.
 * - 400 { error: 'invalid_request' } when `q` is missing or empty.
 * Start with vector search; switch to your best strategy after M2.
 */
searchRouter.get('/', () => {
  throw new HttpError(501, 'not_implemented', 'GET /search is not implemented yet (M1).');
});
