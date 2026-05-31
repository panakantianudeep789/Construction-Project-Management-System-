"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const aiController_1 = require("../controllers/aiController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/project/:id', auth_1.authenticateToken, (0, auth_1.authorizeRoles)(['Admin', 'Project Manager']), aiController_1.getProjectAIAnalytics);
exports.default = router;
