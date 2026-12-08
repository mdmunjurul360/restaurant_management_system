import { Router } from 'express';
import { reviews } from '../data/store';
import { Review } from '../types';

const router = Router();

// GET /api/reviews — newest customer reviews first
router.get('/', (_req, res) => {
  res.json([...reviews].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)));
});

// POST /api/reviews — add a validated customer review
router.post('/', (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim() : '';
  const rating = Number(req.body?.rating);
  if (!name || !comment || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'name, comment and an integer rating from 1 to 5 are required' });
  }
  const review: Review = {
    id: reviews.length ? Math.max(...reviews.map(r => r.id)) + 1 : 1,
    name: name.slice(0, 80),
    rating,
    comment: comment.slice(0, 600),
    createdAt: new Date().toISOString(),
  };
  reviews.unshift(review);
  return res.status(201).json(review);
});

export default router;
