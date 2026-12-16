import cors from 'cors';
import express from 'express';
import { pinoHttp } from 'pino-http';
import { env } from './config/env.js';
import { logger } from './lib/logger.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { askRouter } from './routes/ask.js';
import { feedbackRouter } from './routes/feedback.js';
import { searchRouter } from './routes/search.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  // Behind a proxy in production, req.ip should be the client's address (M4).
  app.set('trust proxy', 1);
  app.use(cors({ origin: env.WEB_ORIGIN }));
  app.use(express.json({ limit: '16kb' }));
  app.use(pinoHttp({ logger, autoLogging: { ignore: (req) => req.url === '/health' } }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  app.use('/search', searchRouter);
  app.use('/ask', askRouter);
  app.use('/feedback', feedbackRouter);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
