import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useComplaints } from '../context/ComplaintContext';
import { useAuth } from '../context/AuthContext';
import {
  FileText,
  Clock,
  UserCheck,
  Zap,
  CheckCircle,
  Archive,
  ArrowRight,
  TrendingUp,
  History,
  Plus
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
      if (comp.logs) {
        comp.logs.forEach((log) => {
          allLogs.push({
            ...log,
            complaintId: comp.id,
            complaintTitle: comp.title,
          });
        });
      }
    });

    // Sort by date descending, grab first 5
    return allLogs
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);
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

  // Cards definitions
  const statCards = [
    {
      label: 'Total Complaints',
      value: stats.total,
      icon: FileText,
      color: 'bg-primary-50 text-primary-600 border-primary-100',
      description: 'Submitted tickets'
    },
    {
      label: 'Pending Review',
      value: stats.pending,
      icon: Clock,
      color: 'bg-amber-50 text-amber-600 border-amber-100',
      description: 'Awaiting triage'
    },
    {
      label: 'Assigned Staff',
      value: stats.assigned,
      icon: UserCheck,
      color: 'bg-indigo-50 text-indigo-600 border-indigo-100',
      description: 'Assigned to officers'
    },
    {
      label: 'In Progress',
      value: stats.inProgress,
      icon: Zap,
      color: 'bg-blue-50 text-blue-600 border-blue-100',
      description: 'Actively resolving'
    },
    {
      label: 'Resolved Issues',
      value: stats.resolved,
      icon: CheckCircle,
      color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      description: 'Verified resolution'
    },
    {
      label: 'Closed Archive',
      value: stats.closed,
      icon: Archive,
      color: 'bg-slate-100 text-slate-600 border-slate-200',
      description: 'Accepted & archived'
    }
  ];

  return (
    <div className="space-y-8 font-sans">
      {/* Greetings Header Panel */}
      <div className="bg-gradient-to-r from-primary-900 to-indigo-900 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-xl shadow-slate-100 flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Decorative elements */}
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/5 rounded-full blur-2xl"></div>
        <div className="absolute right-1/3 top-0 w-24 h-24 bg-white/5 rounded-full blur-xl"></div>
        
        <div className="space-y-2 text-center md:text-left relative z-10">
          <span className="bg-white/10 px-3 py-1 rounded-full text-xs font-semibold tracking-wider text-primary-200 border border-white/10">
            {user?.role === 'staff' ? 'Staff Portal' : 'Student Workspace'}
          </span>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight mt-2">
            Welcome Back, {user?.name}!
          </h1>
          <p className="text-sm text-primary-200 max-w-xl">
            You are logged in as a <span className="font-bold text-white capitalize">{user?.role}</span>. Here is the operational summary of your issue tickets.
          </p>
        </div>

        {user?.role === 'user' && (
          <div className="relative z-10 shrink-0">
            <Button
              variant="success"
              size="lg"
              onClick={() => navigate('/complaints/create')}
              icon={Plus}
              className="font-bold hover:scale-105 transition-all shadow-lg shadow-emerald-950/20"
            >
              Submit Complaint
            </Button>
          </div>
        )}
      </div>

      {/* Metrics Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary-600" />
            Performance & Ticket Metrics
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className={`bg-white p-5 rounded-2xl border transition-all duration-300 hover:shadow-md ${card.color} flex flex-col justify-between h-36`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{card.label}</span>
                  <div className="p-2 bg-white rounded-xl shadow-xs">
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <div className="mt-2">
                  <span className="text-3xl font-black text-slate-800 tracking-tight leading-none block">
                    {card.value}
                  </span>
                  <span className="text-[10px] text-slate-400 font-semibold mt-1 block leading-tight">{card.description}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dynamic Content Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Recent Complaints List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary-600" />
              {user?.role === 'staff' ? 'Assigned & Recent Tickets' : 'My Recent Complaints'}
            </h3>
            <Link
              to="/my-complaints"
              className="text-xs font-bold text-primary-600 hover:text-primary-850 flex items-center gap-0.5 group"
            >
              See all
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {complaints.length === 0 ? (
            <div className="p-8 bg-white rounded-2xl border border-slate-100 text-center text-slate-400 text-sm">
              No complaints filed yet. Click "Submit Complaint" to get started.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {complaints.slice(0, 4).map((comp) => (
                <ComplaintCard key={comp.id} complaint={comp} />
              ))}
            </div>
          )}
        </div>

        {/* Right: Operational Activity Logs Timeline */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
            <History className="w-5 h-5 text-primary-600" />
            Operational Activity
          </h3>

          <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-5">
            {recentActivities.length === 0 ? (
              <p className="text-xs text-slate-400 italic text-center py-4">No recent activity logs available.</p>
            ) : (
              <div className="relative border-l border-slate-100 pl-4 ml-2.5 space-y-5">
                {recentActivities.map((act) => (
                  <div key={act.id} className="relative group text-xs">
                    {/* Circle Bullet indicator */}
                    <div className="absolute -left-[22.5px] top-1 w-2.5 h-2.5 rounded-full bg-slate-200 border-2 border-white group-hover:bg-primary-500 transition-colors"></div>
                    
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-700">{act.action}</span>
                        <span className="text-[10px] text-slate-400 font-semibold whitespace-nowrap">
                          {new Date(act.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      
                      <p className="text-slate-500">
                        Ticket:{' '}
                        <Link to={`/complaints/${act.complaintId}`} className="font-mono font-bold text-primary-600 hover:underline">
                          {act.complaintId}
                        </Link>{' '}
                        - {act.complaintTitle}
                      </p>
                      
                      {act.actor && (
                        <p className="text-[10px] text-slate-400">
                          By: <strong className="text-slate-600 font-semibold">{act.actor}</strong>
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
