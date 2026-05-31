import { Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Employee } from '../models';
import { AuthRequest } from '../middleware/auth';

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_construction_key_2026';

export const register = async (req: AuthRequest, res: Response) => {
  try {
    const { username, email, password, role, fullName, phoneNumber } = req.body;

    // Validate inputs
    if (!username || !email || !password || !role) {
      return res.status(400).json({ error: 'Username, email, password, and role are required.' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ where: { username } });
    const existingEmail = await User.findOne({ where: { email } });

    if (existingUser || existingEmail) {
      return res.status(400).json({ error: 'Username or email already registered.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Create User
    const user = await User.create({
      username,
      email,
      passwordHash,
      role,
    });

    // Automatically create a matching Employee card if registration includes employee details
    if (fullName) {
      const randomIdSuffix = Math.floor(1000 + Math.random() * 9000);
      const employeeId = `EMP-${randomIdSuffix}`;

      await Employee.create({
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
    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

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
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error occurred during registration.' });
  }
};

export const login = async (req: AuthRequest, res: Response) => {
  try {
    const { usernameOrEmail, password } = req.body;

    if (!usernameOrEmail || !password) {
      return res.status(400).json({ error: 'Username/Email and password are required.' });
    }

    // Find User by username or email
    const user = await User.findOne({
      where: usernameOrEmail.includes('@')
        ? { email: usernameOrEmail }
        : { username: usernameOrEmail },
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid username/email or password.' });
    }

    // Check Password
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid username/email or password.' });
    }

    // Sign JWT
    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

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
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error occurred during login.' });
  }
};

export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized.' });
    }

    const user = await User.findByPk(req.user.id, {
      attributes: ['id', 'username', 'email', 'role'],
      include: [{ model: Employee, as: 'employeeProfile' }],
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json({ user });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error checking user profile.' });
  }
};
