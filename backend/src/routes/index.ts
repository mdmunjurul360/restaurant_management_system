import { Router } from 'express';
import bookingsRoutes from './bookings';
import healthRoutes from './health';
import inventoryRoutes from './inventory';
import menuRoutes from './menu';
import ordersRoutes from './orders';
import resellersRoutes from './resellers';
import reviewsRoutes from './reviews';
import staffRoutes from './staff';
import statsRoutes from './stats';
import tablesRoutes from './tables';

// All API routes mounted under /api (see app.ts)
const router = Router();

router.use('/health', healthRoutes);
router.use('/menu', menuRoutes);
router.use('/orders', ordersRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/staff', staffRoutes);
router.use('/resellers', resellersRoutes);
router.use('/tables', tablesRoutes);
router.use('/bookings', bookingsRoutes);
router.use('/stats', statsRoutes);
router.use('/reviews', reviewsRoutes);

export default router;
