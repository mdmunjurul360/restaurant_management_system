import { Router } from 'express';
import { resellers } from '../data/store';
import { Reseller } from '../types';

const router = Router();

// GET /api/resellers — reseller list with commission info
router.get('/', (_req, res) => res.json(resellers));

// POST /api/resellers — add a new reseller
router.post('/', (req, res) => {
  const r: Reseller = { id: Math.max(...resellers.map(x => x.id)) + 1, sales: 0, orders: 0, ...req.body };
  resellers.push(r);
  res.status(201).json(r);
});

// DELETE /api/resellers/:id — remove a reseller
router.delete('/:id', (req, res) => {
  const i = resellers.findIndex(x => x.id === Number(req.params.id));
  if (i < 0) return res.status(404).json({ error: 'not found' });
  resellers.splice(i, 1);
  res.json({ deleted: true });
});

export default router;
