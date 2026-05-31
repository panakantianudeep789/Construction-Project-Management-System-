import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color: 'orange' | 'blue' | 'green' | 'red' | 'purple' | 'amber';
  trend?: {
    value: string;
    isPositive: boolean;
  };
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, color, trend }) => {
  const getColorClasses = () => {
    switch (color) {
      case 'orange':
        return {
          bg: 'bg-orange-500/10 border-orange-500/20 text-orange-500',
          accent: 'shadow-orange-500/10 hover:border-orange-500/40',
        };
      case 'blue':
        return {
          bg: 'bg-blue-500/10 border-blue-500/20 text-blue-500',
          accent: 'shadow-blue-500/10 hover:border-blue-500/40',
        };
      case 'green':
        return {
          bg: 'bg-green-500/10 border-green-500/20 text-green-500',
          accent: 'shadow-green-500/10 hover:border-green-500/40',
        };
      case 'red':
        return {
          bg: 'bg-red-500/10 border-red-500/20 text-red-500',
          accent: 'shadow-red-500/10 hover:border-red-500/40',
        };
      case 'purple':
        return {
          bg: 'bg-purple-500/10 border-purple-500/20 text-purple-500',
          accent: 'shadow-purple-500/10 hover:border-purple-500/40',
        };
      default: // amber
        return {
          bg: 'bg-amber-500/10 border-amber-500/20 text-amber-500',
          accent: 'shadow-amber-500/10 hover:border-amber-500/40',
        };
    }
  };

  const classes = getColorClasses();

  return (
    <div className={`p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 ${classes.accent}`}>
      <div className="flex items-center justify-between">
        <div className="flex flex-col space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {title}
          </span>
          <span className="text-2xl font-extrabold tracking-tight text-slate-850 dark:text-white md:text-3xl font-serif">
            {value}
          </span>
        </div>
        <div className={`p-3 rounded-xl border ${classes.bg}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      {trend && (
        <div className="flex items-center mt-4 space-x-1.5">
          <span
            className={`text-xs font-bold px-1.5 py-0.5 rounded ${
              trend.isPositive
                ? 'text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-500/10'
                : 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-500/10'
            }`}
          >
            {trend.value}
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
            vs previous quarter
          </span>
        </div>
      )}
    </div>
  );
};
