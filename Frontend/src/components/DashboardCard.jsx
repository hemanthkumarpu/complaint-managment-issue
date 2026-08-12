import React from 'react';

export const DashboardCard = ({ title, value, icon: Icon, color = 'primary', onClick, subtitle }) => {
  const colorMap = {
    primary: 'border-indigo-500/20 hover:border-indigo-500/50 text-indigo-400 bg-indigo-500/5 shadow-indigo-500/5',
    success: 'border-emerald-500/20 hover:border-emerald-500/50 text-emerald-400 bg-emerald-500/5 shadow-emerald-500/5',
    warning: 'border-amber-500/20 hover:border-amber-500/50 text-amber-400 bg-amber-500/5 shadow-amber-500/5',
    danger: 'border-red-500/20 hover:border-red-500/50 text-red-400 bg-red-500/5 shadow-red-500/5 glow-critical-hover',
    info: 'border-sky-500/20 hover:border-sky-500/50 text-sky-400 bg-sky-500/5 shadow-sky-500/5',
    violet: 'border-fuchsia-500/20 hover:border-fuchsia-500/50 text-fuchsia-400 bg-fuchsia-500/5 shadow-fuchsia-500/5',
  };

  const ringColor = colorMap[color] || colorMap.primary;

  return (
    <div
      onClick={onClick}
      className={`glass-panel smooth-transition p-6 rounded-xl border flex items-center justify-between shadow-lg cursor-pointer transform hover:-translate-y-1 ${ringColor}`}
    >
      <div className="flex flex-col gap-1">
        <span className="text-sm font-medium tracking-wide text-slate-400 uppercase">{title}</span>
        <span className="text-3xl font-bold tracking-tight text-slate-100 mt-1">{value}</span>
        {subtitle && <span className="text-xs text-slate-500 mt-1">{subtitle}</span>}
      </div>
      <div className={`p-3 rounded-lg bg-slate-900/60 border border-white/5`}>
        {Icon && <Icon className="h-6 w-6" />}
      </div>
    </div>
  );
};

export default DashboardCard;
