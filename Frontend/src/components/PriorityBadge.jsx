import React from 'react';

const priorityConfig = {
  LOW: {
    label: 'Low',
    className: 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/20 dark:border-slate-500/30',
  },
  MEDIUM: {
    label: 'Medium',
    className: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20 dark:border-sky-500/30',
  },
  HIGH: {
    label: 'High',
    className: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20 dark:border-amber-500/30',
  },
  CRITICAL: {
    label: 'Critical',
    className: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25 dark:border-rose-500/35 font-bold',
  },
};

export const PriorityBadge = ({ priority }) => {
  const normalized = priority?.toUpperCase() || 'MEDIUM';
  const config = priorityConfig[normalized] || priorityConfig.MEDIUM;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-semibold uppercase tracking-wider border smooth-transition ${config.className}`}
    >
      {config.label}
    </span>
  );
};

export default PriorityBadge;
