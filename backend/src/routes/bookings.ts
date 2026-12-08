import { Router } from 'express';
import { bookings } from '../data/store';
import { Booking } from '../types';

const router = Router();

// GET /api/bookings — advance seat/table bookings
router.get('/', (_req, res) => res.json(bookings));

// POST /api/bookings — create a seat booking
router.post('/', (req, res) => {
  const b: Booking = { id: Math.max(...bookings.map(x => x.id)) + 1, ...req.body };
  bookings.push(b);
  res.status(201).json(b);
});

export default router;
