import { Router } from 'express';
import { getProjectAIAnalytics } from '../controllers/aiController';
import { authenticateToken, authorizeRoles } from '../middleware/auth';

const router = Router();

router.get('/project/:id', authenticateToken, authorizeRoles(['Admin', 'Project Manager']), getProjectAIAnalytics);

export default router;
