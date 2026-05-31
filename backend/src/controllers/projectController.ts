import { Response } from 'express';
import { Project, ProgressUpdate, Employee, Site, Task } from '../models';
import { AuthRequest } from '../middleware/auth';

// Helper to generate a unique Project ID: PRJ-XXXX
const generateProjectId = async (): Promise<string> => {
  const count = await Project.count();
  const index = 1001 + count;
  return `PRJ-${index}`;
};

export const createProject = async (req: AuthRequest, res: Response) => {
  try {
    const { name, clientName, budget, startDate, endDate, location, description, status } = req.body;

    if (!name || !clientName || !budget || !startDate || !endDate || !location) {
      return res.status(400).json({ error: 'Required fields missing: name, clientName, budget, startDate, endDate, location.' });
    }

    const id = await generateProjectId();
    const newProject = await Project.create({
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
    await ProgressUpdate.create({
      projectId: id,
      foundationPct: 0,
      structuralPct: 0,
      electricalPct: 0,
      plumbingPct: 0,
      finishingPct: 0,
      updatedBy: req.user!.id,
    });

    res.status(201).json({ message: 'Project created successfully.', project: newProject });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error occurred while creating project.' });
  }
};

export const getAllProjects = async (req: AuthRequest, res: Response) => {
  try {
    const projects = await Project.findAll({
      order: [['createdAt', 'DESC']],
      include: [
        { model: Site, as: 'sites', attributes: ['id', 'name', 'status'] },
        { model: Employee, as: 'employees', attributes: ['id', 'fullName', 'role'] },
      ],
    });
    res.json({ projects });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error fetching projects.' });
  }
};

export const getProjectById = async (req: AuthRequest, res: Response) => {
  try {
    const project = await Project.findByPk(req.params.id, {
      include: [
        { model: Site, as: 'sites' },
        { model: Employee, as: 'employees' },
        { model: Task, as: 'tasks', include: [{ model: Employee, as: 'assignee', attributes: ['id', 'fullName'] }] },
        { model: ProgressUpdate, as: 'progressLogs', order: [['createdAt', 'DESC']], limit: 10 },
      ],
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found.' });
    }

    res.json({ project });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error fetching project details.' });
  }
};

export const updateProject = async (req: AuthRequest, res: Response) => {
  try {
    const { name, clientName, budget, startDate, endDate, location, description, status } = req.body;
    const project = await Project.findByPk(req.params.id);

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
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error updating project.' });
  }
};

export const deleteProject = async (req: AuthRequest, res: Response) => {
  try {
    const project = await Project.findByPk(req.params.id);

    if (!project) {
      return res.status(404).json({ error: 'Project not found.' });
    }

    await project.destroy();
    res.json({ message: 'Project deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error deleting project.' });
  }
};

export const updateProjectProgress = async (req: AuthRequest, res: Response) => {
  try {
    const { foundationPct, structuralPct, electricalPct, plumbingPct, finishingPct } = req.body;
    const projectId = req.params.id;

    const project = await Project.findByPk(projectId);
    if (!project) {
      return res.status(404).json({ error: 'Project not found.' });
    }

    const f = parseInt(foundationPct || '0');
    const s = parseInt(structuralPct || '0');
    const e = parseInt(electricalPct || '0');
    const p = parseInt(plumbingPct || '0');
    const fi = parseInt(finishingPct || '0');

    // Formula: Overall = (F * 0.20) + (S * 0.30) + (E * 0.15) + (P * 0.15) + (Fi * 0.20)
    const overallProgress = Math.min(
      100,
      Math.round(f * 0.2 + s * 0.3 + e * 0.15 + p * 0.15 + fi * 0.2)
    );

    // Save history log
    const updateLog = await ProgressUpdate.create({
      projectId,
      foundationPct: f,
      structuralPct: s,
      electricalPct: e,
      plumbingPct: p,
      finishingPct: fi,
      updatedBy: req.user!.id,
    });

    // Update main project progress and dynamic status
    let derivedStatus = project.status;
    if (overallProgress >= 100) {
      derivedStatus = 'Completed';
    } else if (fi > 0) {
      derivedStatus = 'Finishing';
    } else if (p > 0) {
      derivedStatus = 'Plumbing';
    } else if (e > 0) {
      derivedStatus = 'Electrical';
    } else if (s > 0) {
      derivedStatus = 'Structural Work';
    } else if (f > 0) {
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
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error updating progress.' });
  }
};
