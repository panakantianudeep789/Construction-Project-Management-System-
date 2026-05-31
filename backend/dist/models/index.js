"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Report = exports.Notification = exports.ProgressUpdate = exports.Task = exports.Site = exports.Employee = exports.Project = exports.User = void 0;
const sequelize_1 = require("sequelize");
const database_1 = __importDefault(require("../config/database"));
// ----------------------------------------------------
// 1. User Model
// ----------------------------------------------------
class User extends sequelize_1.Model {
    id;
    username;
    email;
    passwordHash;
    role;
}
exports.User = User;
User.init({
    id: {
        type: sequelize_1.DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    username: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
        unique: true,
    },
    email: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true,
        },
    },
    passwordHash: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
    },
    role: {
        type: sequelize_1.DataTypes.ENUM('Admin', 'Project Manager', 'Employee'),
        allowNull: false,
        defaultValue: 'Employee',
    },
}, {
    sequelize: database_1.default,
    tableName: 'users',
    timestamps: true,
    underscored: true,
});
// ----------------------------------------------------
// 2. Project Model
// ----------------------------------------------------
class Project extends sequelize_1.Model {
    id; // Auto-generated e.g. PRJ-1001
    name;
    clientName;
    budget;
    startDate;
    endDate;
    location;
    description;
    status;
    progress; // calculated 0-100
    // Association properties for TypeScript
    tasks;
    employees;
    sites;
    progressLogs;
    createdAt;
    updatedAt;
}
exports.Project = Project;
Project.init({
    id: {
        type: sequelize_1.DataTypes.STRING,
        primaryKey: true,
    },
    name: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
    },
    clientName: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
    },
    budget: {
        type: sequelize_1.DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0.0,
    },
    startDate: {
        type: sequelize_1.DataTypes.DATEONLY,
        allowNull: false,
    },
    endDate: {
        type: sequelize_1.DataTypes.DATEONLY,
        allowNull: false,
    },
    location: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
    },
    description: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    status: {
        type: sequelize_1.DataTypes.ENUM('Planning', 'Foundation', 'Structural Work', 'Electrical', 'Plumbing', 'Finishing', 'Completed'),
        allowNull: false,
        defaultValue: 'Planning',
    },
    progress: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
}, {
    sequelize: database_1.default,
    tableName: 'projects',
    timestamps: true,
    underscored: true,
});
// ----------------------------------------------------
// 3. Employee Model
// ----------------------------------------------------
class Employee extends sequelize_1.Model {
    id; // Auto-generated e.g. EMP-1001
    userId; // Nullable link to User account
    fullName;
    email;
    phoneNumber;
    role;
    projectId; // Nullable link to assigned project
    joiningDate;
    // Association properties for TypeScript
    tasks;
}
exports.Employee = Employee;
Employee.init({
    id: {
        type: sequelize_1.DataTypes.STRING,
        primaryKey: true,
    },
    userId: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'users',
            key: 'id',
        },
    },
    fullName: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
    },
    email: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
        validate: {
            isEmail: true,
        },
    },
    phoneNumber: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
    },
    role: {
        type: sequelize_1.DataTypes.ENUM('Engineer', 'Site Supervisor', 'Contractor', 'Worker'),
        allowNull: false,
    },
    projectId: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: true,
        references: {
            model: 'projects',
            key: 'id',
        },
    },
    joiningDate: {
        type: sequelize_1.DataTypes.DATEONLY,
        allowNull: false,
    },
}, {
    sequelize: database_1.default,
    tableName: 'employees',
    timestamps: true,
    underscored: true,
});
// ----------------------------------------------------
// 4. Site Model
// ----------------------------------------------------
class Site extends sequelize_1.Model {
    id;
    name;
    address;
    gpsLocation; // "latitude, longitude"
    supervisorId; // FK to Employee
    contactNumber;
    projectId; // FK to Project
    status;
    // Association properties for TypeScript
    project;
    supervisor;
}
exports.Site = Site;
Site.init({
    id: {
        type: sequelize_1.DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    name: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
    },
    address: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
    },
    gpsLocation: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
    },
    supervisorId: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: true,
        references: {
            model: 'employees',
            key: 'id',
        },
    },
    contactNumber: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
    },
    projectId: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
        references: {
            model: 'projects',
            key: 'id',
        },
    },
    status: {
        type: sequelize_1.DataTypes.ENUM('Active', 'Maintenance', 'Suspended'),
        allowNull: false,
        defaultValue: 'Active',
    },
}, {
    sequelize: database_1.default,
    tableName: 'sites',
    timestamps: true,
    underscored: true,
});
// ----------------------------------------------------
// 5. Task Model
// ----------------------------------------------------
class Task extends sequelize_1.Model {
    id; // Auto-generated e.g. TSK-1001
    name;
    description;
    employeeId; // FK to Employee (nullable)
    projectId; // FK to Project
    priority;
    deadline;
    status;
    // Association properties for TypeScript
    project;
    assignee;
}
exports.Task = Task;
Task.init({
    id: {
        type: sequelize_1.DataTypes.STRING,
        primaryKey: true,
    },
    name: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
    },
    description: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    employeeId: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: true,
        references: {
            model: 'employees',
            key: 'id',
        },
    },
    projectId: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
        references: {
            model: 'projects',
            key: 'id',
        },
    },
    priority: {
        type: sequelize_1.DataTypes.ENUM('Low', 'Medium', 'High', 'Critical'),
        allowNull: false,
        defaultValue: 'Medium',
    },
    deadline: {
        type: sequelize_1.DataTypes.DATEONLY,
        allowNull: false,
    },
    status: {
        type: sequelize_1.DataTypes.ENUM('Pending', 'In Progress', 'Completed'),
        allowNull: false,
        defaultValue: 'Pending',
    },
}, {
    sequelize: database_1.default,
    tableName: 'tasks',
    timestamps: true,
    underscored: true,
});
// ----------------------------------------------------
// 6. ProgressUpdate Model
// ----------------------------------------------------
class ProgressUpdate extends sequelize_1.Model {
    id;
    projectId;
    foundationPct;
    structuralPct;
    electricalPct;
    plumbingPct;
    finishingPct;
    updatedBy;
    updatedAt;
}
exports.ProgressUpdate = ProgressUpdate;
ProgressUpdate.init({
    id: {
        type: sequelize_1.DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    projectId: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
        references: {
            model: 'projects',
            key: 'id',
        },
    },
    foundationPct: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    structuralPct: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    electricalPct: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    plumbingPct: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    finishingPct: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    updatedBy: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id',
        },
    },
}, {
    sequelize: database_1.default,
    tableName: 'progress_updates',
    timestamps: true,
    underscored: true,
});
// ----------------------------------------------------
// 7. Notification Model
// ----------------------------------------------------
class Notification extends sequelize_1.Model {
    id;
    userId;
    title;
    message;
    type;
    isRead;
}
exports.Notification = Notification;
Notification.init({
    id: {
        type: sequelize_1.DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    userId: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id',
        },
    },
    title: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
    },
    message: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: false,
    },
    type: {
        type: sequelize_1.DataTypes.ENUM('Deadline', 'Task', 'Project', 'System'),
        allowNull: false,
        defaultValue: 'System',
    },
    isRead: {
        type: sequelize_1.DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
    },
}, {
    sequelize: database_1.default,
    tableName: 'notifications',
    timestamps: true,
    underscored: true,
});
// ----------------------------------------------------
// 8. Report Model
// ----------------------------------------------------
class Report extends sequelize_1.Model {
    id;
    name;
    type;
    filters; // stringified JSON filters
    generatedBy;
}
exports.Report = Report;
Report.init({
    id: {
        type: sequelize_1.DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    name: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
    },
    type: {
        type: sequelize_1.DataTypes.ENUM('Progress', 'Performance', 'Task', 'Delay'),
        allowNull: false,
    },
    filters: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    generatedBy: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id',
        },
    },
}, {
    sequelize: database_1.default,
    tableName: 'reports',
    timestamps: true,
    underscored: true,
});
// ====================================================
// Database Associations / Relationships
// ====================================================
// User Associations
User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications', onDelete: 'CASCADE' });
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasOne(Employee, { foreignKey: 'userId', as: 'employeeProfile' });
Employee.belongsTo(User, { foreignKey: 'userId', as: 'userAccount' });
User.hasMany(ProgressUpdate, { foreignKey: 'updatedBy', as: 'loggedUpdates' });
ProgressUpdate.belongsTo(User, { foreignKey: 'updatedBy', as: 'author' });
User.hasMany(Report, { foreignKey: 'generatedBy', as: 'generatedReports' });
Report.belongsTo(User, { foreignKey: 'generatedBy', as: 'creator' });
// Project Associations
Project.hasMany(Employee, { foreignKey: 'projectId', as: 'employees', onDelete: 'SET NULL' });
Employee.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });
Project.hasMany(Site, { foreignKey: 'projectId', as: 'sites', onDelete: 'CASCADE' });
Site.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });
Project.hasMany(Task, { foreignKey: 'projectId', as: 'tasks', onDelete: 'CASCADE' });
Task.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });
Project.hasMany(ProgressUpdate, { foreignKey: 'projectId', as: 'progressLogs', onDelete: 'CASCADE' });
ProgressUpdate.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });
// Employee Associations
Employee.hasMany(Task, { foreignKey: 'employeeId', as: 'tasks', onDelete: 'SET NULL' });
Task.belongsTo(Employee, { foreignKey: 'employeeId', as: 'assignee' });
Employee.hasMany(Site, { foreignKey: 'supervisorId', as: 'supervisedSites', onDelete: 'SET NULL' });
Site.belongsTo(Employee, { foreignKey: 'supervisorId', as: 'supervisor' });
