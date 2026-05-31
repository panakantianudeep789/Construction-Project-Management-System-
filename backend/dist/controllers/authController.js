"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMe = exports.login = exports.register = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const models_1 = require("../models");
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_construction_key_2026';
const register = async (req, res) => {
    try {
        const { username, email, password, role, fullName, phoneNumber } = req.body;
        // Validate inputs
        if (!username || !email || !password || !role) {
            return res.status(400).json({ error: 'Username, email, password, and role are required.' });
        }
        // Check if user already exists
        const existingUser = await models_1.User.findOne({ where: { username } });
        const existingEmail = await models_1.User.findOne({ where: { email } });
        if (existingUser || existingEmail) {
            return res.status(400).json({ error: 'Username or email already registered.' });
        }
        // Hash password
        const salt = await bcryptjs_1.default.genSalt(10);
        const passwordHash = await bcryptjs_1.default.hash(password, salt);
        // Create User
        const user = await models_1.User.create({
            username,
            email,
            passwordHash,
            role,
        });
        // Automatically create a matching Employee card if registration includes employee details
        if (fullName) {
            const randomIdSuffix = Math.floor(1000 + Math.random() * 9000);
            const employeeId = `EMP-${randomIdSuffix}`;
            await models_1.Employee.create({
                id: employeeId,
                userId: user.id,
                fullName,
                email,
                phoneNumber: phoneNumber || 'N/A',
                role: role === 'Admin' ? 'Engineer' : role === 'Project Manager' ? 'Site Supervisor' : 'Worker',
                joiningDate: new Date().toISOString().split('T')[0],
            });
        }
        // Sign JWT
        const token = jsonwebtoken_1.default.sign({ id: user.id, username: user.username, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
        res.status(201).json({
            message: 'User registered successfully.',
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role,
            },
        });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error occurred during registration.' });
    }
};
exports.register = register;
const login = async (req, res) => {
    try {
        const { usernameOrEmail, password } = req.body;
        if (!usernameOrEmail || !password) {
            return res.status(400).json({ error: 'Username/Email and password are required.' });
        }
        // Find User by username or email
        const user = await models_1.User.findOne({
            where: usernameOrEmail.includes('@')
                ? { email: usernameOrEmail }
                : { username: usernameOrEmail },
        });
        if (!user) {
            return res.status(400).json({ error: 'Invalid username/email or password.' });
        }
        // Check Password
        const isMatch = await bcryptjs_1.default.compare(password, user.passwordHash);
        if (!isMatch) {
            return res.status(400).json({ error: 'Invalid username/email or password.' });
        }
        // Sign JWT
        const token = jsonwebtoken_1.default.sign({ id: user.id, username: user.username, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
        res.json({
            message: 'Login successful.',
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role,
            },
        });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error occurred during login.' });
    }
};
exports.login = login;
const getMe = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized.' });
        }
        const user = await models_1.User.findByPk(req.user.id, {
            attributes: ['id', 'username', 'email', 'role'],
            include: [{ model: models_1.Employee, as: 'employeeProfile' }],
        });
        if (!user) {
            return res.status(404).json({ error: 'User not found.' });
        }
        res.json({ user });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error checking user profile.' });
    }
};
exports.getMe = getMe;
