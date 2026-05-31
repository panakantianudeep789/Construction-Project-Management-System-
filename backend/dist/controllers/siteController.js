"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteSite = exports.updateSite = exports.getSiteById = exports.getAllSites = exports.createSite = void 0;
const models_1 = require("../models");
const createSite = async (req, res) => {
    try {
        const { name, address, gpsLocation, supervisorId, contactNumber, projectId, status } = req.body;
        if (!name || !address || !gpsLocation || !projectId) {
            return res.status(400).json({ error: 'Name, address, gpsLocation, and projectId are required.' });
        }
        const newSite = await models_1.Site.create({
            name,
            address,
            gpsLocation,
            supervisorId: supervisorId || null,
            contactNumber: contactNumber || '',
            projectId,
            status: status || 'Active',
        });
        res.status(201).json({ message: 'Site added successfully.', site: newSite });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error occurred while creating site.' });
    }
};
exports.createSite = createSite;
const getAllSites = async (req, res) => {
    try {
        const sites = await models_1.Site.findAll({
            include: [
                { model: models_1.Project, as: 'project', attributes: ['id', 'name', 'progress', 'status'] },
                { model: models_1.Employee, as: 'supervisor', attributes: ['id', 'fullName', 'phoneNumber', 'role'] },
            ],
        });
        res.json({ sites });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error fetching sites.' });
    }
};
exports.getAllSites = getAllSites;
const getSiteById = async (req, res) => {
    try {
        const site = await models_1.Site.findByPk(req.params.id, {
            include: [
                { model: models_1.Project, as: 'project' },
                { model: models_1.Employee, as: 'supervisor' },
            ],
        });
        if (!site) {
            return res.status(404).json({ error: 'Site not found.' });
        }
        res.json({ site });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error fetching site.' });
    }
};
exports.getSiteById = getSiteById;
const updateSite = async (req, res) => {
    try {
        const { name, address, gpsLocation, supervisorId, contactNumber, projectId, status } = req.body;
        const site = await models_1.Site.findByPk(req.params.id);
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
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error updating site.' });
    }
};
exports.updateSite = updateSite;
const deleteSite = async (req, res) => {
    try {
        const site = await models_1.Site.findByPk(req.params.id);
        if (!site) {
            return res.status(404).json({ error: 'Site not found.' });
        }
        await site.destroy();
        res.json({ message: 'Site deleted successfully.' });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error deleting site.' });
    }
};
exports.deleteSite = deleteSite;
