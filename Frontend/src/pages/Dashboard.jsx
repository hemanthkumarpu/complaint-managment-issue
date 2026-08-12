import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useComplaints } from '../context/ComplaintContext';
import { useAuth } from '../context/AuthContext';
import {
  FileText,
  Clock,
  UserCheck,
  Zap,
  CheckCircle2,
  Archive,
  ArrowRight,
  TrendingUp,
  History,
  Plus,
  RefreshCw,
  FolderOpen
} from 'lucide-react';
import Button from '../components/Button';
import ComplaintCard from '../components/ComplaintCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

const Dashboard = () => {
  const { user } = useAuth();
  const { complaints, stats, loading, error, fetchComplaints } = useComplaints();
  const navigate = useNavigate();

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  // Aggregate recent activities (logs) from all complaints
  const recentActivities = React.useMemo(() => {
    if (!complaints) return [];
    
    // Gather all log events across all complaints
    const allLogs = [];
    complaints.forEach((comp) => {
      if (comp.logs && comp.logs.length > 0) {
        comp.logs.forEach((log) => {
          allLogs.push({
            ...log,
            complaintId: comp.id,
            complaintTitle: comp.title,
          });
        });
      } else {
        // Fallback log entry from complaint creation
        allLogs.push({
          id: `log-${comp.id}-created`,
          date: comp.createdAt || new Date().toISOString(),
          action: `Complaint Created (${comp.status})`,
          actor: comp.createdBy?.name || comp.userName || 'User',
          complaintId: comp.id,
          complaintTitle: comp.title,
        });
      }
    });

    // Sort by date descending, grab first 6
    return allLogs
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 6);
  }, [complaints]);

  if (loading && complaints.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error && complaints.length === 0) {
    return <ErrorMessage message={error} onRetry={fetchComplaints} />;
  }

  // Stat cards definition
  const statCards = [
    {
      label: 'Total Tickets',
      value: stats?.total || complaints.length,
      icon: FileText,
      color: 'border-indigo-500/30 text-indigo-400 bg-indigo-500/10',
      description: 'Submitted complaints'
    },
    {
      label: 'Pending Review',
      value: stats?.pending || 0,
      icon: Clock,
      color: 'border-amber-500/30 text-amber-400 bg-amber-500/10',
      description: 'Awaiting assignment'
    },
    {
      label: 'Assigned Officer',
      value: stats?.assigned || 0,
      icon: UserCheck,
      color: 'border-cyan-500/30 text-cyan-400 bg-cyan-500/10',
      description: 'Assigned to staff'
    },
    {
      label: 'In Progress',
      value: stats?.inProgress || 0,
      icon: Zap,
      color: 'border-indigo-500/30 text-indigo-400 bg-indigo-500/10',
      description: 'Under active resolution'
    },
    {
      label: 'Resolved Issues',
      value: stats?.resolved || 0,
      icon: CheckCircle2,
      color: 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10',
      description: 'Verified solutions'
    },
    {
      label: 'Closed Tickets',
      value: stats?.closed || 0,
      icon: Archive,
      color: 'border-slate-700/50 text-slate-400 bg-slate-800/40',
      description: 'Accepted & archived'
    }
  ];

  return (
    <div className="space-y-8 font-sans page-fade-in pb-12">
      {/* Greetings Header Panel */}
      <div className="glass-panel rounded-3xl p-6 md:p-8 text-slate-100 relative overflow-hidden shadow-2xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Glow backdrop effects */}
        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute left-1/3 top-0 w-32 h-32 bg-cyan-600/10 rounded-full blur-2xl pointer-events-none"></div>
        
        <div className="space-y-2 text-center md:text-left relative z-10">
          <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase">
            {user?.role === 'staff' ? 'Staff Operations Portal' : 'User Issue Portal'}
          </span>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white mt-2">
            Welcome Back, {user?.name || 'User'}!
          </h1>
          <p className="text-xs md:text-sm text-slate-400 max-w-xl">
            You are logged into the Complaint & Issue Management System. Monitor live progress on your tickets or submit a new support request below.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 relative z-10">
          <Button
            variant="outline"
            size="md"
            onClick={fetchComplaints}
            icon={RefreshCw}
            className="font-bold border-slate-800 text-slate-300 hover:bg-slate-800 cursor-pointer"
          >
            Refresh
          </Button>

          {user?.role === 'user' && (
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate('/complaints/create')}
              icon={Plus}
              className="font-bold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-600/30 cursor-pointer smooth-transition"
            >
              Submit Complaint
            </Button>
          )}
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-100 text-sm md:text-base flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-400" />
            Operational & Complaint Metrics
          </h3>
          <Link
            to="/my-complaints"
            className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 group"
          >
            <FolderOpen className="w-3.5 h-3.5" />
            View All ({complaints.length})
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="glass-panel p-4 rounded-2xl border border-slate-800/80 hover:border-indigo-500/40 transition-all duration-300 shadow-xl flex flex-col justify-between h-36 group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{card.label}</span>
                  <div className={`p-2 rounded-xl border ${card.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-2">
                  <span className="text-3xl font-black text-slate-100 tracking-tight leading-none block group-hover:text-indigo-400 transition-colors">
                    {card.value}
                  </span>
                  <span className="text-[10px] text-slate-500 font-medium mt-1 block leading-tight">{card.description}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: My Recent Complaints */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-100 text-sm md:text-base flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-400" />
              {user?.role === 'staff' ? 'Assigned & Recent Tickets' : 'My Recent Complaints'}
            </h3>
            <Link
              to="/my-complaints"
              className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-0.5 group"
            >
              See all complaints
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {complaints.length === 0 ? (
            <div className="glass-panel p-8 rounded-2xl border border-slate-800 text-center text-slate-400 text-sm space-y-3">
              <p>No complaints submitted yet.</p>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/complaints/create')}
                icon={Plus}
                className="font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md mx-auto"
              >
                Submit Your First Ticket
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {complaints.slice(0, 4).map((comp) => (
                <ComplaintCard key={comp.id} complaint={comp} />
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Operational Timeline Logs */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="font-bold text-slate-100 text-sm md:text-base flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-400" />
            Recent Activity Logs
          </h3>

          <div className="glass-panel rounded-2xl border border-slate-800/80 p-5 space-y-4 shadow-xl">
            {recentActivities.length === 0 ? (
              <p className="text-xs text-slate-500 italic text-center py-4">No activity logs recorded yet.</p>
            ) : (
              <div className="relative border-l border-slate-800 pl-4 ml-2 space-y-4">
                {recentActivities.map((act, index) => (
                  <div key={act.id || index} className="relative group text-xs">
                    {/* Circle bullet indicator */}
                    <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-slate-700 border-2 border-slate-900 group-hover:bg-indigo-400 group-hover:border-indigo-500 transition-colors"></div>
                    
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-200">{act.action}</span>
                        <span className="text-[10px] text-slate-500 font-semibold whitespace-nowrap">
                          {new Date(act.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      
                      <p className="text-slate-400">
                        Ticket:{' '}
                        <Link to={`/complaints/${act.complaintId}`} className="font-mono font-bold text-indigo-400 hover:underline">
                          {act.complaintId}
                        </Link>{' '}
                        - {act.complaintTitle}
                      </p>
                      
                      {act.actor && (
                        <p className="text-[10px] text-slate-500">
                          By: <strong className="text-slate-300 font-semibold">{act.actor}</strong>
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
