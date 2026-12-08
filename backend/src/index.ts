import app from './app';

// Entry point only — the Express app itself lives in app.ts,
// routes in routes/, demo data in data/store.ts, types in types/.
const PORT = process.env.PORT ? Number(process.env.PORT) : 5000;

app.listen(PORT, () => console.log(`RMS backend running on http://localhost:${PORT}`));
