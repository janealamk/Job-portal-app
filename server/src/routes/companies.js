import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { getCompany, getMyCompany, updateMyCompany } from '../controllers/companyController.js';

const router = Router();

router.get('/me', protect, authorize('employer'), getMyCompany);
router.patch('/me', protect, authorize('employer'), updateMyCompany);
router.get('/:id', getCompany);

export default router;
