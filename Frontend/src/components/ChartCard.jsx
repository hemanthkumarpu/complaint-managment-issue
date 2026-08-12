import React from 'react';

export const ChartCard = ({ title, children, subtitle, action }) => {
  return (
    <div className="glass-panel p-6 rounded-xl border border-slate-800/40 shadow-xl flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-100 tracking-wide">{title}</h3>
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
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
