import { Router } from 'express';
import { orders } from '../data/store';
import { Order } from '../types';

const router = Router();

// GET /api/orders — list all orders (newest first)
router.get('/', (_req, res) => res.json(orders));

// POST /api/orders — place a new order; total is calculated here
router.post('/', (req, res) => {
  const body = req.body as { table: number; customer: string; items: Order['items']; staff?: string; payment?: Order['payment'] };
  const total = body.items.reduce((s, it) => s + it.price * it.qty, 0);
  const order: Order = {
    id: Math.max(...orders.map(o => o.id)) + 1,
    table: body.table, customer: body.customer, items: body.items, total,
    status: 'new', time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    staff: body.staff || 'Karim', payment: body.payment || 'cash',
  };
  orders.unshift(order);
  res.status(201).json(order);
});

// PATCH /api/orders/:id/status — new -> preparing -> ready -> served
router.patch('/:id/status', (req, res) => {
  const o = orders.find(x => x.id === Number(req.params.id));
  if (!o) return res.status(404).json({ error: 'not found' });
  o.status = req.body.status;
  res.json(o);
});

export default router;
