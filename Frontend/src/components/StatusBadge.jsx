import React from 'react';

const StatusBadge = ({ status }) => {
  const styles = {
    PENDING: 'bg-amber-50 text-amber-700 border-amber-200/60',
    ASSIGNED: 'bg-indigo-50 text-indigo-700 border-indigo-200/60',
    IN_PROGRESS: 'bg-blue-50 text-blue-700 border-blue-200/60',
    RESOLVED: 'bg-emerald-50 text-emerald-700 border-emerald-200/60',
    CLOSED: 'bg-slate-100 text-slate-600 border-slate-200/60',
    REOPENED: 'bg-rose-50 text-rose-700 border-rose-200/60',
  };

  const label = {
    PENDING: 'Pending',
    ASSIGNED: 'Assigned',
    IN_PROGRESS: 'In Progress',
    RESOLVED: 'Resolved',
    CLOSED: 'Closed',
    REOPENED: 'Reopened',
  };

  const formattedStatus = (status || 'PENDING').toUpperCase().replace(' ', '_');
  const badgeStyle = styles[formattedStatus] || 'bg-slate-50 text-slate-600 border-slate-200';
  const textLabel = label[formattedStatus] || status;

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeStyle}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 shrink-0 opacity-80"></span>
      {textLabel}
    </span>
  );
};

export default StatusBadge;
