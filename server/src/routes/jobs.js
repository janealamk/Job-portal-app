import { Router } from 'express';
import { optionalAuth, protect, authorize } from '../middleware/auth.js';
import {
  closeJob,
  createJob,
  getJob,
  listJobs,
  myJobs,
  recommendedJobs,
  updateJob,
} from '../controllers/jobController.js';

const router = Router();

router.get('/', optionalAuth, listJobs);
router.get('/recommended', protect, authorize('seeker'), recommendedJobs);
router.get('/mine', protect, authorize('employer'), myJobs);
router.get('/:id', optionalAuth, getJob);
router.post('/', protect, authorize('employer'), createJob);
router.patch('/:id', protect, authorize('employer', 'admin'), updateJob);
router.post('/:id/close', protect, authorize('employer', 'admin'), closeJob);

export default router;
