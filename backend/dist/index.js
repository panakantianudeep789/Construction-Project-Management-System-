"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const morgan_1 = __importDefault(require("morgan"));
const dotenv_1 = __importDefault(require("dotenv"));
const database_1 = __importDefault(require("./config/database"));
const sampleData_1 = require("./seed/sampleData");
// Route Imports
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const projectRoutes_1 = __importDefault(require("./routes/projectRoutes"));
const siteRoutes_1 = __importDefault(require("./routes/siteRoutes"));
const employeeRoutes_1 = __importDefault(require("./routes/employeeRoutes"));
const taskRoutes_1 = __importDefault(require("./routes/taskRoutes"));
const reportRoutes_1 = __importDefault(require("./routes/reportRoutes"));
const notificationRoutes_1 = __importDefault(require("./routes/notificationRoutes"));
const aiRoutes_1 = __importDefault(require("./routes/aiRoutes"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Middleware Setup
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use((0, morgan_1.default)('dev'));
// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'BuildSync Pro API is fully operational.' });
});
// Mount Routes
app.use('/api/auth', authRoutes_1.default);
app.use('/api/projects', projectRoutes_1.default);
app.use('/api/sites', siteRoutes_1.default);
app.use('/api/employees', employeeRoutes_1.default);
app.use('/api/tasks', taskRoutes_1.default);
app.use('/api/reports', reportRoutes_1.default);
app.use('/api/notifications', notificationRoutes_1.default);
app.use('/api/ai', aiRoutes_1.default);
// Global Error Handler
app.use((err, req, res, next) => {
    console.error('Unhandled Server Error:', err);
    res.status(500).json({ error: err.message || 'An unexpected server error occurred.' });
});
// Database Synchronization & Server Startup
const startServer = async () => {
    try {
        console.log('Connecting to database...');
        await database_1.default.authenticate();
        console.log('Database connection has been established successfully.');
        // Seed mock data if required
        await (0, sampleData_1.seedDatabase)();
        app.listen(PORT, () => {
            console.log(`===============================================`);
            console.log(`BuildSync Pro Server is running on port ${PORT}`);
            console.log(`API base endpoint: http://localhost:${PORT}/api`);
            console.log(`===============================================`);
        });
    }
    catch (error) {
        console.error('Unable to start BuildSync Pro server due to database failure:', error);
        process.exit(1);
    }
};
startServer();
