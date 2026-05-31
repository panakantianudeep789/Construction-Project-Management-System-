"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dialect = void 0;
const sequelize_1 = require("sequelize");
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
dotenv_1.default.config();
const dialect = (process.env.DB_DIALECT || 'sqlite');
exports.dialect = dialect;
let sequelize;
if (dialect === 'mysql') {
    sequelize = new sequelize_1.Sequelize(process.env.DB_NAME || 'buildsync_pro_db', process.env.DB_USER || 'root', process.env.DB_PASSWORD || 'password', {
        host: process.env.DB_HOST || '127.0.0.1',
        port: parseInt(process.env.DB_PORT || '3306'),
        dialect: 'mysql',
        logging: false,
        pool: {
            max: 5,
            min: 0,
            acquire: 30000,
            idle: 10000,
        },
    });
}
else {
    // SQLite fallback for easy running
    const dbPath = path_1.default.resolve(__dirname, '../../', process.env.DB_FILE || 'buildsync_database.sqlite');
    sequelize = new sequelize_1.Sequelize({
        dialect: 'sqlite',
        storage: dbPath,
        logging: false,
    });
}
exports.default = sequelize;
