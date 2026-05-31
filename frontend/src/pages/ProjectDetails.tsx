import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../utils/api';
import { Project } from '../types';
import { useAuth } from '../context/AuthContext';
import { 
  ArrowLeft, 
  MapPin, 
  DollarSign, 
  Calendar, 
  TrendingUp, 
  Users, 
  CheckSquare, 
  AlertTriangle,
  History,
  Sliders
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const ProjectDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Sliders Phase progress values
  const [foundationPct, setFoundationPct] = useState(0);
  const [structuralPct, setStructuralPct] = useState(0);
  const [electricalPct, setElectricalPct] = useState(0);
  const [plumbingPct, setPlumbingPct] = useState(0);
  const [finishingPct, setFinishingPct] = useState(0);
  const [updating, setUpdating] = useState(false);

  const fetchProjectDetails = async () => {
    try {
      setLoading(true);
      const data = await api.get(`/projects/${id}`);
      if (data && data.project) {
        setProject(data.project);

        // Seed sliders from the latest logged progress update if available
        const logs = data.project.progressLogs || [];
        if (logs.length > 0) {
          const latest = logs[0];
          setFoundationPct(latest.foundationPct);
          setStructuralPct(latest.structuralPct);
          setElectricalPct(latest.electricalPct);
          setPlumbingPct(latest.plumbingPct);
          setFinishingPct(latest.finishingPct);
        } else {
          // fallback based on overall progress
          const baseline = data.project.progress;
          setFoundationPct(baseline > 20 ? 100 : baseline * 5);
          setStructuralPct(baseline > 50 ? 100 : baseline > 20 ? (baseline - 20) * 3.3 : 0);
          setElectricalPct(baseline > 65 ? 100 : baseline > 50 ? (baseline - 50) * 6.6 : 0);
          setPlumbingPct(baseline > 80 ? 100 : baseline > 65 ? (baseline - 65) * 6.6 : 0);
          setFinishingPct(baseline === 100 ? 100 : baseline > 80 ? (baseline - 80) * 5 : 0);
        }
      }
    } catch (err: any) {
      setError(err.message || 'Error loading project logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectDetails();
  }, [id]);

  const handleProgressUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    try {
      setUpdating(true);
      const res = await api.put(`/projects/${id}/progress`, {
        foundationPct,
        structuralPct,
        electricalPct,
        plumbingPct,
        finishingPct,
      });

      if (res && res.overallProgress !== undefined) {
        // Trigger confetti celebration if project is completed!
        if (res.overallProgress === 100 && project?.progress !== 100) {
          confetti({
            particleCount: 150,
            spread: 80,
            origin: { y: 0.6 },
            colors: ['#f97316', '#fb923c', '#ffffff', '#1e293b']
          });
        }
        fetchProjectDetails();
      }
    } catch (err: any) {
      alert(err.message || 'Error updating progress parameters.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="p-6 text-center max-w-md mx-auto space-y-4">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto" />
        <h3 className="text-lg font-bold">Failed to load Project</h3>
        <p className="text-sm text-slate-400">{error || 'Project data could not be retrieved.'}</p>
        <Link to="/projects" className="inline-block px-4 py-2 bg-brand-500 text-white rounded-xl">
          Back to Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-8 animate-fade-in print-container">
      {/* Back Header Nav */}
      <div className="no-print">
        <Link
          to="/projects"
          className="inline-flex items-center text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-brand-500 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          <span>Back to Directory</span>
        </Link>
      </div>

      {/* METRICS ROW */}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl text-slate-100 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-500/5 rounded-full blur-3xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center space-x-3 flex-wrap gap-y-2">
              <span className="text-xs font-extrabold uppercase tracking-widest text-brand-500 bg-brand-500/10 px-2 py-0.5 rounded border border-brand-500/20">
                {project.id}
              </span>
              <span className={`px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase rounded ${
                project.status === 'Completed'
                  ? 'bg-green-500/20 text-green-400'
                  : project.status === 'Planning'
                    ? 'bg-blue-500/20 text-blue-400'
                    : 'bg-amber-500/20 text-amber-400'
              }`}>
                {project.status}
              </span>
            </div>
            <h1 className="text-2xl font-black md:text-3xl tracking-tight text-white leading-tight font-serif">
              {project.name}
            </h1>
            <p className="text-xs text-slate-400 font-medium leading-relaxed max-w-2xl">
              {project.description}
            </p>
          </div>

          <div className="flex flex-col justify-center space-y-3.5 border-t lg:border-t-0 lg:border-l border-slate-800 pt-6 lg:pt-0 lg:pl-8">
            <div className="flex items-center text-xs">
              <DollarSign className="w-5 h-5 text-brand-400 mr-2.5" />
              <div>
                <span className="block text-[10px] uppercase font-bold text-slate-500">Project Budget</span>
                <span className="font-extrabold text-white text-base">${project.budget.toLocaleString()}</span>
              </div>
            </div>
            <div className="flex items-center text-xs">
              <Calendar className="w-5 h-5 text-brand-400 mr-2.5" />
              <div>
                <span className="block text-[10px] uppercase font-bold text-slate-500">Target Duration</span>
                <span className="font-extrabold text-white">{project.startDate} to {project.endDate}</span>
              </div>
            </div>
            <div className="flex items-center text-xs">
              <MapPin className="w-5 h-5 text-brand-400 mr-2.5" />
              <div>
                <span className="block text-[10px] uppercase font-bold text-slate-500">Location Base</span>
                <span className="font-extrabold text-white truncate max-w-[200px] block">{project.location}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* LEFT COLUMN: PROGRESS METRICS & CONTROLS */}
        <div className="lg:col-span-2 space-y-6">
          {/* Phase completion breakdown */}
          <div className="p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-brand-500" />
                <h3 className="text-base font-extrabold text-slate-800 dark:text-white uppercase tracking-tight">
                  Phase-Completion Status
                </h3>
              </div>
              <span className="text-xs font-bold text-brand-500 px-2 py-0.5 bg-brand-500/10 rounded">
                Weighted Cumulative: {project.progress}%
              </span>
            </div>

            <div className="space-y-5">
              {/* Foundation */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-550 dark:text-slate-350">Foundation Phase (20% Weight)</span>
                  <span className="font-bold text-slate-800 dark:text-white">{foundationPct}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-brand-500 h-full rounded-full transition-all duration-300" style={{ width: `${foundationPct}%` }} />
                </div>
              </div>

              {/* Structural framing */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-550 dark:text-slate-350">Structural Work Framing (30% Weight)</span>
                  <span className="font-bold text-slate-800 dark:text-white">{structuralPct}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-brand-500 h-full rounded-full transition-all duration-300" style={{ width: `${structuralPct}%` }} />
                </div>
              </div>

              {/* Electrical wiring */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-550 dark:text-slate-350">Electrical Rough-ins (15% Weight)</span>
                  <span className="font-bold text-slate-800 dark:text-white">{electricalPct}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-brand-500 h-full rounded-full transition-all duration-300" style={{ width: `${electricalPct}%` }} />
                </div>
              </div>

              {/* Plumbing manifolds */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-550 dark:text-slate-350">Plumbing Rough-ins (15% Weight)</span>
                  <span className="font-bold text-slate-800 dark:text-white">{plumbingPct}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-brand-500 h-full rounded-full transition-all duration-300" style={{ width: `${plumbingPct}%` }} />
                </div>
              </div>

              {/* Finishing drywall */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-550 dark:text-slate-350">Drywall & Finishing (20% Weight)</span>
                  <span className="font-bold text-slate-800 dark:text-white">{finishingPct}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-brand-500 h-full rounded-full transition-all duration-300" style={{ width: `${finishingPct}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* SLIDERS UPDATE CARD */}
          {user && (user.role === 'Admin' || user.role === 'Project Manager') && (
            <div className="p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm no-print">
              <div className="flex items-center space-x-2 mb-6">
                <Sliders className="w-5 h-5 text-brand-500" />
                <h3 className="text-base font-extrabold text-slate-800 dark:text-white uppercase tracking-tight">
                  Adjust Milestone Progress Parameters
                </h3>
              </div>

              <form onSubmit={handleProgressUpdate} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="flex justify-between text-xs font-bold text-slate-400">
                      <span>Foundation Status</span>
                      <span className="text-brand-550">{foundationPct}%</span>
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={foundationPct}
                      onChange={(e) => setFoundationPct(parseInt(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-brand-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="flex justify-between text-xs font-bold text-slate-400">
                      <span>Structural Framing</span>
                      <span className="text-brand-550">{structuralPct}%</span>
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={structuralPct}
                      onChange={(e) => setStructuralPct(parseInt(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-brand-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="space-y-2">
                    <label className="flex justify-between text-xs font-bold text-slate-400">
                      <span>Electrical Pct</span>
                      <span className="text-brand-550">{electricalPct}%</span>
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={electricalPct}
                      onChange={(e) => setElectricalPct(parseInt(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-brand-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="flex justify-between text-xs font-bold text-slate-400">
                      <span>Plumbing Pct</span>
                      <span className="text-brand-550">{plumbingPct}%</span>
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={plumbingPct}
                      onChange={(e) => setPlumbingPct(parseInt(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-brand-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="flex justify-between text-xs font-bold text-slate-400">
                      <span>Finishing drywall</span>
                      <span className="text-brand-550">{finishingPct}%</span>
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={finishingPct}
                      onChange={(e) => setFinishingPct(parseInt(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-brand-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="flex items-center justify-center w-full md:w-auto px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white bg-brand-500 hover:bg-brand-600 rounded-xl shadow-md transition-colors"
                  disabled={updating}
                >
                  {updating ? 'Updating Parameters...' : 'Re-Calculate Cumulative Progress'}
                </button>
              </form>
            </div>
          )}

          {/* TASKS CHECKLIST FOR THIS PROJECT */}
          <div className="p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm">
            <div className="flex items-center justify-between mb-5 border-b border-slate-100 dark:border-slate-700 pb-3">
              <div className="flex items-center space-x-2">
                <CheckSquare className="w-5 h-5 text-brand-500" />
                <h3 className="text-base font-extrabold text-slate-800 dark:text-white uppercase tracking-tight">
                  Project Work Packages checklist
                </h3>
              </div>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {(!project.tasks || project.tasks.length === 0) ? (
                <div className="text-center py-10 text-slate-400">No active work tasks found.</div>
              ) : (
                project.tasks.map((task) => (
                  <div key={task.id} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between">
                    <div className="flex-1 min-w-0 pr-4">
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">
                          {task.id}
                        </span>
                        <h4 className={`text-sm font-bold text-slate-800 dark:text-slate-150 truncate ${
                          task.status === 'Completed' ? 'line-through text-slate-450 dark:text-slate-500' : ''
                        }`}>
                          {task.name}
                        </h4>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-450 truncate font-medium">
                        Assignee: {task.assignee?.fullName || 'Unassigned'} | Deadline: {task.deadline}
                      </p>
                    </div>
                    <div className="flex items-center space-x-3.5">
                      <span className={`px-2 py-0.5 text-[9px] font-extrabold uppercase rounded tracking-wider ${
                        task.priority === 'Critical'
                          ? 'bg-red-500/10 text-red-500'
                          : task.priority === 'High'
                            ? 'bg-orange-500/10 text-orange-500'
                            : 'bg-blue-500/10 text-blue-550'
                      }`}>
                        {task.priority}
                      </span>
                      <span className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded ${
                        task.status === 'Completed'
                          ? 'bg-green-500/10 text-green-500'
                          : task.status === 'In Progress'
                            ? 'bg-amber-500/10 text-amber-550'
                            : 'bg-slate-500/10 text-slate-500'
                      }`}>
                        {task.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: PERSONNEL, YARDS, LOGS */}
        <div className="space-y-6">
          {/* Sites mapped log */}
          <div className="p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-105 dark:border-slate-700">
              <h4 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider">
                Linked Sites & Yards
              </h4>
            </div>
            {(!project.sites || project.sites.length === 0) ? (
              <div className="text-center py-6 text-xs text-slate-400">No active staging yards linked.</div>
            ) : (
              <div className="space-y-4">
                {project.sites.map((site) => (
                  <div key={site.id} className="p-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl flex flex-col space-y-1">
                    <h5 className="text-xs font-bold text-slate-800 dark:text-white">{site.name}</h5>
                    <span className="text-[10px] text-slate-450 dark:text-slate-500 font-medium truncate">{site.address}</span>
                    <div className="flex items-center justify-between mt-2.5">
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">GPS: {site.gpsLocation}</span>
                      <span className={`px-1.5 py-0.5 text-[8px] font-bold rounded uppercase ${
                        site.status === 'Active' ? 'bg-green-500/10 text-green-500' : 'bg-amber-500/10 text-amber-500'
                      }`}>{site.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Assigned employees */}
          <div className="p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-105 dark:border-slate-700">
              <div className="flex items-center space-x-1.5">
                <Users className="w-4.5 h-4.5 text-brand-500" />
                <h4 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider">
                  Assigned Personnel
                </h4>
              </div>
              <span className="text-[10px] font-bold text-slate-400">
                Count: {project.employees?.length || 0}
              </span>
            </div>
            {(!project.employees || project.employees.length === 0) ? (
              <div className="text-center py-6 text-xs text-slate-400">No personnel assigned to this project.</div>
            ) : (
              <div className="space-y-3.5">
                {project.employees.map((emp) => (
                  <div key={emp.id} className="flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-brand-500/10 text-brand-500 font-bold font-serif text-[10px]">
                        {emp.fullName[0]}
                      </div>
                      <div className="min-w-0">
                        <span className="block font-bold text-slate-800 dark:text-slate-200 truncate">{emp.fullName}</span>
                        <span className="block text-[9px] text-slate-450 leading-none mt-0.5">{emp.role}</span>
                      </div>
                    </div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                      {emp.id}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Progress Logs list */}
          <div className="p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-105 dark:border-slate-700">
              <div className="flex items-center space-x-1.5">
                <History className="w-4.5 h-4.5 text-brand-500" />
                <h4 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider">
                  Parameters Revision History
                </h4>
              </div>
            </div>
            {(!project.progressLogs || project.progressLogs.length === 0) ? (
              <div className="text-center py-6 text-xs text-slate-400">No parameters changes logged.</div>
            ) : (
              <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                {project.progressLogs.map((log) => {
                  // overall calculated
                  const calcOverall = Math.round(log.foundationPct * 0.2 + log.structuralPct * 0.3 + log.electricalPct * 0.15 + log.plumbingPct * 0.15 + log.finishingPct * 0.2);
                  return (
                    <div key={log.id} className="text-[10px] p-2 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-xl space-y-1 font-medium">
                      <div className="flex justify-between font-bold">
                        <span className="text-slate-800 dark:text-slate-300">Overall: {calcOverall}%</span>
                        <span className="text-slate-400">{new Date(log.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="text-slate-450 text-[9px] truncate">
                        F: {log.foundationPct}% | S: {log.structuralPct}% | E: {log.electricalPct}% | P: {log.plumbingPct}% | Fi: {log.finishingPct}%
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
