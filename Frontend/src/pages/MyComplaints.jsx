import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useComplaints } from '../context/ComplaintContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  FolderOpen,
  Search,
  XCircle,
  Eye,
  FilePlus2,
  Calendar,
  LayoutGrid,
  List,
  Clock,
  Play,
  CheckCircle2,
  Archive,
  RefreshCw,
  Sliders
} from 'lucide-react';
import BackButton from '../components/BackButton';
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
    complaints,
    filteredComplaints,
    loading,
    error,
    filters,
    setFilters,
    resetFilters,
    fetchComplaints,
    stats
  } = useComplaints();

  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'grid'
  const [dbCategories, setDbCategories] = useState([]);

  useEffect(() => {
    fetchComplaints();
    const loadCategories = async () => {
      try {
        const data = await api.categories.getAll(false);
        const cats = Array.isArray(data) ? data : data.categories || [];
        setDbCategories(cats.map(c => c.name));
      } catch (err) {
        setDbCategories(['IT & Software', 'Facilities & Maintenance', 'Human Resources', 'General Inquiry']);
      }
    };
    loadCategories();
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

  const statuses = ['PENDING', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REOPENED'];
  const priorities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

  if (loading && filteredComplaints.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans page-fade-in pb-12">
      {/* Top Header & Back Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="mb-3">
            <BackButton to="/user/dashboard" label="Back to Dashboard" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2.5">
            <FolderOpen className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            {user?.role === 'staff' ? 'Operational Incident Directory' : 'My Complaints & Tickets'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {user?.role === 'staff' 
              ? 'Review, assign, and track department support tickets in real-time.'
              : 'Monitor live status updates, add comments, and review resolutions for your filed tickets.'}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate('/user/create-complaint')}
            icon={FilePlus2}
            className="font-bold bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white rounded-xl shadow-md cursor-pointer"
          >
            File New Ticket
          </Button>
        </div>
      </div>

      {error && <ErrorMessage message={error} onRetry={fetchComplaints} />}

      {/* Summary KPI Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div
          onClick={() => handleFilterChange('status', '')}
          className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
            filters.status === ''
              ? 'bg-indigo-50 dark:bg-indigo-600/15 border-indigo-300 dark:border-indigo-500/40 text-indigo-700 dark:text-indigo-300 font-bold'
              : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider block">Total Filed</span>
          <span className="text-xl font-black text-slate-900 dark:text-slate-100">{stats?.total || complaints.length}</span>
        </div>

        <div
          onClick={() => handleFilterChange('status', 'PENDING')}
          className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
            filters.status === 'PENDING'
              ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-300 dark:border-amber-500/40 text-amber-700 dark:text-amber-300 font-bold'
              : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider block flex items-center gap-1">
            <Clock className="w-3 h-3 text-amber-500" />
            Pending
          </span>
          <span className="text-xl font-black text-slate-900 dark:text-slate-100">{stats?.pending || 0}</span>
        </div>

        <div
          onClick={() => handleFilterChange('status', 'IN_PROGRESS')}
          className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
            filters.status === 'IN_PROGRESS'
              ? 'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-300 dark:border-indigo-500/40 text-indigo-700 dark:text-indigo-300 font-bold'
              : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider block flex items-center gap-1">
            <Play className="w-3 h-3 text-indigo-500" />
            In Progress
          </span>
          <span className="text-xl font-black text-slate-900 dark:text-slate-100">{stats?.inProgress || 0}</span>
        </div>

        <div
          onClick={() => handleFilterChange('status', 'RESOLVED')}
          className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
            filters.status === 'RESOLVED'
              ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300 font-bold'
              : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider block flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
            Resolved
          </span>
          <span className="text-xl font-black text-slate-900 dark:text-slate-100">{stats?.resolved || 0}</span>
        </div>

        <div
          onClick={() => handleFilterChange('status', 'CLOSED')}
          className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
            filters.status === 'CLOSED'
              ? 'bg-slate-100 dark:bg-slate-700/30 border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 font-bold'
              : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider block flex items-center gap-1">
            <Archive className="w-3 h-3 text-slate-400" />
            Closed
          </span>
          <span className="text-xl font-black text-slate-900 dark:text-slate-100">{stats?.closed || 0}</span>
        </div>

        <div
          onClick={() => handleFilterChange('status', 'REOPENED')}
          className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
            filters.status === 'REOPENED'
              ? 'bg-rose-50 dark:bg-rose-500/15 border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-300 font-bold'
              : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider block flex items-center gap-1">
            <RefreshCw className="w-3 h-3 text-rose-500" />
            Reopened
          </span>
          <span className="text-xl font-black text-slate-900 dark:text-slate-100">{stats?.reopened || 0}</span>
        </div>
      </div>

      {/* Search & Filter Controls Panel */}
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 p-4 md:p-5 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            Search & Filters
          </span>

          <div className="flex items-center gap-3">
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="text-xs text-rose-600 dark:text-rose-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
                Clear Filters
              </button>
            )}

            {/* Layout Toggle */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 rounded-xl">
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 smooth-transition cursor-pointer ${
                  viewMode === 'table' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
                title="Table View"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 smooth-transition cursor-pointer ${
                  viewMode === 'grid' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
                title="Grid Cards View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          {/* Text Search */}
          <div className="lg:col-span-4 relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder="Search by ID, title, description..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="w-full text-xs py-2.5 pl-10 pr-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-indigo-500 outline-none smooth-transition"
            />
          </div>

          {/* Status Select */}
          <div className="lg:col-span-2.5">
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="w-full text-xs py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 focus:border-indigo-500 outline-none cursor-pointer smooth-transition"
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
              className="w-full text-xs py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 focus:border-indigo-500 outline-none cursor-pointer smooth-transition"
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
              className="w-full text-xs py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 focus:border-indigo-500 outline-none cursor-pointer smooth-transition"
            >
              <option value="">All Categories</option>
              {dbCategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Complaints List Content */}
      {filteredComplaints.length === 0 ? (
        <EmptyState
          title={hasActiveFilters ? "No matching complaints found" : "No complaints filed"}
          description={
            hasActiveFilters
              ? "Try clearing or adjusting your search keywords or filter dropdowns."
              : user?.role === 'staff'
              ? "All department incident files are currently empty."
              : "You haven't submitted any complaints yet. File your first support ticket above."
          }
          onAction={hasActiveFilters ? resetFilters : () => navigate('/user/create-complaint')}
          actionText={hasActiveFilters ? "Reset Filters" : "File First Complaint"}
        />
      ) : viewMode === 'table' ? (
        /* Desktop Table View */
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-5 font-mono">ID</th>
                <th className="py-3.5 px-5">Complaint Title</th>
                <th className="py-3.5 px-5">Category</th>
                <th className="py-3.5 px-5">Priority</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5">Date Created</th>
                <th className="py-3.5 px-5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs text-slate-700 dark:text-slate-300">
              {filteredComplaints.map((comp) => {
                const formattedDate = new Date(comp.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                });

                return (
                  <tr
                    key={comp.id}
                    onClick={() => navigate(`/user/complaints/${comp.id}`)}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-850/60 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-5 font-mono font-bold text-xs text-indigo-700 dark:text-indigo-400">
                      {comp.id}
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="max-w-xs font-semibold text-slate-900 dark:text-slate-100 truncate">{comp.title}</div>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">By: {comp.createdBy?.name || comp.userName || 'User'}</span>
                    </td>
                    <td className="py-3.5 px-5">
                      <span className="text-xs font-semibold bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-md px-2 py-0.5">
                        {comp.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <PriorityBadge priority={comp.priority} />
                    </td>
                    <td className="py-3.5 px-5">
                      <StatusBadge status={comp.status} />
                    </td>
                    <td className="py-3.5 px-5 text-slate-500 dark:text-slate-400 text-xs font-medium">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                        {formattedDate}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-center" onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/user/complaints/${comp.id}`)}
                        icon={Eye}
                        className="font-bold text-xs bg-white dark:bg-slate-900 hover:bg-indigo-50 dark:hover:bg-indigo-600 text-slate-700 dark:text-slate-300 hover:text-indigo-700 dark:hover:text-white border-slate-200 dark:border-slate-800 cursor-pointer smooth-transition"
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
      ) : (
        /* Grid Card View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredComplaints.map((comp) => (
            <ComplaintCard key={comp.id} complaint={comp} />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyComplaints;
