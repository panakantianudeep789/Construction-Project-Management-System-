import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Project, Employee, Task, Notification } from '../types';
import { StatCard } from '../components/StatCard';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  HardHat, 
  Briefcase, 
  CheckCircle2, 
  Clock, 
  Users, 
  AlertCircle, 
  ClipboardList, 
  CalendarCheck,
  TrendingUp,
  Activity,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [projRes, empRes, taskRes, notifRes] = await Promise.all([
          api.get('/projects'),
          api.get('/employees'),
          api.get('/tasks'),
          api.get('/notifications'),
        ]);

        if (projRes?.projects) setProjects(projRes.projects);
        if (empRes?.employees) setEmployees(empRes.employees);
        if (taskRes?.tasks) setTasks(taskRes.tasks);
        if (notifRes?.notifications) setNotifications(notifRes.notifications);
      } catch (err) {
        console.error('Error fetching dashboard records:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Compute Metrics
  const totalProjects = projects.length;
  const activeProjects = projects.filter(p => p.status !== 'Completed' && p.status !== 'Planning').length;
  const completedProjects = projects.filter(p => p.status === 'Completed').length;
  
  // A project is delayed if today's date is past the end date and progress < 100%
  const today = new Date();
  const delayedProjects = projects.filter(p => {
    if (p.progress === 100) return false;
    const end = new Date(p.endDate);
    return end.getTime() < today.getTime();
  }).length;

  const totalEmployees = employees.length;
  const pendingTasks = tasks.filter(t => t.status !== 'Completed').length;
  const completedTasks = tasks.filter(t => t.status === 'Completed').length;

  // Upcoming deadlines: tasks due in the next 7 days that are not completed
  const nextWeek = new Date();
  nextWeek.setDate(today.getDate() + 7);
  const upcomingDeadlines = tasks.filter(t => {
    if (t.status === 'Completed') return false;
    const deadline = new Date(t.deadline);
    return deadline.getTime() >= today.getTime() && deadline.getTime() <= nextWeek.getTime();
  }).length;

  // 1. Chart Data: Project progress
  const chartProgressData = projects.slice(0, 5).map(p => ({
    name: p.name.length > 18 ? `${p.name.slice(0, 15)}...` : p.name,
    Progress: p.progress,
    Budget: p.budget,
  }));

  // 2. Chart Data: Task priorities
  const priorityCounts = tasks.reduce((acc: any, t) => {
    acc[t.priority] = (acc[t.priority] || 0) + 1;
    return acc;
  }, {});

  const chartTaskData = [
    { name: 'Low', value: priorityCounts['Low'] || 0, color: '#3B82F6' },
    { name: 'Medium', value: priorityCounts['Medium'] || 0, color: '#F59E0B' },
    { name: 'High', value: priorityCounts['High'] || 0, color: '#EF4444' },
    { name: 'Critical', value: priorityCounts['Critical'] || 0, color: '#7C3AED' },
  ].filter(item => item.value > 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 p-6 max-w-[1600px] mx-auto animate-fade-in print-container">
      {/* HUD Welcome Card */}
      <div className="p-6 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-800 rounded-3xl text-slate-100 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/5 rounded-full blur-3xl" />
        <div className="flex flex-col md:flex-row md:items-center md:justify-between relative z-10 space-y-4 md:space-y-0">
          <div>
            <h1 className="text-2xl font-black md:text-3xl tracking-tight text-white font-serif">
              CONSTRUCTION SYSTEM DASHBOARD
            </h1>
            <p className="text-xs mt-1 text-slate-400 font-medium">
              Real-time monitoring of personnel, work packages, critical milestones, and predictive schedules.
            </p>
          </div>
          <div className="flex items-center space-x-3.5">
            <Link
              to="/ai-assistant"
              className="flex items-center justify-center px-4.5 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-900 bg-brand-500 hover:bg-brand-600 rounded-xl transition-all duration-200"
            >
              Consult AI Assistant
            </Link>
          </div>
        </div>
      </div>

      {/* KPI GRID */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Projects"
          value={totalProjects}
          icon={Briefcase}
          color="blue"
          trend={{ value: '+8%', isPositive: true }}
        />
        <StatCard
          title="Active Projects"
          value={activeProjects}
          icon={HardHat}
          color="orange"
        />
        <StatCard
          title="Completed Sites"
          value={completedProjects}
          icon={CheckCircle2}
          color="green"
        />
        <StatCard
          title="Delayed Sites"
          value={delayedProjects}
          icon={Clock}
          color="red"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Employees"
          value={totalEmployees}
          icon={Users}
          color="purple"
        />
        <StatCard
          title="Pending Tasks"
          value={pendingTasks}
          icon={ClipboardList}
          color="amber"
        />
        <StatCard
          title="Completed Tasks"
          value={completedTasks}
          icon={CalendarCheck}
          color="green"
        />
        <StatCard
          title="Upcoming Deadlines"
          value={upcomingDeadlines}
          icon={AlertCircle}
          color="red"
        />
      </div>

      {/* CHARTS LAYER */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Project progress bars chart */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-brand-500" />
              <h3 className="text-base font-extrabold text-slate-800 dark:text-white uppercase tracking-tight">
                Project Completion Progress (%)
              </h3>
            </div>
          </div>
          <div className="w-full h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartProgressData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} />
                <RechartsTooltip 
                  cursor={{ fill: 'rgba(249, 115, 22, 0.04)' }}
                  contentStyle={{
                    background: '#1f2937',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="Progress" fill="#f97316" radius={[4, 4, 0, 0]} barSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Task Priority Pie Chart */}
        <div className="p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2">
              <ClipboardList className="w-5 h-5 text-brand-500" />
              <h3 className="text-base font-extrabold text-slate-800 dark:text-white uppercase tracking-tight">
                Task Workload Priority
              </h3>
            </div>
          </div>
          <div className="w-full h-80 flex flex-col justify-center">
            {chartTaskData.length === 0 ? (
              <div className="text-center text-slate-400 py-12">No active tasks.</div>
            ) : (
              <>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartTaskData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {chartTaskData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <RechartsTooltip
                        contentStyle={{
                          background: '#1f2937',
                          border: 'none',
                          borderRadius: '8px',
                          color: '#fff',
                          fontSize: '12px'
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center flex-wrap gap-4 text-xs font-semibold text-slate-600 dark:text-slate-350">
                  {chartTaskData.map((item) => (
                    <div key={item.name} className="flex items-center space-x-1.5">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span>{item.name} ({item.value})</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* LOWER GRID: RECENT ACTIVITY FEED & KEY PROJECTS LIST */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Activity Log */}
        <div className="p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm lg:col-span-1">
          <div className="flex items-center justify-between mb-5 border-b border-slate-100 dark:border-slate-700 pb-3">
            <div className="flex items-center space-x-2">
              <Activity className="w-5 h-5 text-brand-500" />
              <h3 className="text-base font-extrabold text-slate-800 dark:text-white uppercase tracking-tight">
                Roster Activity Feed
              </h3>
            </div>
          </div>
          <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
            {notifications.length === 0 ? (
              <div className="text-center py-12 text-slate-400">No recent activities.</div>
            ) : (
              notifications.slice(0, 6).map((n) => (
                <div key={n.id} className="flex items-start space-x-3.5 text-xs">
                  <span className="flex-shrink-0 mt-0.5 w-2 h-2 rounded-full bg-brand-500" />
                  <div>
                    <h5 className="font-bold text-slate-800 dark:text-slate-250 leading-tight">
                      {n.title}
                    </h5>
                    <p className="mt-0.5 text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                      {n.message}
                    </p>
                    <span className="block mt-1 text-[9px] text-slate-400 font-medium">
                      {new Date(n.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })} at {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Project progress summary rows */}
        <div className="p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-5 border-b border-slate-100 dark:border-slate-700 pb-3">
            <h3 className="text-base font-extrabold text-slate-800 dark:text-white uppercase tracking-tight">
              Active Project Directories
            </h3>
            <Link to="/projects" className="flex items-center text-xs font-bold text-brand-500 hover:text-brand-600">
              <span>View All</span>
              <ArrowRight className="w-4.5 h-4.5 ml-1" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {projects.slice(0, 4).map((p) => (
              <div key={p.id} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between">
                <div className="flex-1 min-w-0 pr-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-brand-500 uppercase px-1.5 py-0.5 bg-brand-500/10 rounded">
                      {p.id}
                    </span>
                    <h4 className="text-sm font-extrabold text-slate-800 dark:text-white truncate">
                      {p.name}
                    </h4>
                  </div>
                  <p className="mt-1 text-xs text-slate-450 dark:text-slate-500 font-medium truncate">
                    Client: {p.clientName} | Deadline: {p.endDate}
                  </p>
                </div>
                <div className="flex items-center space-x-4">
                  {/* Progress Ring or Slider bar */}
                  <div className="w-24 bg-slate-100 dark:bg-slate-700 rounded-full h-2">
                    <div 
                      className="bg-brand-500 h-2 rounded-full" 
                      style={{ width: `${p.progress}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-850 dark:text-slate-200 w-8 text-right">
                    {p.progress}%
                  </span>
                  <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider ${
                    p.status === 'Completed'
                      ? 'bg-green-500/15 text-green-500'
                      : p.status === 'Planning'
                        ? 'bg-blue-500/15 text-blue-500'
                        : 'bg-amber-500/15 text-amber-550'
                  }`}>
                    {p.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
