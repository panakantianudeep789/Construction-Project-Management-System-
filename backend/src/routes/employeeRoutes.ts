import { Router } from 'express';
import {
  createEmployee,
  getAllEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
} from '../controllers/employeeController';
import { authenticateToken, authorizeRoles } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken, getAllEmployees);
router.get('/:id', authenticateToken, getEmployeeById);

router.post('/', authenticateToken, authorizeRoles(['Admin']), createEmployee);
router.put('/:id', authenticateToken, authorizeRoles(['Admin']), updateEmployee);
router.delete('/:id', authenticateToken, authorizeRoles(['Admin']), deleteEmployee);

export default router;
