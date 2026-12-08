import { Router } from 'express';
import { menu, monthly, orders, staff, stock, weeklyRevenue } from '../data/store';

const router = Router();

// GET /api/stats — owner/admin summary: revenue, top sellers, low stock, staff performance
router.get('/', (_req, res) => {
  const revenueToday = orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0);
  const topSelling = [...menu].sort((a, b) => b.rating - a.rating).slice(0, 5).map(m => ({ name: m.name, sold: Math.round(m.rating * 12), revenue: Math.round(m.rating * 12) * m.price }));
  const lowStock = stock.filter(s => s.qty <= s.minQty);
  res.json({
    revenueToday, ordersToday: orders.length, avgOrder: Math.round(revenueToday / Math.max(orders.length, 1)),
    topSelling, lowStock, weeklyRevenue, monthly,
    staffPerformance: staff.map(s => ({ name: s.name, role: s.role, ordersToday: s.ordersToday, rating: s.rating })),
  });
});

export default router;
