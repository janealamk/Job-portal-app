import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  myInterviews,
  proposeInterview,
  respondToInterview,
} from '../controllers/interviewController.js';

const router = Router();

router.get('/mine', protect, authorize('seeker', 'employer'), myInterviews);
router.post('/', protect, authorize('employer'), proposeInterview);
router.patch('/:id', protect, authorize('seeker', 'employer'), respondToInterview);

export default router;
