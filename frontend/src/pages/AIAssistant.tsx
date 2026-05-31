import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Project, AIAnalytics } from '../types';
import { 
  Bot, 
  Sparkles, 
  Clock, 
  TrendingUp
} from 'lucide-react';

export const AIAssistant: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjId, setSelectedProjId] = useState<string>('');
  const [aiData, setAiData] = useState<AIAnalytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const data = await api.get('/projects');
        if (data && data.projects && data.projects.length > 0) {
          setProjects(data.projects);
          setSelectedProjId(data.projects[0].id);
        }
      } catch (e) {
        console.error('Error fetching projects list:', e);
      }
    };
    fetchProjects();
  }, []);

  const fetchAIAnalytics = async (projId: string) => {
    if (!projId) return;
    try {
      setLoading(true);
      setError(null);
      const data = await api.get(`/ai/project/${projId}`);
      if (data && data.analytics) {
        setAiData(data.analytics);
      }
    } catch (err: any) {
      setError(err.message || 'Error processing AI predictions.');
      setAiData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedProjId) {
      fetchAIAnalytics(selectedProjId);
    }
  }, [selectedProjId]);

  const getRiskColor = (score: number) => {
    if (score < 40) return { stroke: '#22C55E', text: 'text-green-500', bg: 'bg-green-500/10' };
    if (score < 70) return { stroke: '#F59E0B', text: 'text-amber-500', bg: 'bg-amber-500/10' };
    return { stroke: '#EF4444', text: 'text-red-500', bg: 'bg-red-500/10' };
  };

  const getRecommendationStyle = (severity: string) => {
    switch (severity) {
      case 'critical': return 'border-red-500/30 bg-red-500/5 text-red-700 dark:text-red-400';
      case 'high': return 'border-orange-500/30 bg-orange-500/5 text-orange-700 dark:text-orange-400';
      case 'medium': return 'border-amber-500/30 bg-amber-500/5 text-amber-700 dark:text-amber-400';
      default: return 'border-blue-500/30 bg-blue-500/5 text-blue-700 dark:text-blue-400'; // low
    }
  };

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6 animate-fade-in print-container">
      {/* Header hud */}
      <div className="p-6 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-800 rounded-3xl text-slate-100 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-500/5 rounded-full blur-3xl" />
        <div className="flex flex-col md:flex-row md:items-center md:justify-between relative z-10 space-y-4 md:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-brand-500 text-white rounded-2xl">
              <Bot className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-black md:text-3xl tracking-tight text-white font-serif">
                AI Construction Assistant
              </h1>
              <p className="text-xs mt-1 text-slate-400 font-medium">
                Predictive delays, polynomial project completion forecast dates, risk indices, and resource recommendations.
              </p>
            </div>
          </div>

          {/* Project select */}
          <div className="relative flex items-center space-x-3.5 no-print">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">
              Audit Node:
            </span>
            <select
              value={selectedProjId}
              onChange={(e) => setSelectedProjId(e.target.value)}
              className="px-4.5 py-2.5 text-xs bg-slate-950 border border-slate-750 rounded-xl focus:outline-none focus:border-brand-500 text-slate-300 font-bold select-none cursor-pointer"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name} ({p.id})</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : error || !aiData ? (
        <div className="text-center py-16 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl">
          <p className="text-sm text-slate-400">{error || 'AI analysis could not be compiled.'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* LEFT: RISK DIAL GAUGE & STATS */}
          <div className="lg:col-span-1 space-y-6">
            {/* SVG Risk Gauge dial */}
            <div className="p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl shadow-sm text-center">
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider mb-6">
                Delay Risk Assessment Score
              </h3>

              <div className="relative w-48 h-48 mx-auto">
                {/* SVG Dial circular ring */}
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="50%" cy="50%" r="40%" stroke="rgba(241,245,249,0.2)" strokeWidth="12" fill="none" className="dark:stroke-slate-700" />
                  <circle 
                    cx="50%" 
                    cy="50%" 
                    r="40%" 
                    stroke={getRiskColor(aiData.riskScore).stroke} 
                    strokeWidth="12" 
                    fill="none"
                    strokeDasharray="251.2"
                    strokeDashoffset={251.2 - (251.2 * aiData.riskScore) / 100}
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                {/* Text centered inside */}
                <div className="absolute inset-0 flex flex-col items-center justify-center space-y-1">
                  <span className="text-3xl font-black tracking-tighter text-slate-850 dark:text-white font-serif">{aiData.riskScore}</span>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Risk rating</span>
                </div>
              </div>

              <div className="mt-6">
                <span className={`inline-block px-3.5 py-1 text-xs font-black uppercase tracking-wider rounded-xl ${getRiskColor(aiData.riskScore).bg} ${getRiskColor(aiData.riskScore).text}`}>
                  {aiData.riskLevel} STATUS
                </span>
                <p className="mt-3.5 text-xs text-slate-450 dark:text-slate-500 font-medium max-w-[280px] mx-auto leading-relaxed">
                  Calculated based on cumulative task velocity rates, critical overdue task checklists, and target timelines.
                </p>
              </div>
            </div>

            {/* Daily progress velocity and variance card */}
            <div className="p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl shadow-sm space-y-4">
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider pb-3 border-b border-slate-100 dark:border-slate-700">
                AI Schedule Projections
              </h3>
              
              <div className="flex items-center text-xs">
                <TrendingUp className="w-5 h-5 text-brand-500 mr-3" />
                <div>
                  <span className="block text-[10px] uppercase font-bold text-slate-500">Daily velocity rate</span>
                  <span className="font-extrabold text-slate-800 dark:text-white text-sm">
                    +{aiData.dailyVelocity.toFixed(2)}% progress / day
                  </span>
                </div>
              </div>

              <div className="flex items-center text-xs pt-2">
                <Clock className="w-5 h-5 text-brand-500 mr-3" />
                <div>
                  <span className="block text-[10px] uppercase font-bold text-slate-500">Project completion delay</span>
                  <span className={`font-extrabold text-sm ${aiData.delayDays > 0 ? 'text-red-500' : 'text-green-500'}`}>
                    {aiData.delayDays > 0 ? `${aiData.delayDays} Days Lag` : 'Optimal Schedule'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: RECOMMENDATIONS & EXECUTIVE SUMMARIES */}
          <div className="lg:col-span-2 space-y-6">
            {/* AI Executive Summary */}
            <div className="p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 bg-brand-500/10 text-brand-500 rounded-bl-3xl border-l border-b border-brand-500/20">
                <Sparkles className="w-5 h-5" />
              </div>

              <h3 className="text-base font-extrabold text-slate-800 dark:text-white uppercase tracking-tight mb-4">
                Executive Forecast summary
              </h3>

              <div className="prose prose-slate dark:prose-invert max-w-none text-xs leading-relaxed text-slate-650 dark:text-slate-350 font-medium space-y-4">
                {aiData.aiSummary.split('\n').map((line, idx) => {
                  if (line.startsWith('*')) {
                    return (
                      <div key={idx} className="flex items-start space-x-2.5">
                        <span className="flex-shrink-0 mt-1.5 w-1.5 h-1.5 rounded-full bg-brand-500" />
                        <span>{line.slice(1).trim()}</span>
                      </div>
                    );
                  }
                  if (line.startsWith('###')) {
                    return <h4 key={idx} className="text-sm font-extrabold text-slate-850 dark:text-white pt-2 uppercase">{line.replace(/###/g, '').trim()}</h4>;
                  }
                  return <p key={idx}>{line.replace(/\*\*/g, '')}</p>;
                })}
              </div>
            </div>

            {/* Smart Recommendations Roster */}
            <div className="p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl shadow-sm">
              <h3 className="text-base font-extrabold text-slate-800 dark:text-white uppercase tracking-tight mb-5 border-b border-slate-105 dark:border-slate-700 pb-3">
                Action-oriented smart Recommendations
              </h3>

              <div className="space-y-4">
                {aiData.recommendations.map((rec) => (
                  <div 
                    key={rec.id} 
                    className={`p-4 border rounded-2xl flex flex-col space-y-1.5 ${getRecommendationStyle(rec.severity)}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider">{rec.category}</span>
                      <span className="text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border">
                        {rec.severity} priority
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed font-semibold text-slate-800 dark:text-slate-150">
                      {rec.advice}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
