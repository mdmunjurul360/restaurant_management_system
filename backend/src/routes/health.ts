import { Request, Response, Router } from 'express';

const router = Router();

// GET /api/health — server status check
router.get('/', (_req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'restaurant-management-system', time: new Date().toISOString() });
});

export default router;
