import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, User, ChevronRight } from 'lucide-react';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';

const ComplaintCard = ({ complaint }) => {
  const {
    id,
    complaintId,
    title,
    category,
    priority,
    status,
    createdAt,
    location,
    assignedStaff,
    assignedTo
  } = complaint;

  const displayId = id || complaintId || 'CMP-000';
  const staff = assignedStaff || assignedTo;

  // Format Date: e.g., Aug 12, 2026
  const formattedDate = createdAt
    ? new Date(createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    : 'Recently';

  return (
    <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-indigo-500/40 dark:hover:border-indigo-500/50 hover:shadow-md transition-all duration-200 p-5 flex flex-col justify-between gap-4 font-sans">
      {/* Top Header info */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-indigo-700 dark:text-indigo-400 tracking-wider font-mono bg-indigo-50 dark:bg-slate-900/90 border border-indigo-200 dark:border-slate-800 px-2 py-0.5 rounded-md">
            {displayId}
          </span>
          <StatusBadge status={status} />
        </div>

        <Link to={`/user/complaints/${displayId}`} className="block group">
          <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
            {title}
          </h3>
        </Link>
        
        <span className="inline-block text-[11px] font-semibold bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 rounded-md px-2 py-0.5">
          {category}
        </span>
      </div>

      {/* Info Rows */}
      <div className="space-y-2 border-t border-slate-100 dark:border-slate-800/80 pt-3 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
          <span>Created on {formattedDate}</span>
        </div>
        
        <div className="flex items-center gap-2">
          <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
          <span className="truncate">{location || 'Not specified'}</span>
        </div>

        {staff ? (
          <div className="flex items-center gap-2">
            <User className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span className="truncate">Assigned to: <strong className="text-slate-700 dark:text-slate-200 font-semibold">{staff.name}</strong></span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 italic">
            <User className="w-3.5 h-3.5 opacity-50" />
            <span>Unassigned</span>
          </div>
        )}
      </div>

      {/* Bottom Row */}
      <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 pt-3">
        <PriorityBadge priority={priority} />
        
        <Link 
          to={`/user/complaints/${displayId}`}
          className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5 group"
        >
          View Details
          <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
};

export default ComplaintCard;
