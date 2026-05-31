"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const projectController_1 = require("../controllers/projectController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// All roles can view projects
router.get('/', auth_1.authenticateToken, projectController_1.getAllProjects);
router.get('/:id', auth_1.authenticateToken, projectController_1.getProjectById);
// Only Admins can create, update metadata, and delete projects
router.post('/', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(['Admin']), projectController_1.createProject);
router.put('/:id', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(['Admin']), projectController_1.updateProject);
router.delete('/:id', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(['Admin']), projectController_1.deleteProject);
// Admins and Project Managers can update progress percentage
router.put('/:id/progress', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(['Admin', 'Project Manager']), projectController_1.updateProjectProgress);
exports.default = router;
