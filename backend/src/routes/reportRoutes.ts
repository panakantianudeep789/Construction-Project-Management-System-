import { Router } from 'express';
import { generateReportData } from '../controllers/reportController';
import { authenticateToken, authorizeRoles } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken, authorizeRoles(['Admin', 'Project Manager']), generateReportData);

export default router;
