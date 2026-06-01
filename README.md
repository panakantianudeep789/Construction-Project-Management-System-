# BuildSync Pro | Construction Project Management & AI Assistant

**BuildSync Pro** is a modern, high-fidelity, full-stack Construction Project Management System built with React, TypeScript, Tailwind CSS, Node.js, Express, and Sequelize. It is designed to empower construction managers and company owners to seamlessly track projects, coordinate schedules, direct personnel, monitor physical staging yards, and consult an AI Construction Assistant dashboard for schedule forecasting.

---

## 🌟 Core Features

*   **Executive Dashboard Console**: Real-time stats computing 8 critical KPIs, graphical Recharts logs tracking workload priorities and project velocities, and live updates.
*   **Secure Authentication (RBAC)**: Form-based JWT authentication separating dashboards by clear roles:
    *   **Admin**: Absolute administrative CRUD control across projects, employees, task checkoffs, site setups, and reports.
    *   **Project Manager**: Operational assignments, coordinate sites, and adjust phase progress sliders.
    *   **Employee/Staff**: Personal checklists view, and fast task status adjustments (Pending, In Progress, Completed).
*   **Projects Directory**: High-end listing cards showcasing completion metrics, target budgets, and physical sites. Includes automated cumulative progress tracking:
    $$\text{Overall Completion} = (\text{Foundation} \times 0.2) + (\text{Structure} \times 0.3) + (\text{Electrical} \times 0.15) + (\text{Plumbing} \times 0.15) + (\text{Finishing} \times 0.2)$$
*   **Staging Sites Vector Map**: Interactive blueprint vectors displaying GPS coordinate pins, operational statuses, and site managers.
*   **Personnel directory & profiles**: Complete directory showing specialties (Engineer, Supervisor, Contractor, Worker), personal performance indicators, and active checklists.
*   **Task Kanban checklists**: Unified status grids filtering tasks, assigning checkpoints, and dynamically alerting staff.
*   **AI Construction Assistant**: Numerical delay probability model predicting finish date variances, indexing project risks (0-100), formulating resource advice, and autocompiling executive briefings.
*   **Reports Center**: Compiled summaries for progress, personnel velocity, and late projects, with instant Excel/CSV download sheets and browser PDF prints.
*   **Unified alerts pipeline**: Nav-bar notification bell sound-logs checking overdue milestones.

---

## 📂 Project Architecture

```text
buildsync-pro/
├── package.json                 # Monorepo task workspace configuration
├── backend/                     # Node.js + Express.js + Sequelize
│   ├── src/
│   │   ├── config/              # Database connection setups
│   │   ├── controllers/         # RBAC, AI Engine, Reports & CRUD controllers
│   │   ├── middleware/          # JWT auth validation gates
│   │   ├── models/              # Sequelize models (relational schemas)
│   │   ├── routes/              # Routers mountable to /api/*
│   │   ├── seed/                # Dynamic DB seeder populating mock data
│   │   └── index.ts             # Express initialization pipeline
│   ├── tsconfig.json            # TS compiler rules
│   └── .env                     # App settings (Port, JWT secrets, DB dialect)
└── frontend/                    # Vite + React + TypeScript + Tailwind
    ├── public/                  # Assets and logos
    ├── src/
    │   ├── components/          # Reusable Sidebar, Navbar, HUD Blueprint Map
    │   ├── context/             # Global Auth, Theme dark/light, Notification states
    │   ├── pages/               # Login, Register, Dashboard, AI Assistant, Reports
    │   ├── types/               # shared TS interfaces
    │   ├── utils/               # Fetch API wrapper
    │   ├── App.tsx              # Router path maps and protected route gates
    │   ├── index.css            # Custom scrollbars, glassmorphism, media print rules
    │   └── main.tsx             # DOM mounting entry
    ├── vite.config.ts           # Bundler and backend proxy rules
    ├── tailwind.config.js       # Design palettes and keyframes
    └── tsconfig.json            # Client compilation rules
```

---

## ⚡ Setup & Launch Instructions

### 1. Prerequisites
Verify that [Node.js](https://nodejs.org/) (v18+) and `npm` are installed on your system.

### 2. Environment Configurations
The system is configured to boot instantly using a local **SQLite** database file (`buildsync_database.sqlite`) by default, requiring **zero installation steps**. 

To toggle to a production **MySQL** database in the future, simply update the `backend/.env` file:
```env
# Switch from SQLite to MySQL
DB_DIALECT=mysql

# Setup credentials
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=your_root_user
DB_PASSWORD=your_mysql_password
DB_NAME=your_database_name
```

### 3. Quickstart Dev Launcher
From the root monorepo directory, run the following commands to install and start the servers:

```bash
# Install root, backend, and frontend packages simultaneously
npm run install:all

# Boot the API server (Port 5000) and React client (Port 3000) concurrently
npm run dev
```

Open your browser and navigate to **[http://localhost:3000](http://localhost:3000)**.

---

## 🔑 Presets Demo Accounts

The database seeder automatically initializes the following corporate accounts for sandbox testing:

| Username | Role | Password | Description |
| :--- | :--- | :--- | :--- |
| **`admin`** | Admin | `password123` | Master configuration rights across all components. |
| **`pm`** | Project Manager | `password123` | Slider adjustments, task assignor, site logistics. |
| **`worker`** | Employee | `password123` | Personal checks, quick status buttons. |

---

## 📈 Database Schema Diagram

The system operates with 8 highly relational tables:
1.  **`users`**: RBAC permissions and logins.
2.  **`projects`**: Overall timelines and target budgets.
3.  **`sites`**: Staging locations and GPS coordinates.
4.  **`employees`**: Personnel contact fields and assigned yards.
5.  **`tasks`**: Checkpoint assignments and urgency priorities.
6.  **`progress_updates`**: Weighted phase values log.
7.  **`notifications`**: Live alert logs.
8.  **`reports`**: Log audit histories.

---

## 👤 Author

**Anudeep Panakanti**
*   B.Tech CSE (AI & ML)
