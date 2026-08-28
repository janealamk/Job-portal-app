import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { adminAnalytics, employerAnalytics } from '../controllers/analyticsController.js';

const router = Router();

router.get('/employer', protect, authorize('employer'), employerAnalytics);
router.get('/admin', protect, authorize('admin'), adminAnalytics);

export default router;
