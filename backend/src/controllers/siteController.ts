import { Response } from 'express';
import { Site, Project, Employee } from '../models';
import { AuthRequest } from '../middleware/auth';

export const createSite = async (req: AuthRequest, res: Response) => {
  try {
    const { name, address, gpsLocation, supervisorId, contactNumber, projectId, status } = req.body;

    if (!name || !address || !gpsLocation || !projectId) {
      return res.status(400).json({ error: 'Name, address, gpsLocation, and projectId are required.' });
    }

    const newSite = await Site.create({
      name,
      address,
      gpsLocation,
      supervisorId: supervisorId || null,
      contactNumber: contactNumber || '',
      projectId,
      status: status || 'Active',
    });

    res.status(201).json({ message: 'Site added successfully.', site: newSite });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error occurred while creating site.' });
  }
};

export const getAllSites = async (req: AuthRequest, res: Response) => {
  try {
    const sites = await Site.findAll({
      include: [
        { model: Project, as: 'project', attributes: ['id', 'name', 'progress', 'status'] },
        { model: Employee, as: 'supervisor', attributes: ['id', 'fullName', 'phoneNumber', 'role'] },
      ],
    });
    res.json({ sites });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error fetching sites.' });
  }
};

export const getSiteById = async (req: AuthRequest, res: Response) => {
  try {
    const site = await Site.findByPk(req.params.id, {
      include: [
        { model: Project, as: 'project' },
        { model: Employee, as: 'supervisor' },
      ],
    });

    if (!site) {
      return res.status(404).json({ error: 'Site not found.' });
    }

    res.json({ site });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error fetching site.' });
  }
};

export const updateSite = async (req: AuthRequest, res: Response) => {
  try {
    const { name, address, gpsLocation, supervisorId, contactNumber, projectId, status } = req.body;
    const site = await Site.findByPk(req.params.id);

    if (!site) {
      return res.status(404).json({ error: 'Site not found.' });
    }

    await site.update({
      name: name || site.name,
      address: address || site.address,
      gpsLocation: gpsLocation || site.gpsLocation,
      supervisorId: supervisorId !== undefined ? supervisorId : site.supervisorId,
      contactNumber: contactNumber || site.contactNumber,
      projectId: projectId || site.projectId,
      status: status || site.status,
    });

    res.json({ message: 'Site updated successfully.', site });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error updating site.' });
  }
};

export const deleteSite = async (req: AuthRequest, res: Response) => {
  try {
    const site = await Site.findByPk(req.params.id);

    if (!site) {
      return res.status(404).json({ error: 'Site not found.' });
    }

    await site.destroy();
    res.json({ message: 'Site deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error deleting site.' });
  }
};
