import cors from 'cors';
import express from 'express';
import apiRoutes from './routes';

const app = express();

// CORS: local dev (Vite on :5173), any Vercel deployment, plus extra
// origins from the FRONTEND_ORIGINS env var (comma-separated).
const extraOrigins = (process.env.FRONTEND_ORIGINS || '')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true); // curl / same-origin / mobile apps
    const allowed =
      origin === 'http://localhost:5173' ||
      origin === 'http://127.0.0.1:5173' ||
      /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin) ||
      extraOrigins.includes(origin);
    callback(allowed ? null : new Error(`CORS blocked for origin: ${origin}`), allowed);
  },
}));
app.use(express.json());

app.use('/api', apiRoutes);

export default app;
