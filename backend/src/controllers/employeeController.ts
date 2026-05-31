import { Response } from 'express';
import { Employee, Project, Task } from '../models';
import { AuthRequest } from '../middleware/auth';

// Helper to generate employee id e.g. EMP-1001
const generateEmployeeId = async (): Promise<string> => {
  const count = await Employee.count();
  const index = 1001 + count;
  return `EMP-${index}`;
};

export const createEmployee = async (req: AuthRequest, res: Response) => {
  try {
    const { fullName, email, phoneNumber, role, projectId, joiningDate } = req.body;

    if (!fullName || !email || !phoneNumber || !role) {
      return res.status(400).json({ error: 'fullName, email, phoneNumber, and role are required.' });
    }

    const id = await generateEmployeeId();
    const newEmployee = await Employee.create({
      id,
      fullName,
      email,
      phoneNumber,
      role,
      projectId: projectId || null,
      joiningDate: joiningDate || new Date().toISOString().split('T')[0],
    });

    res.status(201).json({ message: 'Employee added successfully.', employee: newEmployee });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error occurred while creating employee.' });
  }
};

export const getAllEmployees = async (req: AuthRequest, res: Response) => {
  try {
    const employees = await Employee.findAll({
      include: [
        { model: Project, as: 'project', attributes: ['id', 'name'] },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json({ employees });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error fetching employees.' });
  }
};

export const getEmployeeById = async (req: AuthRequest, res: Response) => {
  try {
    const employee = await Employee.findByPk(req.params.id, {
      include: [
        { model: Project, as: 'project' },
        { model: Task, as: 'tasks', include: [{ model: Project, as: 'project', attributes: ['name'] }] },
      ],
    });

    if (!employee) {
      return res.status(404).json({ error: 'Employee not found.' });
    }

    res.json({ employee });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error fetching employee details.' });
  }
};

export const updateEmployee = async (req: AuthRequest, res: Response) => {
  try {
    const { fullName, email, phoneNumber, role, projectId, joiningDate } = req.body;
    const employee = await Employee.findByPk(req.params.id);

    if (!employee) {
      return res.status(404).json({ error: 'Employee not found.' });
    }

    await employee.update({
      fullName: fullName || employee.fullName,
      email: email || employee.email,
      phoneNumber: phoneNumber || employee.phoneNumber,
      role: role || employee.role,
      projectId: projectId !== undefined ? projectId : employee.projectId,
      joiningDate: joiningDate || employee.joiningDate,
    });

    res.json({ message: 'Employee updated successfully.', employee });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error updating employee.' });
  }
};

export const deleteEmployee = async (req: AuthRequest, res: Response) => {
  try {
    const employee = await Employee.findByPk(req.params.id);

    if (!employee) {
      return res.status(404).json({ error: 'Employee not found.' });
    }

    await employee.destroy();
    res.json({ message: 'Employee deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error deleting employee.' });
  }
};
