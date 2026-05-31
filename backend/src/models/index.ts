import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database';

// ----------------------------------------------------
// 1. User Model
// ----------------------------------------------------
export class User extends Model {
  public id!: number;
  public username!: string;
  public email!: string;
  public passwordHash!: string;
  public role!: 'Admin' | 'Project Manager' | 'Employee';
}
User.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    username: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    passwordHash: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM('Admin', 'Project Manager', 'Employee'),
      allowNull: false,
      defaultValue: 'Employee',
    },
  },
  {
    sequelize,
    tableName: 'users',
    timestamps: true,
    underscored: true,
  }
);

// ----------------------------------------------------
// 2. Project Model
// ----------------------------------------------------
export class Project extends Model {
  public id!: string; // Auto-generated e.g. PRJ-1001
  public name!: string;
  public clientName!: string;
  public budget!: number;
  public startDate!: Date;
  public endDate!: Date;
  public location!: string;
  public description!: string;
  public status!: 'Planning' | 'Foundation' | 'Structural Work' | 'Electrical' | 'Plumbing' | 'Finishing' | 'Completed';
  public progress!: number; // calculated 0-100
  
  // Association properties for TypeScript
  public tasks?: Task[];
  public employees?: Employee[];
  public sites?: Site[];
  public progressLogs?: ProgressUpdate[];
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}
Project.init(
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    clientName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    budget: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0.0,
    },
    startDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    endDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    location: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('Planning', 'Foundation', 'Structural Work', 'Electrical', 'Plumbing', 'Finishing', 'Completed'),
      allowNull: false,
      defaultValue: 'Planning',
    },
    progress: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
  },
  {
    sequelize,
    tableName: 'projects',
    timestamps: true,
    underscored: true,
  }
);

// ----------------------------------------------------
// 3. Employee Model
// ----------------------------------------------------
export class Employee extends Model {
  public id!: string; // Auto-generated e.g. EMP-1001
  public userId!: number | null; // Nullable link to User account
  public fullName!: string;
  public email!: string;
  public phoneNumber!: string;
  public role!: 'Engineer' | 'Site Supervisor' | 'Contractor' | 'Worker';
  public projectId!: string | null; // Nullable link to assigned project
  public joiningDate!: Date;

  // Association properties for TypeScript
  public tasks?: Task[];
}
Employee.init(
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    fullName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isEmail: true,
      },
    },
    phoneNumber: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM('Engineer', 'Site Supervisor', 'Contractor', 'Worker'),
      allowNull: false,
    },
    projectId: {
      type: DataTypes.STRING,
      allowNull: true,
      references: {
        model: 'projects',
        key: 'id',
      },
    },
    joiningDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'employees',
    timestamps: true,
    underscored: true,
  }
);

// ----------------------------------------------------
// 4. Site Model
// ----------------------------------------------------
export class Site extends Model {
  public id!: number;
  public name!: string;
  public address!: string;
  public gpsLocation!: string; // "latitude, longitude"
  public supervisorId!: string | null; // FK to Employee
  public contactNumber!: string;
  public projectId!: string; // FK to Project
  public status!: 'Active' | 'Maintenance' | 'Suspended';

  // Association properties for TypeScript
  public project?: Project;
  public supervisor?: Employee;
}
Site.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    address: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    gpsLocation: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    supervisorId: {
      type: DataTypes.STRING,
      allowNull: true,
      references: {
        model: 'employees',
        key: 'id',
      },
    },
    contactNumber: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    projectId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: 'projects',
        key: 'id',
      },
    },
    status: {
      type: DataTypes.ENUM('Active', 'Maintenance', 'Suspended'),
      allowNull: false,
      defaultValue: 'Active',
    },
  },
  {
    sequelize,
    tableName: 'sites',
    timestamps: true,
    underscored: true,
  }
);

// ----------------------------------------------------
// 5. Task Model
// ----------------------------------------------------
export class Task extends Model {
  public id!: string; // Auto-generated e.g. TSK-1001
  public name!: string;
  public description!: string;
  public employeeId!: string | null; // FK to Employee (nullable)
  public projectId!: string; // FK to Project
  public priority!: 'Low' | 'Medium' | 'High' | 'Critical';
  public deadline!: Date;
  public status!: 'Pending' | 'In Progress' | 'Completed';

  // Association properties for TypeScript
  public project?: Project;
  public assignee?: Employee;
}
Task.init(
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    employeeId: {
      type: DataTypes.STRING,
      allowNull: true,
      references: {
        model: 'employees',
        key: 'id',
      },
    },
    projectId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: 'projects',
        key: 'id',
      },
    },
    priority: {
      type: DataTypes.ENUM('Low', 'Medium', 'High', 'Critical'),
      allowNull: false,
      defaultValue: 'Medium',
    },
    deadline: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('Pending', 'In Progress', 'Completed'),
      allowNull: false,
      defaultValue: 'Pending',
    },
  },
  {
    sequelize,
    tableName: 'tasks',
    timestamps: true,
    underscored: true,
  }
);

// ----------------------------------------------------
// 6. ProgressUpdate Model
// ----------------------------------------------------
export class ProgressUpdate extends Model {
  public id!: number;
  public projectId!: string;
  public foundationPct!: number;
  public structuralPct!: number;
  public electricalPct!: number;
  public plumbingPct!: number;
  public finishingPct!: number;
  public updatedBy!: number;
  public readonly updatedAt!: Date;
}
ProgressUpdate.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    projectId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: 'projects',
        key: 'id',
      },
    },
    foundationPct: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    structuralPct: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    electricalPct: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    plumbingPct: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    finishingPct: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    updatedBy: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
  },
  {
    sequelize,
    tableName: 'progress_updates',
    timestamps: true,
    underscored: true,
  }
);

// ----------------------------------------------------
// 7. Notification Model
// ----------------------------------------------------
export class Notification extends Model {
  public id!: number;
  public userId!: number;
  public title!: string;
  public message!: string;
  public type!: 'Deadline' | 'Task' | 'Project' | 'System';
  public isRead!: boolean;
}
Notification.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('Deadline', 'Task', 'Project', 'System'),
      allowNull: false,
      defaultValue: 'System',
    },
    isRead: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    sequelize,
    tableName: 'notifications',
    timestamps: true,
    underscored: true,
  }
);

// ----------------------------------------------------
// 8. Report Model
// ----------------------------------------------------
export class Report extends Model {
  public id!: number;
  public name!: string;
  public type!: 'Progress' | 'Performance' | 'Task' | 'Delay';
  public filters!: string; // stringified JSON filters
  public generatedBy!: number;
}
Report.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('Progress', 'Performance', 'Task', 'Delay'),
      allowNull: false,
    },
    filters: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    generatedBy: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
  },
  {
    sequelize,
    tableName: 'reports',
    timestamps: true,
    underscored: true,
  }
);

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
