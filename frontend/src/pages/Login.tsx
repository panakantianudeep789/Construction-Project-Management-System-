import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { Lock, Mail, Loader2, HardHat } from 'lucide-react';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usernameOrEmail || !password) {
      setError('Please fill in all credentials.');
      return;
    }

    try {
      setError(null);
      setLoading(true);
      const data = await api.post('/auth/login', { usernameOrEmail, password });
      
      if (data && data.token && data.user) {
        login(data.token, data.user);
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Verification credentials failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen px-4 bg-slate-900 text-slate-100 blueprint-grid relative">
      <div className="absolute inset-0 bg-slate-950/40" />

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md p-8 bg-slate-800/80 border border-slate-700/80 rounded-3xl shadow-2xl backdrop-blur-md">
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-lg shadow-brand-500/20 mb-3">
            <HardHat className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white font-serif">
            BuildSync<span className="text-brand-500 font-sans">Pro</span>
          </h1>
          <p className="text-xs mt-1 text-slate-400 text-center font-medium">
            Enter credentials to access the project command console
          </p>
        </div>

        {error && (
          <div className="p-4 mb-6 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Username or Email
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                <Mail className="w-5 h-5" />
              </span>
              <input
                type="text"
                value={usernameOrEmail}
                onChange={(e) => setUsernameOrEmail(e.target.value)}
                placeholder="e.g. admin@buildsync.com or admin"
                className="w-full pl-11 pr-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 transition-colors"
                disabled={loading}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                <Lock className="w-5 h-5" />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 transition-colors"
                disabled={loading}
              />
            </div>
          </div>

          <button
            type="submit"
            className="flex items-center justify-center w-full py-3.5 text-sm font-semibold text-white bg-brand-500 hover:bg-brand-600 rounded-xl shadow-lg shadow-brand-500/15 transition-all duration-200"
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <span>Launch Console</span>
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-xs text-slate-450">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-brand-500 hover:text-brand-400">
              Register Here
            </Link>
          </p>
        </div>

        {/* Demo Credentials Box */}
        <div className="mt-8 p-4 bg-slate-950/80 rounded-2xl border border-slate-800">
          <h5 className="text-[10px] font-bold tracking-widest text-brand-500 uppercase mb-2">
            Preset Demo Accounts (Password: password123)
          </h5>
          <div className="grid grid-cols-3 gap-2 text-[9px] font-medium text-slate-400">
            <div className="p-1.5 bg-slate-900 rounded border border-slate-800">
              <span className="block font-bold text-white uppercase">Admin</span>
              <span>admin</span>
            </div>
            <div className="p-1.5 bg-slate-900 rounded border border-slate-800">
              <span className="block font-bold text-white uppercase">Manager</span>
              <span>pm</span>
            </div>
            <div className="p-1.5 bg-slate-900 rounded border border-slate-800">
              <span className="block font-bold text-white uppercase">Staff</span>
              <span>worker</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
