"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteTask = exports.updateTask = exports.getTaskById = exports.getAllTasks = exports.createTask = void 0;
const models_1 = require("../models");
// Helper to generate task id e.g. TSK-1001
const generateTaskId = async () => {
    const count = await models_1.Task.count();
    const index = 1001 + count;
    return `TSK-${index}`;
};
const createTask = async (req, res) => {
    try {
        const { name, description, employeeId, projectId, priority, deadline, status } = req.body;
        if (!name || !projectId || !deadline) {
            return res.status(400).json({ error: 'Task name, projectId, and deadline are required.' });
        }
        const id = await generateTaskId();
        const newTask = await models_1.Task.create({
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
            const employee = await models_1.Employee.findByPk(employeeId);
            if (employee && employee.userId) {
                const project = await models_1.Project.findByPk(projectId);
                await models_1.Notification.create({
                    userId: employee.userId,
                    title: 'New Task Assigned',
                    message: `You have been assigned the task: "${name}" for the project "${project?.name || projectId}". Deadline: ${deadline}.`,
                    type: 'Task',
                });
            }
        }
        res.status(201).json({ message: 'Task created successfully.', task: newTask });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error occurred while creating task.' });
    }
};
exports.createTask = createTask;
const getAllTasks = async (req, res) => {
    try {
        const { projectId, employeeId, status, priority } = req.query;
        const filter = {};
        if (projectId)
            filter.projectId = projectId;
        if (employeeId)
            filter.employeeId = employeeId;
        if (status)
            filter.status = status;
        if (priority)
            filter.priority = priority;
        const tasks = await models_1.Task.findAll({
            where: filter,
            include: [
                { model: models_1.Project, as: 'project', attributes: ['id', 'name'] },
                { model: models_1.Employee, as: 'assignee', attributes: ['id', 'fullName', 'email'] },
            ],
            order: [['deadline', 'ASC']],
        });
        res.json({ tasks });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error fetching tasks.' });
    }
};
exports.getAllTasks = getAllTasks;
const getTaskById = async (req, res) => {
    try {
        const task = await models_1.Task.findByPk(req.params.id, {
            include: [
                { model: models_1.Project, as: 'project' },
                { model: models_1.Employee, as: 'assignee' },
            ],
        });
        if (!task) {
            return res.status(404).json({ error: 'Task not found.' });
        }
        res.json({ task });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error fetching task details.' });
    }
};
exports.getTaskById = getTaskById;
const updateTask = async (req, res) => {
    try {
        const { name, description, employeeId, projectId, priority, deadline, status } = req.body;
        const task = await models_1.Task.findByPk(req.params.id);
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
            const employee = await models_1.Employee.findByPk(employeeId);
            if (employee && employee.userId) {
                const project = await models_1.Project.findByPk(task.projectId);
                await models_1.Notification.create({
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
            const project = await models_1.Project.findByPk(task.projectId);
            const adminsAndPMs = await models_1.User.findAll({
                where: { role: ['Admin', 'Project Manager'] },
            });
            for (const u of adminsAndPMs) {
                await models_1.Notification.create({
                    userId: u.id,
                    title: 'Task Completed',
                    message: `The task "${task.name}" for project "${project?.name || task.projectId}" was marked COMPLETED by staff.`,
                    type: 'Task',
                });
            }
        }
        res.json({ message: 'Task updated successfully.', task });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error updating task.' });
    }
};
exports.updateTask = updateTask;
const deleteTask = async (req, res) => {
    try {
        const task = await models_1.Task.findByPk(req.params.id);
        if (!task) {
            return res.status(404).json({ error: 'Task not found.' });
        }
        await task.destroy();
        res.json({ message: 'Task deleted successfully.' });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error deleting task.' });
    }
};
exports.deleteTask = deleteTask;
