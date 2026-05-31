import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Task, Project, Employee } from '../types';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  Calendar, 
  User, 
  Briefcase, 
  Trash2,
  CheckCircle,
  AlertOctagon,
  Clock
} from 'lucide-react';

export const Tasks: React.FC = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [projFilter, setProjFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  // Creation State
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [projectId, setProjectId] = useState('');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('Medium');
  const [deadline, setDeadline] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fetchTasksData = async () => {
    try {
      setLoading(true);
      
      // Build filter query parameters
      const params: string[] = [];
      if (projFilter) params.push(`projectId=${projFilter}`);
      if (statusFilter) params.push(`status=${statusFilter}`);
      if (priorityFilter) params.push(`priority=${priorityFilter}`);
      const queryStr = params.length > 0 ? `?${params.join('&')}` : '';

      const [taskRes, projRes, empRes] = await Promise.all([
        api.get(`/tasks${queryStr}`),
        api.get('/projects'),
        api.get('/employees'),
      ]);

      if (taskRes?.tasks) setTasks(taskRes.tasks);
      if (projRes?.projects) setProjects(projRes.projects);
      if (empRes?.employees) setEmployees(empRes.employees);
    } catch (err) {
      console.error('Error fetching task roster:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasksData();
  }, [projFilter, statusFilter, priorityFilter]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !projectId || !deadline) {
      setError('Task name, project staging, and deadline are required.');
      return;
    }

    try {
      setError(null);
      await api.post('/tasks', {
        name,
        description,
        employeeId: employeeId || null,
        projectId,
        priority,
        deadline,
        status: 'Pending',
      });
      setModalOpen(false);
      setName('');
      setDescription('');
      setEmployeeId('');
      setProjectId('');
      setPriority('Medium');
      setDeadline('');
      fetchTasksData();
    } catch (err: any) {
      setError(err.message || 'Error creating task.');
    }
  };

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      fetchTasksData();
    } catch (err: any) {
      alert(err.message || 'Error updating task status.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this task checkpoint?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      fetchTasksData();
    } catch (err: any) {
      alert(err.message || 'Error deleting task.');
    }
  };

  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case 'Critical': return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'High': return 'bg-orange-500/10 text-orange-550 border-orange-500/20';
      case 'Medium': return 'bg-amber-500/10 text-amber-550 border-amber-500/20';
      default: return 'bg-blue-500/10 text-blue-500 border-blue-500/20'; // Low
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Completed': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'In Progress': return <Clock className="w-5 h-5 text-amber-500 animate-pulse" />;
      default: return <AlertOctagon className="w-5 h-5 text-slate-400" />;
    }
  };

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6 animate-fade-in">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tight">
            Work Packages & Tasks
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
            Roster checklists, assignment tracking, priority queues, and target deadlines.
          </p>
        </div>

        {user && (user.role === 'Admin' || user.role === 'Project Manager') && (
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center justify-center px-4.5 py-2.5 text-xs font-bold uppercase tracking-wider text-white bg-brand-500 hover:bg-brand-600 rounded-xl shadow-md transition-colors"
          >
            <Plus className="w-4.5 h-4.5 mr-1.5" />
            <span>Create Task</span>
          </button>
        )}
      </div>

      {/* FILTER GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
        {/* Project Filter */}
        <div>
          <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-1">
            Filter Project
          </label>
          <select
            value={projFilter}
            onChange={(e) => setProjFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-brand-500 text-slate-550 dark:text-slate-350"
          >
            <option value="">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.name} ({p.id})</option>
            ))}
          </select>
        </div>

        {/* Priority Filter */}
        <div>
          <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-1">
            Filter Priority
          </label>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-brand-500 text-slate-550 dark:text-slate-350"
          >
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <label className="block text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-1">
            Filter Status
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-brand-500 text-slate-550 dark:text-slate-350"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      {/* TASKS CHECKLIST TABLE */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : tasks.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl">
          <p className="text-sm text-slate-400">No tasks currently defined.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="p-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0"
            >
              <div className="flex items-start space-x-4 min-w-0">
                <div className="mt-1 flex-shrink-0">
                  {getStatusIcon(task.status)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                    <span className="text-[9px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 rounded">
                      {task.id}
                    </span>
                    <h3 className={`text-sm font-bold text-slate-850 dark:text-white truncate ${
                      task.status === 'Completed' ? 'line-through text-slate-400 dark:text-slate-500' : ''
                    }`}>
                      {task.name}
                    </h3>
                  </div>
                  {task.description && (
                    <p className="mt-1 text-xs text-slate-450 dark:text-slate-500 font-medium line-clamp-1 max-w-2xl">
                      {task.description}
                    </p>
                  )}
                  {/* Meta items */}
                  <div className="flex items-center space-x-4 mt-2.5 text-[10px] font-semibold uppercase text-slate-450 dark:text-slate-500 tracking-wider">
                    <div className="flex items-center">
                      <Briefcase className="w-3.5 h-3.5 mr-1" />
                      <span>{task.project?.name || task.projectId}</span>
                    </div>
                    <div className="flex items-center">
                      <User className="w-3.5 h-3.5 mr-1" />
                      <span>{task.assignee?.fullName || 'Unassigned'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status slider / Dropdowns & Priorities */}
              <div className="flex items-center space-x-4 self-end md:self-auto">
                <div className="flex flex-col space-y-1 items-end">
                  <span className={`px-2 py-0.5 text-[9px] font-extrabold uppercase rounded border ${getPriorityStyle(task.priority)}`}>
                    {task.priority}
                  </span>
                  <div className="flex items-center text-[10px] text-slate-400 mt-1 font-bold">
                    <Calendar className="w-3.5 h-3.5 mr-1" />
                    <span>Due: {task.deadline}</span>
                  </div>
                </div>

                {/* Edit options: Dropdown status */}
                <select
                  value={task.status}
                  onChange={(e) => handleStatusChange(task.id, e.target.value)}
                  className={`px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 border rounded-xl focus:outline-none font-bold select-none cursor-pointer border-slate-200 dark:border-slate-700 text-slate-650 dark:text-slate-350`}
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>

                {user && (user.role === 'Admin' || user.role === 'Project Manager') && (
                  <button
                    onClick={() => handleDelete(task.id)}
                    className="p-2 text-red-500 hover:bg-red-500/10 rounded-xl"
                    title="Remove Task"
                  >
                    <Trash2 className="w-4.5 h-4.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md p-6 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100 dark:border-slate-700">
              <h3 className="text-base font-extrabold text-slate-800 dark:text-white uppercase tracking-tight flex items-center">
                <Plus className="w-5 h-5 mr-2 text-brand-500" />
                <span>Create Task Checkpoint</span>
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-455 hover:text-slate-700 dark:hover:text-slate-200 font-bold">✕</button>
            </div>

            {error && (
              <div className="p-3 mb-4 text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl">
                {error}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Task Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Compaction Soil testing"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-brand-500 text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Detailed Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe scope, technical specs, specific safety checks..."
                  rows={2}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-brand-500 text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Select Project Staging *</label>
                  <select
                    required
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-brand-500 text-slate-500 dark:text-slate-350"
                  >
                    <option value="">Select Project</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} ({p.id})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Assign Employee</label>
                  <select
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-brand-500 text-slate-500 dark:text-slate-350"
                  >
                    <option value="">Unassigned</option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>{emp.fullName} ({emp.role})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Priority Level</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-brand-500 text-slate-500 dark:text-slate-350"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Deadline Target *</label>
                  <input
                    type="date"
                    required
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-brand-500 text-slate-500 dark:text-slate-200"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 text-xs font-bold uppercase tracking-wider text-white bg-brand-500 hover:bg-brand-600 rounded-xl transition-colors"
              >
                Onboard Task Checkpoint
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
