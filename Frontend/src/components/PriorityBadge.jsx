import React from 'react';

const priorityConfig = {
  LOW: {
    label: 'Low',
    bg: 'bg-slate-500/10',
    text: 'text-slate-400 border-slate-500/25',
  },
  MEDIUM: {
    label: 'Medium',
    bg: 'bg-sky-500/10',
    text: 'text-sky-400 border-sky-500/25',
  },
  HIGH: {
    label: 'High',
    bg: 'bg-amber-500/10',
    text: 'text-amber-400 border-amber-500/25',
  },
  CRITICAL: {
    label: 'Critical',
    bg: 'bg-red-500/15 animate-pulse',
    text: 'text-red-400 border-red-500/40 glow-critical',
  },
};

export const PriorityBadge = ({ priority }) => {
  const normalized = priority?.toUpperCase() || 'MEDIUM';
  const config = priorityConfig[normalized] || priorityConfig.MEDIUM;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold uppercase tracking-wider border ${config.bg} ${config.text}`}
    >
      {config.label}
    </span>
  );
};

export default PriorityBadge;
