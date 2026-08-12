import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import DashboardCard from '../components/DashboardCard';
import ChartCard from '../components/ChartCard';
import {
  ClipboardList,
  Clock,
  UserCheck,
  Play,
  CheckCircle2,
  Archive,
  RefreshCw,
  Flame,
  AlertTriangle,
  RotateCcw
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  AreaChart,
  Area
} from 'recharts';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.complaints.getAdminStats();
      setStats(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch admin stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 p-6 space-y-6 page-fade-in">
        {/* KPI Cards Skeletons */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-900/50 border border-slate-800/40 rounded-xl animate-pulse" />
          ))}
        </div>
        {/* Chart Skeletons */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-[380px] bg-slate-900/50 border border-slate-800/40 rounded-xl animate-pulse" />
          <div className="h-[380px] bg-slate-900/50 border border-slate-800/40 rounded-xl animate-pulse" />
        </div>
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
          onClick={fetchStats}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-slate-100 rounded-lg text-sm font-semibold smooth-transition shadow-lg"
        >
          <RotateCcw className="h-4 w-4" />
          Retry Load
        </button>
      </div>
    );
  }

  // Color constants for charts
  const COLORS = ['#aa3bff', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#6366f1', '#ec4899', '#3b82f6'];
  const STATUS_COLORS = {
    PENDING: '#f59e0b',
    ASSIGNED: '#06b6d4',
    IN_PROGRESS: '#6366f1',
    RESOLVED: '#10b981',
    CLOSED: '#64748b',
    REOPENED: '#f43f5e'
  };

  const statusChartData = Object.keys(stats.byStatus).map(status => ({
    name: status.replace('_', ' '),
    count: stats.byStatus[status],
    fill: STATUS_COLORS[status] || '#a855f7'
  }));

  const priorityChartData = Object.keys(stats.byPriority).map(priority => ({
    name: priority,
    count: stats.byPriority[priority]
  }));

  return (
    <div className="flex-1 p-6 space-y-6 page-fade-in">
      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard
          title="Total Complaints"
          value={stats.total}
          icon={ClipboardList}
          color="primary"
        />
        <DashboardCard
          title="Pending"
          value={stats.pending}
          icon={Clock}
          color="warning"
        />
        <DashboardCard
          title="Assigned"
          value={stats.assigned}
          icon={UserCheck}
          color="info"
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
        <DashboardCard
          title="Closed"
          value={stats.closed}
          icon={Archive}
          color="primary"
        />
        <DashboardCard
          title="Reopened"
          value={stats.reopened}
          icon={RefreshCw}
          color="violet"
        />
        <DashboardCard
          title="Critical Alerts"
          value={stats.critical}
          icon={Flame}
          color="danger"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Complaints Over Time */}
        <ChartCard title="Complaint Load Trend" subtitle="Daily ticket counts filed over the past week">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stats.overTime} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorComplaints" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#aa3bff" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#aa3bff" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2240" />
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
              <Tooltip
                contentStyle={{ backgroundColor: '#090a1f', borderColor: '#1f2240', borderRadius: '8px' }}
                labelStyle={{ color: '#94a3b8', fontSize: '11px', fontWeight: 'bold' }}
                itemStyle={{ color: '#aa3bff', fontSize: '12px' }}
              />
              <Area type="monotone" dataKey="complaints" name="Complaints Filed" stroke="#aa3bff" strokeWidth={2} fillOpacity={1} fill="url(#colorComplaints)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Complaints by Status */}
        <ChartCard title="Complaints by Current Status" subtitle="Breakdown of tickets in the workflow pipeline">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={statusChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2240" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
              <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
              <Tooltip
                contentStyle={{ backgroundColor: '#090a1f', borderColor: '#1f2240', borderRadius: '8px' }}
                itemStyle={{ fontSize: '12px' }}
                labelStyle={{ color: '#94a3b8', fontSize: '11px' }}
              />
              <Bar dataKey="count" name="Tickets" radius={[4, 4, 0, 0]}>
                {statusChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Complaints by Category */}
        <ChartCard title="Complaints by Category" subtitle="Distribution of issues across different departments">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={stats.byCategory}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={4}
                dataKey="value"
                nameKey="name"
              >
                {stats.byCategory.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: '#090a1f', borderColor: '#1f2240', borderRadius: '8px' }}
                itemStyle={{ fontSize: '12px' }}
              />
              <Legend
                verticalAlign="bottom"
                height={36}
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Complaints by Priority */}
        <ChartCard title="Complaints by Priority Level" subtitle="Assigned urgency breakdown for issues">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={priorityChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2240" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
              <Tooltip
                contentStyle={{ backgroundColor: '#090a1f', borderColor: '#1f2240', borderRadius: '8px' }}
                labelStyle={{ color: '#94a3b8', fontSize: '11px' }}
                itemStyle={{ color: '#6366f1', fontSize: '12px' }}
              />
              <Bar dataKey="count" name="Tickets" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
};

export default AdminDashboard;
