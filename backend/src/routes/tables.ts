import { Router } from 'express';
import { tables } from '../data/store';

const router = Router();

// GET /api/tables — table status board
router.get('/', (_req, res) => res.json(tables));

// PATCH /api/tables/:id — update table status (free/eating/needs-cleaning/...)
router.patch('/:id', (req, res) => {
  const t = tables.find(x => x.id === Number(req.params.id));
  if (!t) return res.status(404).json({ error: 'not found' });
  Object.assign(t, req.body);
  res.json(t);
});

export default router;
