import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { resumeUpload } from '../middleware/upload.js';
import { updateProfile, uploadResume } from '../controllers/userController.js';

const router = Router();

router.patch('/me', protect, updateProfile);
router.post('/me/resume', protect, authorize('seeker'), resumeUpload.single('resume'), uploadResume);

export default router;
