import React from 'react';

export const ChartCard = ({ title, children, subtitle, action }) => {
  return (
    <div className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col gap-4 font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
        {action && <div className="text-sm">{action}</div>}
      </div>
      <div className="h-[300px] w-full flex items-center justify-center">
        {children}
      </div>
    </div>
  );
};

export default ChartCard;
