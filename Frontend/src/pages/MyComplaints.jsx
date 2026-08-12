import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useComplaints } from '../context/ComplaintContext';
import { useAuth } from '../context/AuthContext';
import {
  FolderOpen,
  Search,
  SlidersHorizontal,
  XCircle,
  Eye,
  FilePlus2,
  Calendar,
  Grid
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import ComplaintCard from '../components/ComplaintCard';

const MyComplaints = () => {
  const { user } = useAuth();
  const {
    filteredComplaints,
    loading,
    error,
    filters,
    setFilters,
    resetFilters,
    fetchComplaints
  } = useComplaints();

  const navigate = useNavigate();

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  // Handle individual filter changes
  const handleFilterChange = (key, val) => {
    setFilters(prev => ({
      ...prev,
      [key]: val
    }));
  };

  const hasActiveFilters = 
    filters.search !== '' ||
    filters.status !== '' ||
    filters.priority !== '' ||
    filters.category !== '';

  const categories = ['Infrastructure', 'IT Services', 'Maintenance', 'Academic', 'Food & Dining', 'Others'];
  const statuses = ['PENDING', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REOPENED'];
  const priorities = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

  if (loading && filteredComplaints.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <FolderOpen className="w-6 h-6 text-primary-600" />
            {user?.role === 'staff' ? 'Operational Incident Directory' : 'My Complaints'}
          </h2>
          <p className="text-xs text-slate-400">
            {user?.role === 'staff' 
              ? 'Review and manage all incoming support tickets for your department.'
              : 'Monitor, update, and accept resolutions on your submitted issues.'}
          </p>
        </div>

        {user?.role === 'user' && (
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate('/complaints/create')}
            icon={FilePlus2}
            className="font-bold shrink-0"
          >
            New Complaint
          </Button>
        )}
      </div>

      {error && <ErrorMessage message={error} onRetry={fetchComplaints} />}

      {/* Filter Section */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-slate-400" />
            Search & Advanced Filters
          </span>
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="text-xs text-rose-500 font-bold hover:text-rose-700 flex items-center gap-1 cursor-pointer transition-colors"
            >
              <XCircle className="w-4 h-4" />
              Clear Filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4">
          {/* Text Search */}
          <div className="lg:col-span-4 relative rounded-xl shadow-xs">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4.5 h-4.5" />
            </div>
            <input
              type="text"
              placeholder="Search by ID, title, description..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="w-full text-xs py-2.5 pl-10 pr-3 rounded-xl border border-slate-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none text-slate-800 bg-slate-50/20"
            />
          </div>

          {/* Status Select */}
          <div className="lg:col-span-2.5">
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="w-full text-xs py-2.5 px-3 rounded-xl border border-slate-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none text-slate-700 bg-white cursor-pointer"
            >
              <option value="">All Statuses</option>
              {statuses.map(st => (
                <option key={st} value={st}>{st.replace('_', ' ')}</option>
              ))}
            </select>
          </div>

          {/* Priority Select */}
          <div className="lg:col-span-2.5">
            <select
              value={filters.priority}
              onChange={(e) => handleFilterChange('priority', e.target.value)}
              className="w-full text-xs py-2.5 px-3 rounded-xl border border-slate-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none text-slate-700 bg-white cursor-pointer"
            >
              <option value="">All Priorities</option>
              {priorities.map(pr => (
                <option key={pr} value={pr}>{pr}</option>
              ))}
            </select>
          </div>

          {/* Category Select */}
          <div className="lg:col-span-3">
            <select
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
              className="w-full text-xs py-2.5 px-3 rounded-xl border border-slate-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none text-slate-700 bg-white cursor-pointer"
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Grid or Table layout list */}
      {filteredComplaints.length === 0 ? (
        <EmptyState
          title={hasActiveFilters ? "No matches found" : "No complaints filed"}
          description={
            hasActiveFilters
              ? "Try adjusting your search keywords or status/priority filter dropdowns."
              : user?.role === 'staff'
              ? "All department incident files are currently empty."
              : "You haven't submitted any complaints yet. Create your first ticket above."
          }
          onAction={hasActiveFilters ? resetFilters : user?.role === 'user' ? () => navigate('/complaints/create') : null}
          actionText={hasActiveFilters ? "Reset Filters" : user?.role === 'user' ? "Submit First Complaint" : null}
        />
      ) : (
        <>
          {/* Desktop Table View (lg screens and above) */}
          <div className="hidden lg:block bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-4.5 px-6 font-mono">ID</th>
                  <th className="py-4.5 px-6">Complaint Title</th>
                  <th className="py-4.5 px-6">Category</th>
                  <th className="py-4.5 px-6">Priority</th>
                  <th className="py-4.5 px-6">Status</th>
                  <th className="py-4.5 px-6">Date Created</th>
                  <th className="py-4.5 px-6 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                {filteredComplaints.map((comp) => {
                  const formattedDate = new Date(comp.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  });

                  return (
                    <tr key={comp.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-6 font-mono font-bold text-xs text-slate-400">
                        {comp.id}
                      </td>
                      <td className="py-4 px-6">
                        <div className="max-w-xs font-semibold text-slate-800 line-clamp-1">{comp.title}</div>
                        <span className="text-[10px] text-slate-400 font-medium">By: {comp.userName || comp.userId}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-xs font-semibold bg-slate-50 border border-slate-200/50 text-slate-500 rounded-md px-2 py-0.5">
                          {comp.category}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <PriorityBadge priority={comp.priority} />
                      </td>
                      <td className="py-4 px-6">
                        <StatusBadge status={comp.status} />
                      </td>
                      <td className="py-4 px-6 text-slate-500 text-xs font-medium">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {formattedDate}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/complaints/${comp.id}`)}
                          icon={Eye}
                          className="font-bold text-xs cursor-pointer"
                        >
                          View Details
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile & Tablet Card Grid View (Below lg screens) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:hidden gap-6">
            {filteredComplaints.map((comp) => (
              <ComplaintCard key={comp.id} complaint={comp} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default MyComplaints;
