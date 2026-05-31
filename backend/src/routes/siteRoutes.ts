import { Router } from 'express';
import {
  createSite,
  getAllSites,
  getSiteById,
  updateSite,
  deleteSite,
} from '../controllers/siteController';
import { authenticateToken, authorizeRoles } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken, getAllSites);
router.get('/:id', authenticateToken, getSiteById);

router.post('/', authenticateToken, authorizeRoles(['Admin', 'Project Manager']), createSite);
router.put('/:id', authenticateToken, authorizeRoles(['Admin', 'Project Manager']), updateSite);
router.delete('/:id', authenticateToken, authorizeRoles(['Admin']), deleteSite);

export default router;
