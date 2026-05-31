import { Response } from 'express';
import { Task, Project, Employee, Notification, User } from '../models';
import { AuthRequest } from '../middleware/auth';

// Helper to generate task id e.g. TSK-1001
const generateTaskId = async (): Promise<string> => {
  const count = await Task.count();
  const index = 1001 + count;
  return `TSK-${index}`;
};

export const createTask = async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, employeeId, projectId, priority, deadline, status } = req.body;

    if (!name || !projectId || !deadline) {
      return res.status(400).json({ error: 'Task name, projectId, and deadline are required.' });
    }

    const id = await generateTaskId();
    const newTask = await Task.create({
      id,
      name,
      description: description || '',
      employeeId: employeeId || null,
      projectId,
      priority: priority || 'Medium',
      deadline,
      status: status || 'Pending',
    });

    // Create Notification if task is assigned to an employee who has an associated user account
    if (employeeId) {
      const employee = await Employee.findByPk(employeeId);
      if (employee && employee.userId) {
        const project = await Project.findByPk(projectId);
        await Notification.create({
          userId: employee.userId,
          title: 'New Task Assigned',
          message: `You have been assigned the task: "${name}" for the project "${project?.name || projectId}". Deadline: ${deadline}.`,
          type: 'Task',
        });
      }
    }

    res.status(201).json({ message: 'Task created successfully.', task: newTask });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error occurred while creating task.' });
  }
};

export const getAllTasks = async (req: AuthRequest, res: Response) => {
  try {
    const { projectId, employeeId, status, priority } = req.query;
    const filter: any = {};

    if (projectId) filter.projectId = projectId;
    if (employeeId) filter.employeeId = employeeId;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const tasks = await Task.findAll({
      where: filter,
      include: [
        { model: Project, as: 'project', attributes: ['id', 'name'] },
        { model: Employee, as: 'assignee', attributes: ['id', 'fullName', 'email'] },
      ],
      order: [['deadline', 'ASC']],
    });

    res.json({ tasks });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error fetching tasks.' });
  }
};

export const getTaskById = async (req: AuthRequest, res: Response) => {
  try {
    const task = await Task.findByPk(req.params.id, {
      include: [
        { model: Project, as: 'project' },
        { model: Employee, as: 'assignee' },
      ],
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    res.json({ task });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error fetching task details.' });
  }
};

export const updateTask = async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, employeeId, projectId, priority, deadline, status } = req.body;
    const task = await Task.findByPk(req.params.id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    const previousEmployeeId = task.employeeId;
    const previousStatus = task.status;

    await task.update({
      name: name || task.name,
      description: description !== undefined ? description : task.description,
      employeeId: employeeId !== undefined ? employeeId : task.employeeId,
      projectId: projectId || task.projectId,
      priority: priority || task.priority,
      deadline: deadline || task.deadline,
      status: status || task.status,
    });

    // Notify employee of new assignment
    if (employeeId && employeeId !== previousEmployeeId) {
      const employee = await Employee.findByPk(employeeId);
      if (employee && employee.userId) {
        const project = await Project.findByPk(task.projectId);
        await Notification.create({
          userId: employee.userId,
          title: 'New Task Assigned',
          message: `You have been assigned the task: "${task.name}" for project "${project?.name || task.projectId}". Deadline: ${task.deadline}.`,
          type: 'Task',
        });
      }
    }

    // Notify if status changes to Completed
    if (status === 'Completed' && previousStatus !== 'Completed') {
      // Find Admin and PM users to alert
      const project = await Project.findByPk(task.projectId);
      const adminsAndPMs = await User.findAll({
        where: { role: ['Admin', 'Project Manager'] },
      });

      for (const u of adminsAndPMs) {
        await Notification.create({
          userId: u.id,
          title: 'Task Completed',
          message: `The task "${task.name}" for project "${project?.name || task.projectId}" was marked COMPLETED by staff.`,
          type: 'Task',
        });
      }
    }

    res.json({ message: 'Task updated successfully.', task });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error updating task.' });
  }
};

export const deleteTask = async (req: AuthRequest, res: Response) => {
  try {
    const task = await Task.findByPk(req.params.id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    await task.destroy();
    res.json({ message: 'Task deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error deleting task.' });
  }
};
