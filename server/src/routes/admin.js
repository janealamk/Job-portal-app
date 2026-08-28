import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  listAllApplications,
  listAllJobs,
  listUsers,
  toggleUser,
} from '../controllers/adminController.js';
import { closeJob, updateJob } from '../controllers/jobController.js';

const router = Router();

router.use(protect, authorize('admin'));
router.get('/users', listUsers);
router.patch('/users/:id/toggle', toggleUser);
router.get('/jobs', listAllJobs);
router.patch('/jobs/:id', updateJob);
router.post('/jobs/:id/close', closeJob);
router.get('/applications', listAllApplications);

export default router;
