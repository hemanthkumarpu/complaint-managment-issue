import React from 'react';

export const DashboardCard = ({ title, value, icon: Icon, color = 'primary', onClick, subtitle }) => {
  const colorMap = {
    primary: 'border-indigo-500/20 hover:border-indigo-500/40 text-indigo-700 dark:text-indigo-300 bg-indigo-500/5',
    success: 'border-emerald-500/20 hover:border-emerald-500/40 text-emerald-700 dark:text-emerald-300 bg-emerald-500/5',
    warning: 'border-amber-500/20 hover:border-amber-500/40 text-amber-700 dark:text-amber-300 bg-amber-500/5',
    danger: 'border-rose-500/20 hover:border-rose-500/40 text-rose-700 dark:text-rose-300 bg-rose-500/5',
    info: 'border-sky-500/20 hover:border-sky-500/40 text-sky-700 dark:text-sky-300 bg-sky-500/5',
    violet: 'border-indigo-500/20 hover:border-indigo-500/40 text-indigo-700 dark:text-indigo-300 bg-indigo-500/5',
  };

  const ringColor = colorMap[color] || colorMap.primary;

  return (
    <div
      onClick={onClick}
      className={`bg-white dark:bg-[#111827] smooth-transition p-5 md:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between shadow-xs hover:shadow-md cursor-pointer ${ringColor}`}
    >
      <div className="flex flex-col gap-0.5">
        <span className="text-[11px] font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">{title}</span>
        <span className="text-2xl md:text-3xl font-black tracking-tight text-slate-900 dark:text-slate-100 mt-1">{value}</span>
        {subtitle && <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">{subtitle}</span>}
      </div>
      <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        {Icon && <Icon className="h-5 w-5" />}
      </div>
    </div>
  );
};

export default DashboardCard;
