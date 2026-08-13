import React from 'react';

const statusConfig = {
  PENDING: {
    label: 'Pending',
    bg: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20 dark:border-amber-500/30',
    dot: 'bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.4)] animate-pulse',
  },
  ASSIGNED: {
    label: 'Assigned',
    bg: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20 dark:border-sky-500/30',
    dot: 'bg-sky-500 shadow-[0_0_6px_rgba(14,165,233,0.4)]',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    bg: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20 dark:border-indigo-500/30',
    dot: 'bg-indigo-500 shadow-[0_0_6px_rgba(99,102,241,0.4)] animate-pulse',
  },
  RESOLVED: {
    label: 'Resolved',
    bg: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20 dark:border-emerald-500/30',
    dot: 'bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.4)]',
  },
  CLOSED: {
    label: 'Closed',
    bg: 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/20 dark:border-slate-500/30',
    dot: 'bg-slate-400 dark:bg-slate-500',
  },
  REOPENED: {
    label: 'Reopened',
    bg: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20 dark:border-rose-500/30',
    dot: 'bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.4)] animate-pulse',
  },
};

export const StatusBadge = ({ status }) => {
  const normalized = status?.toUpperCase() || 'PENDING';
  const config = statusConfig[normalized] || statusConfig.PENDING;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide border smooth-transition ${config.bg}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
};

export default StatusBadge;
