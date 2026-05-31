import { Router } from 'express';
import {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
  updateProjectProgress,
} from '../controllers/projectController';
import { authenticateToken, authorizeRoles } from '../middleware/auth';

const router = Router();

// All roles can view projects
router.get('/', authenticateToken, getAllProjects);
router.get('/:id', authenticateToken, getProjectById);

// Only Admins can create, update metadata, and delete projects
router.post('/', authenticateToken, authorizeRoles(['Admin']), createProject);
router.put('/:id', authenticateToken, authorizeRoles(['Admin']), updateProject);
router.delete('/:id', authenticateToken, authorizeRoles(['Admin']), deleteProject);

// Admins and Project Managers can update progress percentage
router.put('/:id/progress', authenticateToken, authorizeRoles(['Admin', 'Project Manager']), updateProjectProgress);

export default router;
