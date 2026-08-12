import React from 'react';

const PriorityBadge = ({ priority }) => {
  const styles = {
    LOW: 'bg-slate-100 text-slate-700 border-slate-200/60',
    MEDIUM: 'bg-amber-50 text-amber-800 border-amber-200/60',
    HIGH: 'bg-orange-50 text-orange-800 border-orange-200/60',
    URGENT: 'bg-rose-50 text-rose-800 border-rose-200/60',
  };

  const formattedPriority = (priority || 'LOW').toUpperCase();
  const badgeStyle = styles[formattedPriority] || 'bg-slate-50 text-slate-600 border-slate-200';

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border uppercase tracking-wider ${badgeStyle}`}>
      {formattedPriority}
    </span>
  );
};

export default PriorityBadge;
