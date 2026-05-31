import { Router } from 'express';
import {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
} from '../controllers/taskController';
import { authenticateToken, authorizeRoles } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken, getAllTasks);
router.get('/:id', authenticateToken, getTaskById);

// Admin and PM can create tasks
router.post('/', authenticateToken, authorizeRoles(['Admin', 'Project Manager']), createTask);

// Admin and PM can delete tasks
router.delete('/:id', authenticateToken, authorizeRoles(['Admin', 'Project Manager']), deleteTask);

// Any authenticated role (including Employees) can update a task (e.g. status)
router.put('/:id', authenticateToken, updateTask);

export default router;
