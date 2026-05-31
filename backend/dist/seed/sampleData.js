"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedDatabase = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const database_1 = __importDefault(require("../config/database"));
const models_1 = require("../models");
const seedDatabase = async () => {
    try {
        // Check if seeding is already complete
        const userCount = await models_1.User.count();
        if (userCount > 0) {
            console.log('Database already populated. Skipping automatic seeding.');
            return;
        }
        console.log('Empty database detected. Starting automatic seeder for BuildSync Pro...');
        // 1. Sync DB tables
        await database_1.default.sync({ force: true });
        console.log('Database tables successfully recreated.');
        // 2. Create Users
        const salt = await bcryptjs_1.default.genSalt(10);
        const adminPasswordHash = await bcryptjs_1.default.hash('password123', salt);
        const pmPasswordHash = await bcryptjs_1.default.hash('password123', salt);
        const employeePasswordHash = await bcryptjs_1.default.hash('password123', salt);
        const userAdmin = await models_1.User.create({
            username: 'admin',
            email: 'admin@buildsync.com',
            passwordHash: adminPasswordHash,
            role: 'Admin',
        });
        const userPM = await models_1.User.create({
            username: 'pm',
            email: 'pm@buildsync.com',
            passwordHash: pmPasswordHash,
            role: 'Project Manager',
        });
        const userWorker = await models_1.User.create({
            username: 'worker',
            email: 'worker@buildsync.com',
            passwordHash: employeePasswordHash,
            role: 'Employee',
        });
        console.log('Auth accounts seeded (admin/password123, pm/password123, worker/password123).');
        // 3. Create Projects
        // Set dates relative to today for high-fidelity overdue/near-deadline checks
        const today = new Date();
        const formatDate = (date) => date.toISOString().split('T')[0];
        const date = (offsetMonths) => {
            const d = new Date(today);
            d.setMonth(d.getMonth() + offsetMonths);
            return formatDate(d);
        };
        const project1 = await models_1.Project.create({
            id: 'PRJ-1001',
            name: 'Downtown Heights Plaza',
            clientName: 'Apex Developments LLC',
            budget: 4500000.0,
            startDate: date(-5), // started 5 months ago
            endDate: date(5), // ends in 5 months
            location: '142 Skyview Blvd, Downtown Sector 4',
            description: 'A premium 15-story commercial complex featuring steel-reinforced columns, energy-efficient HVAC installation, custom electrical rough-ins, and curtain-wall glass finishing.',
            status: 'Structural Work',
            progress: 50,
        });
        const project2 = await models_1.Project.create({
            id: 'PRJ-1002',
            name: 'Oakridge Residential Complex',
            clientName: 'Oakridge Properties Group',
            budget: 8200000.0,
            startDate: date(-9), // started 9 months ago
            endDate: date(-1), // ended 1 month ago (DELAYED!)
            location: '800 Pine Forest Rd, Oakridge Hills',
            description: 'Phase II development of 24 multi-family townhomes. Requires framing, rough-in plumbing, structural flooring, high-efficiency electrical layouts, and residential landscaping.',
            status: 'Plumbing',
            progress: 81,
        });
        const project3 = await models_1.Project.create({
            id: 'PRJ-1003',
            name: 'Metro Ring Expressway Sector C',
            clientName: 'State Transit Authority',
            budget: 15400000.0,
            startDate: date(-1), // started 1 month ago
            endDate: date(11), // ends in 11 months
            location: 'Highway Link 9, North-East Outer Ring',
            description: 'Civil structural bypass expansion. Involves base excavation, sub-grade preparation, concrete foundation piers, stormwater utility bypasses, and multi-lane paving.',
            status: 'Foundation',
            progress: 20,
        });
        const project4 = await models_1.Project.create({
            id: 'PRJ-1004',
            name: 'GreenValley Eco-School Campus',
            clientName: 'GreenValley Educational Trust',
            budget: 3200000.0,
            startDate: date(-12), // started 12 months ago
            endDate: date(-2), // finished 2 months ago
            location: '400 Meadow View Pkwy, GreenValley',
            description: 'State-of-the-art primary school with solar arrays, natural insulation walls, concrete-finished study halls, structural timber ceiling frames, and custom landscaping plots.',
            status: 'Completed',
            progress: 100,
        });
        console.log('Construction projects seeded.');
        // 4. Create Employees
        const empAdmin = await models_1.Employee.create({
            id: 'EMP-1001',
            userId: userAdmin.id,
            fullName: 'Marcus Vance',
            email: 'admin@buildsync.com',
            phoneNumber: '+1 (555) 019-2834',
            role: 'Engineer',
            projectId: 'PRJ-1001',
            joiningDate: '2023-04-12',
        });
        const empPM = await models_1.Employee.create({
            id: 'EMP-1002',
            userId: userPM.id,
            fullName: 'Sarah Jenkins',
            email: 'pm@buildsync.com',
            phoneNumber: '+1 (555) 014-9988',
            role: 'Site Supervisor',
            projectId: 'PRJ-1001',
            joiningDate: '2024-02-15',
        });
        const empWorker = await models_1.Employee.create({
            id: 'EMP-1003',
            userId: userWorker.id,
            fullName: 'David Miller',
            email: 'worker@buildsync.com',
            phoneNumber: '+1 (555) 018-4721',
            role: 'Worker',
            projectId: 'PRJ-1002',
            joiningDate: '2025-01-10',
        });
        const empContractor = await models_1.Employee.create({
            id: 'EMP-1004',
            userId: null,
            fullName: 'Robert Chen',
            email: 'chen.contracting@gmail.com',
            phoneNumber: '+1 (555) 017-3850',
            role: 'Contractor',
            projectId: 'PRJ-1002',
            joiningDate: '2024-11-01',
        });
        const empWorker2 = await models_1.Employee.create({
            id: 'EMP-1005',
            userId: null,
            fullName: 'Elena Rostova',
            email: 'elena.rostova@buildsync.com',
            phoneNumber: '+1 (555) 015-6677',
            role: 'Worker',
            projectId: 'PRJ-1003',
            joiningDate: '2025-03-01',
        });
        console.log('Employee personnel roster seeded.');
        // 5. Create Sites
        const site1 = await models_1.Site.create({
            name: 'Downtown Heights Core Yard',
            address: '142 Skyview Blvd, Downtown Sector 4',
            gpsLocation: '40.7128, -74.0060', // New York
            supervisorId: 'EMP-1002', // Sarah Jenkins
            contactNumber: '+1 (555) 014-9988',
            projectId: 'PRJ-1001',
            status: 'Active',
        });
        const site2 = await models_1.Site.create({
            name: 'Oakridge Sub-station Site B',
            address: '800 Pine Forest Rd, Oakridge Hills',
            gpsLocation: '34.0522, -118.2437', // Los Angeles
            supervisorId: 'EMP-1002',
            contactNumber: '+1 (555) 014-9988',
            projectId: 'PRJ-1002',
            status: 'Active',
        });
        const site3 = await models_1.Site.create({
            name: 'Metro Highway Excavation Ring',
            address: 'Highway Link 9, North-East Outer Ring',
            gpsLocation: '41.8781, -87.6298', // Chicago
            supervisorId: 'EMP-1001', // Marcus Vance
            contactNumber: '+1 (555) 019-2834',
            projectId: 'PRJ-1003',
            status: 'Active',
        });
        console.log('Construction site nodes seeded.');
        // 6. Create Tasks
        await models_1.Task.create({
            id: 'TSK-1001',
            name: 'Soil load bearing compaction tests',
            description: 'Run nuclear density gauge tests and heavy load settlements over grid sections A-G to secure regulatory engineer certification.',
            employeeId: 'EMP-1003', // David Miller
            projectId: 'PRJ-1003',
            priority: 'High',
            deadline: date(-1), // overdue task
            status: 'In Progress',
        });
        await models_1.Task.create({
            id: 'TSK-1002',
            name: 'Erect column framing structures',
            description: 'Erect primary vertical steel-framing girder systems on level 4 floor grids. Verify standard torque specs on splice bolts.',
            employeeId: 'EMP-1001', // Marcus Vance
            projectId: 'PRJ-1001',
            priority: 'Critical',
            deadline: date(1),
            status: 'In Progress',
        });
        await models_1.Task.create({
            id: 'TSK-1003',
            name: 'Install copper pipe utility manifold',
            description: 'Lead-free copper welding rough-ins for domestic hot/cold system grids on Townhome rows 12 through 18.',
            employeeId: 'EMP-1004', // Robert Chen
            projectId: 'PRJ-1002',
            priority: 'High',
            deadline: date(-1),
            status: 'Completed',
        });
        await models_1.Task.create({
            id: 'TSK-1004',
            name: 'MEP breaker wiring & circuit logs',
            description: 'Set up high-voltage safety panels and circuit distributions on levels 1 and 2 utility bays. Log system loads.',
            employeeId: 'EMP-1002', // Sarah Jenkins
            projectId: 'PRJ-1002',
            priority: 'Medium',
            deadline: date(1),
            status: 'Pending',
        });
        await models_1.Task.create({
            id: 'TSK-1005',
            name: 'Laying base excavation rebar mats',
            description: 'Position epoxy-coated heavy grade rebar mats on sector C bypass pier footing holes. Secure alignment pegs.',
            employeeId: 'EMP-1005', // Elena Rostova
            projectId: 'PRJ-1003',
            priority: 'Critical',
            deadline: date(2),
            status: 'Pending',
        });
        console.log('Task checkpoints seeded.');
        // 7. Create Progress Update Logs
        // Project 1 logs (started at 0, grew to 50)
        await models_1.ProgressUpdate.create({
            projectId: 'PRJ-1001',
            foundationPct: 100,
            structuralPct: 100,
            electricalPct: 0,
            plumbingPct: 0,
            finishingPct: 0,
            updatedBy: userAdmin.id,
            createdAt: new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000), // 90 days ago (Calculates to: 100*0.2 + 100*0.3 = 50%)
        });
        // Project 2 logs (at 81)
        await models_1.ProgressUpdate.create({
            projectId: 'PRJ-1002',
            foundationPct: 100, // 20
            structuralPct: 100, // 30
            electricalPct: 80, // 12
            plumbingPct: 60, // 9
            finishingPct: 50, // 10 -> Overall 81%
            updatedBy: userPM.id,
            createdAt: new Date(today.getTime() - 15 * 24 * 60 * 60 * 1000),
        });
        // Project 3 logs (at 20)
        await models_1.ProgressUpdate.create({
            projectId: 'PRJ-1003',
            foundationPct: 100, // 20%
            structuralPct: 0,
            electricalPct: 0,
            plumbingPct: 0,
            finishingPct: 0,
            updatedBy: userAdmin.id,
            createdAt: new Date(today.getTime() - 20 * 24 * 60 * 60 * 1000),
        });
        // Project 4 logs (at 100)
        await models_1.ProgressUpdate.create({
            projectId: 'PRJ-1004',
            foundationPct: 100,
            structuralPct: 100,
            electricalPct: 100,
            plumbingPct: 100,
            finishingPct: 100,
            updatedBy: userAdmin.id,
            createdAt: new Date(today.getTime() - 60 * 24 * 60 * 60 * 1000),
        });
        console.log('Historical progress logs seeded.');
        // 8. Create dynamic notifications
        await models_1.Notification.create({
            userId: userAdmin.id,
            title: 'Delayed Project Alert',
            message: 'The project "Oakridge Residential Complex" has surpassed its planned end date of ' + date(-1) + ' and is currently incomplete (81%). The AI assistant recommends immediate team reinforcement.',
            type: 'Project',
        });
        await models_1.Notification.create({
            userId: userPM.id,
            title: 'Task Deadline approaching',
            message: 'Critical task: "Erect column framing structures" for "Downtown Heights Plaza" is due in 3 days.',
            type: 'Deadline',
        });
        await models_1.Notification.create({
            userId: userWorker.id,
            title: 'Assigned Task Overdue',
            message: 'Your assigned task "Soil load bearing compaction tests" has surpassed its deadline of ' + date(-1) + ' and is still In Progress. Please update status.',
            type: 'Task',
        });
        console.log('Startup notifications seeded successfully.');
        console.log('Seeder process complete. BuildSync Pro is fully populated and operational!');
    }
    catch (error) {
        console.error('Error occurred seeding the database:', error);
    }
};
exports.seedDatabase = seedDatabase;
// If run directly
if (require.main === module) {
    database_1.default.sync({ force: true }).then(() => {
        (0, exports.seedDatabase)();
    });
}
