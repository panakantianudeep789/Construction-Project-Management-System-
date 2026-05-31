import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Site, Project, Employee } from '../types';
import { useAuth } from '../context/AuthContext';
import { BlueprintMap } from '../components/BlueprintMap';
import { 
  MapPin, 
  Plus, 
  Phone, 
  Briefcase,
  MapPinned
} from 'lucide-react';

export const Sites: React.FC = () => {
  const { user } = useAuth();
  const [sites, setSites] = useState<Site[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Site creation states
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [gpsLocation, setGpsLocation] = useState('');
  const [supervisorId, setSupervisorId] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [projectId, setProjectId] = useState('');
  const [status, setStatus] = useState('Active');
  const [error, setError] = useState<string | null>(null);

  const [highlightedSiteId, setHighlightedSiteId] = useState<number | null>(null);

  const fetchSitesData = async () => {
    try {
      setLoading(true);
      const [siteRes, projRes, empRes] = await Promise.all([
        api.get('/sites'),
        api.get('/projects'),
        api.get('/employees'),
      ]);

      if (siteRes?.sites) setSites(siteRes.sites);
      if (projRes?.projects) setProjects(projRes.projects);
      if (empRes?.employees) {
        // Only select supervisors/engineers
        setEmployees(empRes.employees.filter((e: any) => e.role === 'Site Supervisor' || e.role === 'Engineer'));
      }
    } catch (err) {
      console.error('Error fetching site nodes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSitesData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !address || !gpsLocation || !projectId) {
      setError('Please fill in all required fields.');
      return;
    }

    try {
      setError(null);
      await api.post('/sites', {
        name,
        address,
        gpsLocation,
        supervisorId: supervisorId || null,
        contactNumber,
        projectId,
        status,
      });
      setModalOpen(false);
      setName('');
      setAddress('');
      setGpsLocation('');
      setSupervisorId('');
      setContactNumber('');
      setProjectId('');
      setStatus('Active');
      fetchSitesData();
    } catch (err: any) {
      setError(err.message || 'Error adding construction site.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this site coordinate? This resets linked project logistics.')) return;
    try {
      await api.delete(`/sites/${id}`);
      fetchSitesData();
    } catch (err: any) {
      alert(err.message || 'Error deleting site.');
    }
  };

  const handleSiteNodeSelect = (site: Site) => {
    setHighlightedSiteId(site.id);
    const element = document.getElementById(`site-card-${site.id}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6 animate-fade-in">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tight">
            Logistical Sites Control
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
            Blueprint mapping, site supervisor rosters, and active staging yards.
          </p>
        </div>

        {user && (user.role === 'Admin' || user.role === 'Project Manager') && (
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center justify-center px-4.5 py-2.5 text-xs font-bold uppercase tracking-wider text-white bg-brand-500 hover:bg-brand-600 rounded-xl shadow-md transition-colors"
          >
            <Plus className="w-4.5 h-4.5 mr-1.5" />
            <span>Add Staging Yard</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Custom vector HUD blueprint */}
          <div className="p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl shadow-sm">
            <BlueprintMap sites={sites} onSiteClick={handleSiteNodeSelect} />
          </div>

          {/* SITES LAYOUT TILES */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sites.map((site) => {
              const isHighlighted = highlightedSiteId === site.id;
              return (
                <div
                  key={site.id}
                  id={`site-card-${site.id}`}
                  className={`p-6 bg-white dark:bg-slate-800 border rounded-3xl shadow-sm transition-all duration-300 flex flex-col justify-between ${
                    isHighlighted
                      ? 'border-brand-500 ring-2 ring-brand-500/20 scale-[1.01]'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-350 dark:hover:border-slate-600'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className={`px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase rounded ${
                        site.status === 'Active'
                          ? 'bg-green-500/10 text-green-500'
                          : site.status === 'Maintenance'
                            ? 'bg-amber-500/10 text-amber-500'
                            : 'bg-red-500/10 text-red-500'
                      }`}>
                        {site.status}
                      </span>
                      {user?.role === 'Admin' && (
                        <button
                          onClick={() => handleDelete(site.id)}
                          className="text-xs font-bold text-red-500 hover:text-red-650"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    <h3 className="text-base font-extrabold text-slate-850 dark:text-white leading-tight mb-2">
                      {site.name}
                    </h3>

                    <div className="flex items-start text-xs text-slate-500 dark:text-slate-400 font-medium mb-5">
                      <MapPin className="w-4 h-4 mr-2 text-slate-400 flex-shrink-0 mt-0.5" />
                      <span>{site.address}</span>
                    </div>

                    {/* Meta coordinates */}
                    <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800/80 space-y-2 text-xs font-medium text-slate-500 dark:text-slate-400 mb-6">
                      <div className="flex items-center">
                        <MapPinned className="w-4 h-4 mr-2.5 text-slate-450" />
                        <span>GPS Node: <span className="font-bold text-slate-750 dark:text-slate-200">{site.gpsLocation}</span></span>
                      </div>
                      <div className="flex items-center">
                        <Briefcase className="w-4 h-4 mr-2.5 text-slate-450" />
                        <span className="truncate">Project: <span className="font-bold text-slate-750 dark:text-slate-200">{site.project?.name || site.projectId}</span></span>
                      </div>
                    </div>
                  </div>

                  {/* Site Supervisor Card detail */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-brand-500/10 text-brand-500 font-bold font-serif text-[10px]">
                        {site.supervisor ? site.supervisor.fullName[0] : 'S'}
                      </div>
                      <div className="min-w-0">
                        <span className="block font-bold text-slate-800 dark:text-slate-200 truncate">{site.supervisor?.fullName || 'No Supervisor'}</span>
                        <span className="block text-[9px] text-slate-450 leading-none mt-0.5">Site Supervisor</span>
                      </div>
                    </div>
                    {site.supervisor && (
                      <a
                        href={`tel:${site.supervisor.phoneNumber}`}
                        className="p-1.5 text-slate-500 hover:text-brand-500 border border-slate-200 dark:border-slate-700 rounded-lg"
                        title="Call Supervisor"
                      >
                        <Phone className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* STAGING REGISTRATION MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md p-6 bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100 dark:border-slate-700">
              <h3 className="text-base font-extrabold text-slate-800 dark:text-white uppercase tracking-tight flex items-center">
                <MapPin className="w-5 h-5 mr-2 text-brand-500" />
                <span>Register Site Coordinates</span>
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-450 hover:text-slate-700 dark:hover:text-slate-200 font-bold">✕</button>
            </div>

            {error && (
              <div className="p-3 mb-4 text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl">
                {error}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Site Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sector 4 Core Yard"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-brand-500 text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Site Address *</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. 142 Skyview Blvd, Sect 4"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-brand-500 text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">GPS Coordinates *</label>
                  <input
                    type="text"
                    required
                    value={gpsLocation}
                    onChange={(e) => setGpsLocation(e.target.value)}
                    placeholder="e.g. 40.7128, -74.0060"
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-brand-500 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Site Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-brand-500 text-slate-500 dark:text-slate-350"
                  >
                    <option value="Active">Active</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Link Project *</label>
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
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Assigned Supervisor</label>
                  <select
                    value={supervisorId}
                    onChange={(e) => setSupervisorId(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-brand-500 text-slate-500 dark:text-slate-350"
                  >
                    <option value="">Select Site Supervisor</option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>{emp.fullName} ({emp.role})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Supervisor Contact Number</label>
                <input
                  type="text"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  placeholder="e.g. +1 (555) 000-0000"
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-brand-500 text-slate-800 dark:text-slate-100"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 text-xs font-bold uppercase tracking-wider text-white bg-brand-500 hover:bg-brand-600 rounded-xl transition-colors"
              >
                Register Location Node
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
