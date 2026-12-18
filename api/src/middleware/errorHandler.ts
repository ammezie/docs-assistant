import type { ApiError } from '@docs-assistant/contract';
import { APICallError, RetryError } from 'ai';
import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { HttpError } from '../lib/errors.js';
import { logger } from '../lib/logger.js';

function send(res: Parameters<ErrorRequestHandler>[2], status: number, body: ApiError) {
  res.status(status).json(body);
}

export const notFound: RequestHandler = (_req, res) =>
  send(res, 404, { error: 'not_found', message: 'No such route.' });

// Every error leaves the API as { error, message } with a stable code.
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (res.headersSent) {
    logger.error({ err: error }, 'error after response started');
    res.end();
    return;
  }
  if (error instanceof ZodError)
    return send(res, 400, { error: 'invalid_request', message: 'The request is not valid.' });
  if (error instanceof HttpError)
    return send(res, error.status, { error: error.code, message: error.message });
  if (
    typeof error === 'object' &&
    error &&
    'type' in error &&
    error.type === 'entity.parse.failed'
  ) {
    return send(res, 400, {
      error: 'invalid_json',
      message: 'The request body is not valid JSON.',
    });
  }
  if (APICallError.isInstance(error) || RetryError.isInstance(error)) {
    logger.warn({ err: error }, 'model provider failed');
    return send(res, 502, {
      error: 'provider_error',
      message: 'The AI provider could not be reached. Try again shortly.',
    });
  }
  logger.error({ err: error }, 'unhandled error');
  send(res, 500, { error: 'internal_error', message: 'Something went wrong.' });
};
