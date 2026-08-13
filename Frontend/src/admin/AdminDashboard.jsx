import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useTheme } from '../context/ThemeContext';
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
  const { isDark } = useTheme();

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
      <div className="flex-1 p-6 space-y-6 page-fade-in font-sans">
        {/* KPI Cards Skeletons */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl animate-pulse" />
          ))}
        </div>
        {/* Chart Skeletons */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-[380px] bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl animate-pulse" />
          <div className="h-[380px] bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="flex-1 p-6 flex flex-col items-center justify-center min-h-[50vh] gap-4 font-sans">
        <div className="p-3.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <p className="text-slate-600 dark:text-slate-300 font-medium">{error || 'Unable to load statistics'}</p>
        <button
          onClick={fetchStats}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider smooth-transition shadow-md cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          Retry Load
        </button>
      </div>
    );
  }

  // Refined harmonious color palette for charts (No blinding bright colors)
  const COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#64748b', '#06b6d4'];
  const STATUS_COLORS = {
    PENDING: '#f59e0b',
    ASSIGNED: '#0ea5e9',
    IN_PROGRESS: '#6366f1',
    RESOLVED: '#10b981',
    CLOSED: '#64748b',
    REOPENED: '#f43f5e'
  };

  const statusChartData = Object.keys(stats.byStatus || {}).map((status) => ({
    name: status.replace('_', ' '),
    count: stats.byStatus[status],
    fill: STATUS_COLORS[status] || '#6366f1'
  }));

  const priorityChartData = Object.keys(stats.byPriority || {}).map((priority) => ({
    name: priority,
    count: stats.byPriority[priority]
  }));

  const gridColor = isDark ? '#1e293b' : '#f1f5f9';
  const axisColor = isDark ? '#94a3b8' : '#64748b';
  const tooltipBg = isDark ? '#111827' : '#ffffff';
  const tooltipBorder = isDark ? '#1e293b' : '#e2e8f0';
  const tooltipText = isDark ? '#f8fafc' : '#0f172a';

  return (
    <div className="flex-1 space-y-6 page-fade-in font-sans pb-12">
      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard
          title="Total Complaints"
          value={stats.total}
          icon={ClipboardList}
          color="primary"
        />
        <DashboardCard
          title="Pending Review"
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
          title="Resolved Issues"
          value={stats.resolved}
          icon={CheckCircle2}
          color="success"
        />
        <DashboardCard
          title="Closed Archive"
          value={stats.closed}
          icon={Archive}
          color="primary"
        />
        <DashboardCard
          title="Reopened Cases"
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
            <AreaChart data={stats.overTime || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorComplaints" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="date" stroke={axisColor} fontSize={11} />
              <YAxis stroke={axisColor} fontSize={11} allowDecimals={false} />
              <Tooltip
                contentStyle={{ backgroundColor: tooltipBg, borderColor: tooltipBorder, borderRadius: '12px', color: tooltipText, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                labelStyle={{ color: axisColor, fontSize: '11px', fontWeight: 'bold' }}
                itemStyle={{ color: '#6366f1', fontSize: '12px' }}
              />
              <Area type="monotone" dataKey="complaints" name="Complaints Filed" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorComplaints)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Complaints by Status */}
        <ChartCard title="Complaints by Status Pipeline" subtitle="Breakdown of tickets in the workflow pipeline">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={statusChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="name" stroke={axisColor} fontSize={10} />
              <YAxis stroke={axisColor} fontSize={11} allowDecimals={false} />
              <Tooltip
                contentStyle={{ backgroundColor: tooltipBg, borderColor: tooltipBorder, borderRadius: '12px', color: tooltipText, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                itemStyle={{ fontSize: '12px' }}
                labelStyle={{ color: axisColor, fontSize: '11px' }}
              />
              <Bar dataKey="count" name="Tickets" radius={[6, 6, 0, 0]}>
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
                data={stats.byCategory || []}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={4}
                dataKey="value"
                nameKey="name"
              >
                {(stats.byCategory || []).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: tooltipBg, borderColor: tooltipBorder, borderRadius: '12px', color: tooltipText, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                itemStyle={{ fontSize: '12px' }}
              />
              <Legend
                verticalAlign="bottom"
                height={36}
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: '11px', color: axisColor }}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Complaints by Priority */}
        <ChartCard title="Complaints by Priority Level" subtitle="Assigned urgency breakdown for issues">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={priorityChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="name" stroke={axisColor} fontSize={11} />
              <YAxis stroke={axisColor} fontSize={11} allowDecimals={false} />
              <Tooltip
                contentStyle={{ backgroundColor: tooltipBg, borderColor: tooltipBorder, borderRadius: '12px', color: tooltipText, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                labelStyle={{ color: axisColor, fontSize: '11px' }}
                itemStyle={{ color: '#6366f1', fontSize: '12px' }}
              />
              <Bar dataKey="count" name="Tickets" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
};

export default AdminDashboard;
