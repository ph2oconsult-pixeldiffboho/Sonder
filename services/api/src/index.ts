import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { logger } from './utils/logger';
import { connectDB } from './db/client';
import { errorHandler } from './middleware/errorHandler';
import { authRouter } from './routes/auth';
import { profilesRouter } from './routes/profiles';
import { lessonsRouter } from './routes/lessons';
import { progressRouter } from './routes/progress';
import { bookRouter } from './routes/book';
import { valuesRouter } from './routes/values';
import { sageRouter } from './routes/sage';
import { stripeRouter } from './routes/stripe';
import { notificationsRouter } from './routes/notifications';
import { packsRouter } from './routes/packs';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:8081'],
  credentials: true,
}));

// Stripe webhook needs raw body — BEFORE json parser
app.use('/api/stripe/webhook', express.raw({ type: 'application/json' }));
app.use(express.json({ limit: '10mb' }));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
app.use('/api/', limiter);

const sageLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 30,
  message: { error: 'Sage session limit reached. Please try again later.' },
});
app.use('/api/sage', sageLimiter);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRouter);
app.use('/api/profiles', profilesRouter);
app.use('/api/lessons', lessonsRouter);
app.use('/api/progress', progressRouter);
app.use('/api/book', bookRouter);
app.use('/api/values', valuesRouter);
app.use('/api/sage', sageRouter);
app.use('/api/stripe', stripeRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/packs', packsRouter);

app.use(errorHandler);

async function start() {
  await connectDB();
  app.listen(PORT, () => {
    logger.info(`Sonder API running on port ${PORT} [${process.env.NODE_ENV}]`);
  });
}

start();
export default app;
