"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteEmployee = exports.updateEmployee = exports.getEmployeeById = exports.getAllEmployees = exports.createEmployee = void 0;
const models_1 = require("../models");
// Helper to generate employee id e.g. EMP-1001
const generateEmployeeId = async () => {
    const count = await models_1.Employee.count();
    const index = 1001 + count;
    return `EMP-${index}`;
};
const createEmployee = async (req, res) => {
    try {
        const { fullName, email, phoneNumber, role, projectId, joiningDate } = req.body;
        if (!fullName || !email || !phoneNumber || !role) {
            return res.status(400).json({ error: 'fullName, email, phoneNumber, and role are required.' });
        }
        const id = await generateEmployeeId();
        const newEmployee = await models_1.Employee.create({
            id,
            fullName,
            email,
            phoneNumber,
            role,
            projectId: projectId || null,
            joiningDate: joiningDate || new Date().toISOString().split('T')[0],
        });
        res.status(201).json({ message: 'Employee added successfully.', employee: newEmployee });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error occurred while creating employee.' });
    }
};
exports.createEmployee = createEmployee;
const getAllEmployees = async (req, res) => {
    try {
        const employees = await models_1.Employee.findAll({
            include: [
                { model: models_1.Project, as: 'project', attributes: ['id', 'name'] },
            ],
            order: [['createdAt', 'DESC']],
        });
        res.json({ employees });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error fetching employees.' });
    }
};
exports.getAllEmployees = getAllEmployees;
const getEmployeeById = async (req, res) => {
    try {
        const employee = await models_1.Employee.findByPk(req.params.id, {
            include: [
                { model: models_1.Project, as: 'project' },
                { model: models_1.Task, as: 'tasks', include: [{ model: models_1.Project, as: 'project', attributes: ['name'] }] },
            ],
        });
        if (!employee) {
            return res.status(404).json({ error: 'Employee not found.' });
        }
        res.json({ employee });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error fetching employee details.' });
    }
};
exports.getEmployeeById = getEmployeeById;
const updateEmployee = async (req, res) => {
    try {
        const { fullName, email, phoneNumber, role, projectId, joiningDate } = req.body;
        const employee = await models_1.Employee.findByPk(req.params.id);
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
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error updating employee.' });
    }
};
exports.updateEmployee = updateEmployee;
const deleteEmployee = async (req, res) => {
    try {
        const employee = await models_1.Employee.findByPk(req.params.id);
        if (!employee) {
            return res.status(404).json({ error: 'Employee not found.' });
        }
        await employee.destroy();
        res.json({ message: 'Employee deleted successfully.' });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error deleting employee.' });
    }
};
exports.deleteEmployee = deleteEmployee;
