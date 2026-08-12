import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, User, ChevronRight } from 'lucide-react';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';

const ComplaintCard = ({ complaint }) => {
  const {
    id,
    title,
    category,
    priority,
    status,
    createdAt,
    location,
    assignedStaff
  } = complaint;

  // Format Date: e.g., Aug 12, 2026
  const formattedDate = new Date(createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-100 hover:border-primary-100 hover:shadow-lg hover:shadow-slate-100 transition-all duration-300 p-5 flex flex-col justify-between gap-4">
      {/* Top Header info */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-400 tracking-wider font-mono">{id}</span>
          <StatusBadge status={status} />
        </div>

        <Link to={`/complaints/${id}`} className="block group">
          <h3 className="font-bold text-slate-800 text-sm group-hover:text-primary-600 transition-colors line-clamp-1">
            {title}
          </h3>
        </Link>
        
        <span className="inline-block text-[11px] font-semibold bg-slate-50 text-slate-500 rounded px-2 py-0.5">
          {category}
        </span>
      </div>

      {/* Info Rows */}
      <div className="space-y-2 border-t border-slate-50 pt-3 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>Created on {formattedDate}</span>
        </div>
        
        <div className="flex items-center gap-2">
          <MapPin className="w-3.5 h-3.5 text-slate-400" />
          <span className="truncate">{location}</span>
        </div>

        {assignedStaff ? (
          <div className="flex items-center gap-2">
            <User className="w-3.5 h-3.5 text-slate-400" />
            <span className="truncate">Assigned to: <strong className="text-slate-700 font-semibold">{assignedStaff.name}</strong></span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-slate-400 italic">
            <User className="w-3.5 h-3.5 opacity-50" />
            <span>Unassigned</span>
          </div>
        )}
      </div>

      {/* Bottom Row */}
      <div className="flex items-center justify-between border-t border-slate-50 pt-3">
        <PriorityBadge priority={priority} />
        
        <Link 
          to={`/complaints/${id}`}
          className="text-xs font-bold text-primary-600 hover:text-primary-750 flex items-center gap-0.5 group"
        >
          View Details
          <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
};

export default ComplaintCard;
