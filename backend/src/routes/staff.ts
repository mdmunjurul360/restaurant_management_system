import { Router } from 'express';
import { staff } from '../data/store';
import { StaffMember } from '../types';

const router = Router();

// GET /api/staff — employee list
router.get('/', (_req, res) => res.json(staff));

// POST /api/staff — add a new employee
router.post('/', (req, res) => {
  const m: StaffMember = { id: Math.max(...staff.map(s => s.id)) + 1, ordersToday: 0, rating: 5, ...req.body };
  staff.push(m);
  res.status(201).json(m);
});

export default router;
