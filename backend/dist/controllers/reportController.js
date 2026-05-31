"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateReportData = void 0;
const models_1 = require("../models");
const sequelize_1 = require("sequelize");
const generateReportData = async (req, res) => {
    try {
        const { type } = req.query; // 'Progress' | 'Performance' | 'Task' | 'Delay'
        if (!type) {
            return res.status(400).json({ error: 'Report type is required.' });
        }
        let reportData = {};
        const today = new Date().toISOString().split('T')[0];
        if (type === 'Progress') {
            const projects = await models_1.Project.findAll({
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
        }
        else if (type === 'Performance') {
            const employees = await models_1.Employee.findAll({
                include: [{ model: models_1.Task, as: 'tasks' }],
            });
            const processedRows = employees.map(emp => {
                const empTasks = emp.tasks || [];
                const totalTasks = empTasks.length;
                const completedTasks = empTasks.filter((t) => t.status === 'Completed').length;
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
        }
        else if (type === 'Task') {
            const tasks = await models_1.Task.findAll({
                include: [
                    { model: models_1.Project, as: 'project', attributes: ['name'] },
                    { model: models_1.Employee, as: 'assignee', attributes: ['fullName'] },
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
        }
        else if (type === 'Delay') {
            // Delayed projects: past scheduled end date and progress < 100%
            const projects = await models_1.Project.findAll({
                where: {
                    endDate: { [sequelize_1.Op.lt]: today },
                    progress: { [sequelize_1.Op.lt]: 100 },
                },
                include: [{ model: models_1.Task, as: 'tasks', where: { status: { [sequelize_1.Op.ne]: 'Completed' } }, required: false }],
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
        }
        else {
            return res.status(400).json({ error: 'Invalid report type.' });
        }
        // Save report generation log in database
        await models_1.Report.create({
            name: reportData.title,
            type: type,
            filters: JSON.stringify(req.query),
            generatedBy: req.user.id,
        });
        res.json({ report: reportData });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error compiling reports.' });
    }
};
exports.generateReportData = generateReportData;
