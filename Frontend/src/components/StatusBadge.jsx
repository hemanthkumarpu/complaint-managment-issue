import React from 'react';

const statusConfig = {
  PENDING: {
    label: 'Pending',
    bg: 'bg-amber-500/10',
    text: 'text-amber-400',
    border: 'border-amber-500/25',
    dot: 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)] animate-pulse',
  },
  ASSIGNED: {
    label: 'Assigned',
    bg: 'bg-sky-500/10',
    text: 'text-sky-400',
    border: 'border-sky-500/25',
    dot: 'bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.5)]',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    bg: 'bg-indigo-500/10',
    text: 'text-indigo-400',
    border: 'border-indigo-500/25',
    dot: 'bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.5)] animate-ping',
  },
  RESOLVED: {
    label: 'Resolved',
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-400',
    border: 'border-emerald-500/25',
    dot: 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]',
  },
  CLOSED: {
    label: 'Closed',
    bg: 'bg-slate-500/10',
    text: 'text-slate-400',
    border: 'border-slate-500/25',
    dot: 'bg-slate-400',
  },
  REOPENED: {
    label: 'Reopened',
    bg: 'bg-rose-500/10',
    text: 'text-rose-400',
    border: 'border-rose-500/25',
    dot: 'bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.5)] animate-pulse',
  },
};

export const StatusBadge = ({ status }) => {
  const normalized = status?.toUpperCase() || 'PENDING';
  const config = statusConfig[normalized] || statusConfig.PENDING;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide border ${config.bg} ${config.text} ${config.border}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
};

export default StatusBadge;
