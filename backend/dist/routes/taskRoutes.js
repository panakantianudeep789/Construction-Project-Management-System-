"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const taskController_1 = require("../controllers/taskController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/', auth_1.authenticateToken, taskController_1.getAllTasks);
router.get('/:id', auth_1.authenticateToken, taskController_1.getTaskById);
// Admin and PM can create tasks
router.post('/', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(['Admin', 'Project Manager']), taskController_1.createTask);
// Admin and PM can delete tasks
router.delete('/:id', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(['Admin', 'Project Manager']), taskController_1.deleteTask);
// Any authenticated role (including Employees) can update a task (e.g. status)
router.put('/:id', auth_1.authenticateToken, taskController_1.updateTask);
exports.default = router;
