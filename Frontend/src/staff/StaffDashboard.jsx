import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import DashboardCard from '../components/DashboardCard';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import { ClipboardList, Clock, Play, CheckCircle2, Calendar, AlertTriangle, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const StaffDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [stats, setStats] = useState(null);
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      // Load staff-specific statistics
      const statsData = await api.complaints.getStaffStats(user.id);
      setStats(statsData);

      // Load recent assigned complaints
      const complaintsData = await api.complaints.getAll({
        staffId: user.id,
        page: 1,
        limit: 5,
        sortBy: 'updatedAt',
        sortOrder: 'desc'
      });
      setRecentComplaints(complaintsData.complaints);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const handleQuickStatusUpdate = async (complaintId, nextStatus, notes) => {
    try {
      await api.complaints.updateStatus(complaintId, nextStatus, user, notes);
      loadDashboardData();
    } catch (err) {
      alert(err.message || 'Failed to update status');
    }
  };

  if (loading) {
    return (
      <div className="flex-1 p-6 space-y-6 page-fade-in">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-900/50 border border-slate-800/40 rounded-xl animate-pulse" />
          ))}
        </div>
        <div className="h-96 bg-slate-900/50 border border-slate-800/40 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 p-6 flex flex-col items-center justify-center gap-4">
        <div className="p-3.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <p className="text-slate-350 font-medium">{error}</p>
        <button
          onClick={loadDashboardData}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-slate-100 rounded-lg text-sm font-semibold smooth-transition"
        >
          Reload Dashboard
        </button>
      </div>
    );
  }

  // Columns for Recent Tasks Table
  const columns = [
    {
      header: 'ID',
      accessor: 'id',
      render: (row) => <span className="font-mono font-bold text-indigo-400">{row.id}</span>,
    },
    {
      header: 'Complaint Title',
      accessor: 'title',
      render: (row) => (
        <div className="max-w-xs truncate">
          <p className="font-semibold text-slate-200 truncate">{row.title}</p>
          <span className="text-[10px] text-slate-500 uppercase tracking-wider">{row.category}</span>
        </div>
      ),
    },
    {
      header: 'Priority',
      accessor: 'priority',
      render: (row) => <PriorityBadge priority={row.priority} />,
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: 'Assigned Date',
      accessor: 'updatedAt',
      render: (row) => (
        <div className="flex items-center gap-1 text-slate-400 text-xs">
          <Calendar className="h-3.5 w-3.5 text-slate-500" />
          <span>{new Date(row.updatedAt).toLocaleDateString()}</span>
        </div>
      ),
    },
    {
      header: 'Quick Action',
      accessor: 'action',
      render: (row) => {
        if (row.status === 'ASSIGNED') {
          return (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleQuickStatusUpdate(row.id, 'IN_PROGRESS', 'Accepted and Work Started');
              }}
              className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs font-semibold smooth-transition shadow-md shadow-indigo-650/10"
            >
              Accept & Start
            </button>
          );
        }
        if (row.status === 'IN_PROGRESS') {
          return (
            <button
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/staff/complaints/${row.id}`);
              }}
              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-semibold smooth-transition shadow-md shadow-emerald-650/10"
            >
              Complete Work
            </button>
          );
        }
        return (
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/staff/complaints/${row.id}`);
            }}
            className="p-1 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 smooth-transition"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        );
      },
    },
  ];

  return (
    <div className="flex-1 p-6 space-y-6 page-fade-in">
      {/* Welcome Header */}
      <div className="border-b border-slate-850 pb-4">
        <h2 className="text-xl font-bold tracking-wide text-slate-100">Staff Workstation</h2>
        <p className="text-xs text-slate-400 mt-1">
          Welcome back, {user.name}. You have <span className="font-semibold text-indigo-400">{stats.pendingAccept} pending</span> tasks awaiting response.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard
          title="Total Assigned"
          value={stats.totalAssigned}
          icon={ClipboardList}
          color="primary"
        />
        <DashboardCard
          title="Pending Accept"
          value={stats.pendingAccept}
          icon={Clock}
          color="warning"
        />
        <DashboardCard
          title="In Progress"
          value={stats.inProgress}
          icon={Play}
          color="violet"
        />
        <DashboardCard
          title="Resolved"
          value={stats.resolved}
          icon={CheckCircle2}
          color="success"
        />
      </div>

      {/* Recent Assigned Jobs table */}
      <div className="glass-panel p-6 rounded-xl border border-slate-800/40 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-850 pb-3">
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
            Active Assignments
          </h3>
          <button
            onClick={() => navigate('/staff/complaints')}
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 hover:underline"
          >
            View All Tasks
          </button>
        </div>
        
        <DataTable
          columns={columns}
          data={recentComplaints}
          loading={loading}
          emptyMessage="No active complaints are currently assigned to you."
          onRowClick={(row) => navigate(`/staff/complaints/${row.id}`)}
        />
      </div>
    </div>
  );
};

export default StaffDashboard;
