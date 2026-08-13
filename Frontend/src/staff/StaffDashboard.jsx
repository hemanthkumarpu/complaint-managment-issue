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
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const staffId = user.id || user._id;
      const statsData = await api.complaints.getStaffStats(staffId);
      setStats(statsData);

      const complaintsData = await api.complaints.getAll({
        staffId,
        page: 1,
        limit: 5,
        sortBy: 'updatedAt',
        sortOrder: 'desc'
      });
      setRecentComplaints(complaintsData.complaints || []);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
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
      <div className="flex-1 p-6 space-y-6 page-fade-in font-sans">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl animate-pulse" />
          ))}
        </div>
        <div className="h-96 bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="flex-1 p-6 flex flex-col items-center justify-center min-h-[50vh] gap-4 font-sans">
        <div className="p-3.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <p className="text-slate-600 dark:text-slate-300 font-medium">{error || 'Unable to load workstation data'}</p>
        <button
          onClick={loadDashboardData}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider smooth-transition cursor-pointer shadow-md"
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
      render: (row) => <span className="font-mono font-bold text-indigo-700 dark:text-indigo-400">{row.id}</span>,
    },
    {
      header: 'Complaint Title',
      accessor: 'title',
      render: (row) => (
        <div className="max-w-xs truncate">
          <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">{row.title}</p>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider">{row.category}</span>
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
        <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400 text-xs">
          <Calendar className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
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
              className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold smooth-transition cursor-pointer shadow-xs"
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
              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold smooth-transition cursor-pointer shadow-xs"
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
            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 smooth-transition cursor-pointer"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        );
      },
    },
  ];

  return (
    <div className="flex-1 space-y-6 page-fade-in font-sans pb-12">
      {/* Welcome Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Staff Workstation</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Welcome back, {user?.name}. You have <span className="font-bold text-indigo-600 dark:text-indigo-400">{stats.pendingAccept} pending</span> tasks awaiting response.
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
      <div className="bg-white dark:bg-[#111827] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            Active Assignments
          </h3>
          <button
            onClick={() => navigate('/staff/complaints')}
            className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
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
