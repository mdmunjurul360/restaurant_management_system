import { Router } from 'express';
import { stock } from '../data/store';

const router = Router();

// GET /api/inventory — kitchen stock list
router.get('/', (_req, res) => res.json(stock));

// PATCH /api/inventory/:id — update a stock item (e.g. quantity)
router.patch('/:id', (req, res) => {
  const s = stock.find(x => x.id === Number(req.params.id));
  if (!s) return res.status(404).json({ error: 'not found' });
  Object.assign(s, req.body);
  res.json(s);
});

export default router;
