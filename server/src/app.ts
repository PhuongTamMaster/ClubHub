import express from 'express';
import { errorHandler, HttpError } from './lib/http-error.js';
import { authRouter } from './routes/auth.js';
import { eventsRouter } from './routes/events.js';

// Creates the Express app without listening, so tests can import it.
export const app = express();

app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRouter);
app.use('/api/events', eventsRouter);

app.use('/api', (_req, _res, next) => {
  next(new HttpError(404, 'Không tìm thấy'));
});

app.use(errorHandler);
