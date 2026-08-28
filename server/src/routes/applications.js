import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  applyToJob,
  jobApplications,
  myApplications,
  updateApplicationStatus,
} from '../controllers/applicationController.js';

const router = Router();

router.post('/', protect, authorize('seeker'), applyToJob);
router.get('/mine', protect, authorize('seeker'), myApplications);
router.get('/job/:jobId', protect, authorize('employer', 'admin'), jobApplications);
router.patch('/:id/status', protect, authorize('employer', 'admin'), updateApplicationStatus);

export default router;
