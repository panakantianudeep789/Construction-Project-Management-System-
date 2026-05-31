import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Employee, Project } from '../types';
import { useAuth } from '../context/AuthContext';
import { 
  Users, 
  Plus, 
  Mail, 
  Phone, 
  Calendar, 
  Briefcase, 
  ClipboardList,
  CheckCircle2,
  FolderOpen
} from 'lucide-react';

export const Employees: React.FC = () => {
  const { user } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  // Profile Drawer State
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);

  // Creation State
  const [modalOpen, setModalOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('+91 ');
  const [role, setRole] = useState<'Engineer' | 'Site Supervisor' | 'Contractor' | 'Worker'>('Worker');
  const [projectId, setProjectId] = useState('');
  const [joiningDate, setJoiningDate] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fetchEmployeesData = async () => {
    try {
      setLoading(true);
      const [empRes, projRes] = await Promise.all([
        api.get('/employees'),
        api.get('/projects'),
      ]);

      if (empRes?.employees) setEmployees(empRes.employees);
      if (projRes?.projects) setProjects(projRes.projects);
    } catch (err) {
      console.error('Error fetching employees:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployeesData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !phoneNumber || !role) {
      setError('Please fill in all required fields.');
      return;
    }

    try {
      setError(null);
      await api.post('/employees', {
        fullName,
        email,
        phoneNumber,
        role,
        projectId: projectId || null,
        joiningDate: joiningDate || undefined,
      });
      setModalOpen(false);
      setFullName('');
      setEmail('');
      setPhoneNumber('+91 ');
      setRole('Worker');
      setProjectId('');
      setJoiningDate('');
      fetchEmployeesData();
    } catch (err: any) {
      setError(err.message || 'Error adding employee.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(`Remove employee ${id} from company registry? This removes their task assignments.`)) return;
    try {
      await api.delete(`/employees/${id}`);
      if (selectedEmp?.id === id) setSelectedEmp(null);
      fetchEmployeesData();
    } catch (err: any) {
      alert(err.message || 'Error removing employee.');
    }
  };

  const handleEmpClick = async (emp: Employee) => {
    try {
      const data = await api.get(`/employees/${emp.id}`);
      if (data && data.employee) {
        setSelectedEmp(data.employee);
      }
    } catch (e) {
      // fallback to basic list info if fetch details fails
      setSelectedEmp(emp);
    }
  };

  const getRoleBg = (role: string) => {
    switch (role) {
      case 'Engineer': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'Site Supervisor': return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
      case 'Contractor': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20'; // Worker
    }
  };

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6 animate-fade-in relative">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tight">
            Personnel Directory
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
            Roster coordinates for engineers, site supervisors, specialized contractors, and builders.
          </p>
        </div>

        {user?.role === 'Admin' && (
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center justify-center px-4.5 py-2.5 text-xs font-bold uppercase tracking-wider text-white bg-brand-500 hover:bg-brand-600 rounded-xl shadow-md transition-colors"
          >
            <Plus className="w-4.5 h-4.5 mr-1.5" />
            <span>Onboard Personnel</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* LEFT: MASTER EMPLOYEES GRID */}
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-5">
            {employees.map((emp) => (
              <div
                key={emp.id}
                onClick={() => handleEmpClick(emp)}
                className={`p-5 bg-white dark:bg-slate-800 border rounded-3xl shadow-sm transition-all duration-300 cursor-pointer flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5 ${
                  selectedEmp?.id === emp.id
                    ? 'border-brand-500 ring-2 ring-brand-500/20'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-350 dark:hover:border-slate-600'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">
                      {emp.id}
                    </span>
                    <span className={`px-2 py-0.5 text-[9px] font-extrabold uppercase rounded border ${getRoleBg(emp.role)}`}>
                      {emp.role}
                    </span>
                  </div>

                  <div className="flex items-start space-x-3.5 mb-4">
                    <div className="flex-shrink-0 flex items-center justify-center w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold font-serif text-sm">
                      {emp.fullName[0]}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-extrabold text-slate-850 dark:text-white truncate">
                        {emp.fullName}
                      </h4>
                      <div className="flex items-center text-[10px] text-slate-450 dark:text-slate-500 font-semibold uppercase mt-1">
                        <Briefcase className="w-3.5 h-3.5 mr-1" />
                        <span className="truncate">{emp.project?.name || 'Unassigned'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3.5 border-t border-slate-100 dark:border-slate-700 text-[10px] font-medium text-slate-400">
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>In: {emp.joiningDate}</span>
                  </div>
                  {user?.role === 'Admin' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(emp.id);
                      }}
                      className="text-red-500 hover:text-red-650"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* RIGHT: DETAIL PROFILE PAGE SLIDE PANEL */}
          <div className="lg:col-span-1">
            {selectedEmp ? (
              <div className="sticky top-24 p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl shadow-md space-y-6 animate-in slide-in-from-right-5 duration-200">
                {/* Header Profile */}
                <div className="text-center space-y-3 pb-5 border-b border-slate-100 dark:border-slate-700">
                  <div className="flex items-center justify-center w-16 h-16 rounded-3xl bg-brand-500/10 text-brand-500 font-bold font-serif text-2xl mx-auto border border-brand-500/20">
                    {selectedEmp.fullName[0]}
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-850 dark:text-white leading-tight">
                      {selectedEmp.fullName}
                    </h3>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mt-0.5">
                      Roster ID: {selectedEmp.id}
                    </span>
                    <span className={`inline-block mt-2 px-2 py-0.5 text-[9px] font-extrabold uppercase rounded border ${getRoleBg(selectedEmp.role)}`}>
                      {selectedEmp.role}
                    </span>
                  </div>
                </div>

                {/* Personal Information */}
                <div className="space-y-3.5 text-xs font-semibold text-slate-650 dark:text-slate-350">
                  <h4 className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                    Roster Contact Sheet
                  </h4>
                  <div className="flex items-center">
                    <Mail className="w-4 h-4 mr-3 text-slate-400" />
                    <a href={`mailto:${selectedEmp.email}`} className="hover:text-brand-500 truncate">{selectedEmp.email}</a>
                  </div>
                  <div className="flex items-center">
                    <Phone className="w-4 h-4 mr-3 text-slate-400" />
                    <a href={`tel:${selectedEmp.phoneNumber}`} className="hover:text-brand-500">{selectedEmp.phoneNumber}</a>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 mr-3 text-slate-400" />
                    <span>Joining Date: <span className="font-bold text-slate-800 dark:text-slate-200">{selectedEmp.joiningDate}</span></span>
                  </div>
                  <div className="flex items-center">
                    <FolderOpen className="w-4 h-4 mr-3 text-slate-400" />
                    <span className="truncate">Assigned Yard: <span className="font-bold text-slate-800 dark:text-slate-200">{selectedEmp.project?.name || 'Unassigned'}</span></span>
                  </div>
                </div>

                {/* Performance indicators */}
                <div className="space-y-3.5 pt-4 border-t border-slate-100 dark:border-slate-700">
                  <h4 className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                    Performance indicators
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-center">
                    <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl">
                      <ClipboardList className="w-4 h-4 mx-auto text-brand-500 mb-1" />
                      <span className="block text-[9px] uppercase font-bold text-slate-400">Total Tasks</span>
                      <span className="font-extrabold text-slate-800 dark:text-white text-base">
                        {selectedEmp.tasks?.length || 0}
                      </span>
                    </div>

                    <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:bg-slate-800/80 rounded-2xl">
                      <CheckCircle2 className="w-4 h-4 mx-auto text-green-500 mb-1" />
                      <span className="block text-[9px] uppercase font-bold text-slate-400">Completed</span>
                      <span className="font-extrabold text-slate-800 dark:text-white text-base">
                        {selectedEmp.tasks?.filter(t => t.status === 'Completed').length || 0}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Subtasks listing */}
                <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-700">
                  <h4 className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                    Assigned Task Checklist
                  </h4>
                  {(!selectedEmp.tasks || selectedEmp.tasks.length === 0) ? (
                    <p className="text-center py-4 text-xs text-slate-450 dark:text-slate-500 font-medium">No tasks currently assigned.</p>
                  ) : (
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                      {selectedEmp.tasks.map(t => (
                        <div key={t.id} className="text-[11px] p-2 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-xl flex items-center justify-between font-medium">
                          <span className="truncate pr-2 dark:text-slate-200">{t.name}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase ${
                            t.status === 'Completed' ? 'bg-green-500/10 text-green-500' : 'bg-amber-500/10 text-amber-500'
                          }`}>{t.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="sticky top-24 p-8 text-center bg-slate-50 dark:bg-slate-800/20 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl text-slate-450 dark:text-slate-500 py-20 font-medium">
                <Users className="w-10 h-10 mx-auto mb-3 text-slate-350" />
                <p className="text-xs">Select any roster member from the directory grid to view their profile details.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CREATE MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md p-6 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100 dark:border-slate-700">
              <h3 className="text-base font-extrabold text-slate-800 dark:text-white uppercase tracking-tight flex items-center">
                <Plus className="w-5 h-5 mr-2 text-brand-500" />
                <span>Onboard Roster Member</span>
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
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. David Miller"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-brand-500 text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="miller@buildsync.com"
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-brand-500 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-brand-500 text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Specialty Role *</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-brand-500 text-slate-500 dark:text-slate-350"
                  >
                    <option value="Engineer">Engineer</option>
                    <option value="Site Supervisor">Site Supervisor</option>
                    <option value="Contractor">Contractor</option>
                    <option value="Worker">Worker</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Joining Date</label>
                  <input
                    type="date"
                    value={joiningDate}
                    onChange={(e) => setJoiningDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-brand-500 text-slate-500 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Assign Project Staging</label>
                <select
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-brand-500 text-slate-500 dark:text-slate-350"
                >
                  <option value="">Select Staging Project</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.id})</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3 text-xs font-bold uppercase tracking-wider text-white bg-brand-500 hover:bg-brand-600 rounded-xl transition-colors"
              >
                Onboard Personnel member
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
