"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateProjectProgress = exports.deleteProject = exports.updateProject = exports.getProjectById = exports.getAllProjects = exports.createProject = void 0;
const models_1 = require("../models");
// Helper to generate a unique Project ID: PRJ-XXXX
const generateProjectId = async () => {
    const count = await models_1.Project.count();
    const index = 1001 + count;
    return `PRJ-${index}`;
};
const createProject = async (req, res) => {
    try {
        const { name, clientName, budget, startDate, endDate, location, description, status } = req.body;
        if (!name || !clientName || !budget || !startDate || !endDate || !location) {
            return res.status(400).json({ error: 'Required fields missing: name, clientName, budget, startDate, endDate, location.' });
        }
        const id = await generateProjectId();
        const newProject = await models_1.Project.create({
            id,
            name,
            clientName,
            budget: parseFloat(budget),
            startDate,
            endDate,
            location,
            description: description || '',
            status: status || 'Planning',
            progress: 0,
        });
        // Create an initial progress entry at 0%
        await models_1.ProgressUpdate.create({
            projectId: id,
            foundationPct: 0,
            structuralPct: 0,
            electricalPct: 0,
            plumbingPct: 0,
            finishingPct: 0,
            updatedBy: req.user.id,
        });
        res.status(201).json({ message: 'Project created successfully.', project: newProject });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error occurred while creating project.' });
    }
};
exports.createProject = createProject;
const getAllProjects = async (req, res) => {
    try {
        const projects = await models_1.Project.findAll({
            order: [['createdAt', 'DESC']],
            include: [
                { model: models_1.Site, as: 'sites', attributes: ['id', 'name', 'status'] },
                { model: models_1.Employee, as: 'employees', attributes: ['id', 'fullName', 'role'] },
            ],
        });
        res.json({ projects });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error fetching projects.' });
    }
};
exports.getAllProjects = getAllProjects;
const getProjectById = async (req, res) => {
    try {
        const project = await models_1.Project.findByPk(req.params.id, {
            include: [
                { model: models_1.Site, as: 'sites' },
                { model: models_1.Employee, as: 'employees' },
                { model: models_1.Task, as: 'tasks', include: [{ model: models_1.Employee, as: 'assignee', attributes: ['id', 'fullName'] }] },
                { model: models_1.ProgressUpdate, as: 'progressLogs', order: [['createdAt', 'DESC']], limit: 10 },
            ],
        });
        if (!project) {
            return res.status(404).json({ error: 'Project not found.' });
        }
        res.json({ project });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error fetching project details.' });
    }
};
exports.getProjectById = getProjectById;
const updateProject = async (req, res) => {
    try {
        const { name, clientName, budget, startDate, endDate, location, description, status } = req.body;
        const project = await models_1.Project.findByPk(req.params.id);
        if (!project) {
            return res.status(404).json({ error: 'Project not found.' });
        }
        await project.update({
            name: name || project.name,
            clientName: clientName || project.clientName,
            budget: budget ? parseFloat(budget) : project.budget,
            startDate: startDate || project.startDate,
            endDate: endDate || project.endDate,
            location: location || project.location,
            description: description || project.description,
            status: status || project.status,
        });
        res.json({ message: 'Project updated successfully.', project });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error updating project.' });
    }
};
exports.updateProject = updateProject;
const deleteProject = async (req, res) => {
    try {
        const project = await models_1.Project.findByPk(req.params.id);
        if (!project) {
            return res.status(404).json({ error: 'Project not found.' });
        }
        await project.destroy();
        res.json({ message: 'Project deleted successfully.' });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error deleting project.' });
    }
};
exports.deleteProject = deleteProject;
const updateProjectProgress = async (req, res) => {
    try {
        const { foundationPct, structuralPct, electricalPct, plumbingPct, finishingPct } = req.body;
        const projectId = req.params.id;
        const project = await models_1.Project.findByPk(projectId);
        if (!project) {
            return res.status(404).json({ error: 'Project not found.' });
        }
        const f = parseInt(foundationPct || '0');
        const s = parseInt(structuralPct || '0');
        const e = parseInt(electricalPct || '0');
        const p = parseInt(plumbingPct || '0');
        const fi = parseInt(finishingPct || '0');
        // Formula: Overall = (F * 0.20) + (S * 0.30) + (E * 0.15) + (P * 0.15) + (Fi * 0.20)
        const overallProgress = Math.min(100, Math.round(f * 0.2 + s * 0.3 + e * 0.15 + p * 0.15 + fi * 0.2));
        // Save history log
        const updateLog = await models_1.ProgressUpdate.create({
            projectId,
            foundationPct: f,
            structuralPct: s,
            electricalPct: e,
            plumbingPct: p,
            finishingPct: fi,
            updatedBy: req.user.id,
        });
        // Update main project progress and dynamic status
        let derivedStatus = project.status;
        if (overallProgress >= 100) {
            derivedStatus = 'Completed';
        }
        else if (fi > 0) {
            derivedStatus = 'Finishing';
        }
        else if (p > 0) {
            derivedStatus = 'Plumbing';
        }
        else if (e > 0) {
            derivedStatus = 'Electrical';
        }
        else if (s > 0) {
            derivedStatus = 'Structural Work';
        }
        else if (f > 0) {
            derivedStatus = 'Foundation';
        }
        await project.update({
            progress: overallProgress,
            status: derivedStatus,
        });
        res.json({
            message: 'Project progress updated successfully.',
            overallProgress,
            derivedStatus,
            updateLog,
        });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error updating progress.' });
    }
};
exports.updateProjectProgress = updateProjectProgress;
