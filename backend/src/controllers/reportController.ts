import { Response } from 'express';
import { Project, Employee, Task, User, Report } from '../models';
import { AuthRequest } from '../middleware/auth';
import { Op } from 'sequelize';

export const generateReportData = async (req: AuthRequest, res: Response) => {
  try {
    const { type } = req.query; // 'Progress' | 'Performance' | 'Task' | 'Delay'

    if (!type) {
      return res.status(400).json({ error: 'Report type is required.' });
    }

    let reportData: any = {};
    const today = new Date().toISOString().split('T')[0];

    if (type === 'Progress') {
      const projects = await Project.findAll({
        attributes: ['id', 'name', 'clientName', 'budget', 'startDate', 'endDate', 'status', 'progress'],
        order: [['progress', 'DESC']],
      });
      reportData = {
        title: 'Project Progress Report',
        generatedAt: new Date().toISOString(),
        headers: ['Project ID', 'Project Name', 'Client Name', 'Budget ($)', 'Start Date', 'End Date', 'Status', 'Progress (%)'],
        rows: projects.map(p => ({
          id: p.id,
          name: p.name,
          clientName: p.clientName,
          budget: p.budget,
          startDate: p.startDate,
          endDate: p.endDate,
          status: p.status,
          progress: p.progress,
        })),
      };
    } else if (type === 'Performance') {
      const employees = await Employee.findAll({
        include: [{ model: Task, as: 'tasks' }],
      });

      const processedRows = employees.map(emp => {
        const empTasks = emp.tasks || [];
        const totalTasks = empTasks.length;
        const completedTasks = empTasks.filter((t: any) => t.status === 'Completed').length;
        const pendingTasks = totalTasks - completedTasks;
        const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        return {
          id: emp.id,
          fullName: emp.fullName,
          email: emp.email,
          role: emp.role,
          totalTasks,
          completedTasks,
          pendingTasks,
          completionRate,
        };
      });

      reportData = {
        title: 'Employee Performance Report',
        generatedAt: new Date().toISOString(),
        headers: ['Employee ID', 'Name', 'Email', 'Role', 'Assigned Tasks', 'Completed Tasks', 'Pending Tasks', 'Success Rate (%)'],
        rows: processedRows.sort((a, b) => b.completionRate - a.completionRate),
      };
    } else if (type === 'Task') {
      const tasks = await Task.findAll({
        include: [
          { model: Project, as: 'project', attributes: ['name'] },
          { model: Employee, as: 'assignee', attributes: ['fullName'] },
        ],
        order: [['deadline', 'ASC']],
      });

      reportData = {
        title: 'Task Completion Report',
        generatedAt: new Date().toISOString(),
        headers: ['Task ID', 'Task Name', 'Project', 'Assignee', 'Priority', 'Deadline', 'Status'],
        rows: tasks.map(t => ({
          id: t.id,
          name: t.name,
          project: t.project?.name || 'N/A',
          assignee: t.assignee?.fullName || 'Unassigned',
          priority: t.priority,
          deadline: t.deadline,
          status: t.status,
        })),
      };
    } else if (type === 'Delay') {
      // Delayed projects: past scheduled end date and progress < 100%
      const projects = await Project.findAll({
        where: {
          endDate: { [Op.lt]: today },
          progress: { [Op.lt]: 100 },
        },
        include: [{ model: Task, as: 'tasks', where: { status: { [Op.ne]: 'Completed' } }, required: false }],
      });

      reportData = {
        title: 'Delayed Projects Report',
        generatedAt: new Date().toISOString(),
        headers: ['Project ID', 'Project Name', 'Client Name', 'Deadline', 'Overdue Days', 'Progress (%)', 'Pending Tasks'],
        rows: projects.map(p => {
          const overdueMs = new Date().getTime() - new Date(p.endDate).getTime();
          const overdueDays = Math.max(0, Math.round(overdueMs / (1000 * 60 * 60 * 24)));
          return {
            id: p.id,
            name: p.name,
            clientName: p.clientName,
            endDate: p.endDate,
            overdueDays,
            progress: p.progress,
            pendingTasks: p.tasks?.length || 0,
          };
        }),
      };
    } else {
      return res.status(400).json({ error: 'Invalid report type.' });
    }

    // Save report generation log in database
    await Report.create({
      name: reportData.title,
      type: type as any,
      filters: JSON.stringify(req.query),
      generatedBy: req.user!.id,
    });

    res.json({ report: reportData });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error compiling reports.' });
  }
};
