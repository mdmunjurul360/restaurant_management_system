import { Router } from 'express';
import { menu } from '../data/store';
import { MenuItem } from '../types';

const router = Router();

// GET /api/menu — list all menu items
router.get('/', (_req, res) => res.json(menu));

// POST /api/menu — add a new menu item
router.post('/', (req, res) => {
  const item: MenuItem = { id: Math.max(...menu.map(m => m.id)) + 1, rating: 4.5, available: true, ...req.body };
  menu.push(item);
  res.status(201).json(item);
});

// PUT /api/menu/:id — update a menu item
router.put('/:id', (req, res) => {
  const i = menu.findIndex(m => m.id === Number(req.params.id));
  if (i < 0) return res.status(404).json({ error: 'not found' });
  menu[i] = { ...menu[i], ...req.body };
  res.json(menu[i]);
});

// DELETE /api/menu/:id — remove a menu item
router.delete('/:id', (req, res) => {
  const i = menu.findIndex(m => m.id === Number(req.params.id));
  if (i < 0) return res.status(404).json({ error: 'not found' });
  menu.splice(i, 1);
  res.json({ deleted: true });
});

export default router;
