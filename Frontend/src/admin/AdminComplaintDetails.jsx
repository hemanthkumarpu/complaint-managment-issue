import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import AssignmentModal from '../components/AssignmentModal';
import ConfirmationModal from '../components/ConfirmationModal';
import {
  Calendar,
  User,
  UserCheck,
  Tag,
  Clock,
  ArrowLeft,
  MessageSquare,
  History,
  CheckCircle2,
  AlertTriangle,
  FolderOpen,
  Send,
  XCircle,
  RotateCcw
} from 'lucide-react';

export const AdminComplaintDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const comments = complaint?.comments || [];
  const activityLog = complaint?.activityLog || [];
  
  // Comment & Modals State
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  
  // Status action states
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState({ type: '', title: '', message: '' });

  const loadComplaint = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.complaints.getById(id);
      setComplaint(data);
    } catch (err) {
      setError(err.message || 'Failed to load complaint details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaint();
  }, [id]);

  const handlePriorityChange = async (e) => {
    const priority = e.target.value;
    try {
      const updated = await api.complaints.updatePriority(id, priority, currentUser);
      setComplaint(updated);
    } catch (err) {
      alert(err.message || 'Failed to update priority');
    }
  };

  const handleAssign = async (staffId) => {
    try {
      const updated = await api.complaints.assign(id, staffId, currentUser);
      setComplaint(updated);
      setIsAssignOpen(false);
    } catch (err) {
      alert(err.message || 'Failed to assign staff');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmittingComment(true);
    try {
      const updated = await api.complaints.addComment(id, newComment, currentUser);
      setComplaint(updated);
      setNewComment('');
    } catch (err) {
      alert(err.message || 'Failed to submit comment');
    } finally {
      setSubmittingComment(false);
    }
  };

  const executeStatusChange = async () => {
    try {
      let updated;
      if (confirmAction.type === 'CLOSE') {
        updated = await api.complaints.updateStatus(id, 'CLOSED', currentUser, 'Closed by Administrator');
      } else if (confirmAction.type === 'REOPEN') {
        updated = await api.complaints.updateStatus(id, 'REOPENED', currentUser, 'Reopened by Administrator');
      }
      setComplaint(updated);
    } catch (err) {
      alert(err.message || 'Failed to update status');
    }
  };

  const triggerClose = () => {
    setConfirmAction({
      type: 'CLOSE',
      title: 'Close Complaint?',
      message: 'This complaint will be marked as CLOSED, signaling the issue is resolved and verified by the creator.'
    });
    setIsConfirmOpen(true);
  };

  const triggerReopen = () => {
    setConfirmAction({
      type: 'REOPEN',
      title: 'Reopen Complaint?',
      message: 'This complaint will be set back to REOPENED. The assigned staff member will be alerted.'
    });
    setIsConfirmOpen(true);
  };

  if (loading) {
    return (
      <div className="flex-1 p-6 space-y-6 font-sans">
        <div className="h-6 w-32 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-[500px] bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl animate-pulse" />
          <div className="h-[400px] bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="flex-1 p-6 flex flex-col items-center justify-center min-h-[50vh] gap-4 font-sans">
        <div className="p-3.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <p className="text-slate-600 dark:text-slate-300 font-medium">{error || 'Complaint not found'}</p>
        <button
          onClick={() => navigate('/admin/complaints')}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider smooth-transition shadow-md cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to List
        </button>
      </div>
    );
  }

  // Stepper helper
  const steps = ['PENDING', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED'];
  const currentStepIndex = steps.indexOf(complaint.status);

  return (
    <div className="flex-1 space-y-6 page-fade-in font-sans pb-12">
      {/* Header back button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <button
          onClick={() => navigate('/admin/complaints')}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 smooth-transition w-fit cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Repository
        </button>
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold font-mono text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-slate-900 px-2 py-0.5 rounded-md border border-indigo-200 dark:border-slate-800">{complaint.id}</span>
          <StatusBadge status={complaint.status} />
          <PriorityBadge priority={complaint.priority} />
        </div>
      </div>

      {/* Visual Workflow Stepper */}
      <div className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <span className="text-xs uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400">
            Resolution Pipeline
          </span>
          <div className="flex items-center w-full md:w-auto max-w-xl flex-1 px-4">
            {steps.map((step, idx) => {
              const isActive = steps.indexOf(complaint.status) >= idx || complaint.status === 'CLOSED';
              const isCurrent = complaint.status === step;
              return (
                <React.Fragment key={step}>
                  <div className="flex flex-col items-center relative z-10">
                    <div
                      className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold border smooth-transition ${
                        isCurrent
                          ? 'bg-indigo-600 border-indigo-500 text-white ring-4 ring-indigo-500/20 scale-110'
                          : isActive
                          ? 'bg-emerald-600 dark:bg-emerald-700 border-emerald-500 text-white'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <span
                      className={`text-[9px] uppercase font-bold tracking-wider mt-2 absolute top-7 whitespace-nowrap ${
                        isCurrent ? 'text-indigo-600 dark:text-indigo-400' : isActive ? 'text-slate-700 dark:text-slate-300' : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {step.replace('_', ' ')}
                    </span>
                  </div>
                  {idx < steps.length - 1 && (
                    <div
                      className={`flex-1 h-0.5 smooth-transition ${
                        steps.indexOf(complaint.status) > idx || complaint.status === 'CLOSED'
                          ? 'bg-emerald-500'
                          : 'bg-slate-200 dark:bg-slate-800'
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {/* Primary Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
        {/* Left Hand: Body & Resolution Proof & Comments */}
        <div className="lg:col-span-2 space-y-6">
          {/* Complaint Core Details */}
          <div className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
                {complaint.title}
              </h2>
            </div>
            
            <p className="text-xs md:text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 p-4 rounded-xl">
              {complaint.description}
            </p>

            {/* Resolution Note Section */}
            {complaint.resolutionDetails && (
              <div className="p-5 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 rounded-2xl space-y-3">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="text-sm font-bold tracking-wide">Resolution Documented</span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 bg-white/80 dark:bg-slate-950/60 p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-500/20 leading-relaxed">
                  {complaint.resolutionDetails.note}
                </p>
                {complaint.resolutionDetails.proofUrl && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Attached Resolution Proof
                    </span>
                    <div className="max-w-md rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                      <img
                        src={complaint.resolutionDetails.proofUrl}
                        alt="Resolution Proof"
                        className="w-full h-auto max-h-60 object-cover"
                      />
                    </div>
                  </div>
                )}
                <p className="text-[10px] text-slate-500 font-medium italic">
                  Resolved on: {new Date(complaint.resolutionDetails.resolvedAt).toLocaleString()}
                </p>
              </div>
            )}
          </div>

          {/* Comments Section */}
          <div className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <MessageSquare className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Discussion Thread</h3>
            </div>

            {/* Messages Thread */}
            <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-2 text-xs">
              {comments.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400 dark:text-slate-500 italic">
                  No comments posted yet.
                </div>
              ) : (
                comments.map((comm) => {
                  const isAdmin = comm.sender?.role === 'ADMIN';
                  const isStaff = comm.sender?.role === 'STAFF';
                  
                  return (
                    <div
                      key={comm.id}
                      className={`flex flex-col p-3 rounded-2xl border max-w-[85%] space-y-1 ${
                        isAdmin
                          ? 'ml-auto bg-indigo-50 dark:bg-indigo-600/15 border-indigo-200 dark:border-indigo-500/25 text-right'
                          : isStaff
                          ? 'mr-auto bg-emerald-50 dark:bg-emerald-600/15 border-emerald-200 dark:border-emerald-500/25'
                          : 'mr-auto bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 dark:text-slate-500 font-bold justify-between">
                        <span className={isAdmin ? 'text-indigo-700 dark:text-indigo-400' : isStaff ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-400'}>
                          {comm.sender?.name} ({comm.sender?.role})
                        </span>
                        <span>
                          {new Date(comm.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-800 dark:text-slate-200 text-left leading-relaxed">{comm.text}</p>
                    </div>
                  );
                })
              )}
            </div>

            {/* Submit Comment Input */}
            <form onSubmit={handleAddComment} className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Post a message to this ticket..."
                className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 smooth-transition"
              />
              <button
                type="submit"
                disabled={submittingComment || !newComment.trim()}
                className="p-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl shadow-xs smooth-transition cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Right Hand: Ticket Controls & Activity Log */}
        <div className="space-y-6">
          {/* Metadata Controls Panel */}
          <div className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2.5">
              Ticket Controls
            </h3>

            {/* Change Priority */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Urgency Level
              </label>
              <select
                value={complaint.priority}
                onChange={handlePriorityChange}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>

            {/* Staff Assignment */}
            <div className="space-y-2 pt-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Responsible Staff
              </span>
              {complaint.assignedStaff ? (
                <div className="p-3 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-slate-800 dark:text-slate-200">
                    <UserCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="font-semibold">{complaint.assignedStaff.name}</span>
                  </div>
                  <button
                    onClick={() => setIsAssignOpen(true)}
                    className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold uppercase hover:underline cursor-pointer"
                  >
                    Reassign
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setIsAssignOpen(true)}
                  className="w-full py-2.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-600/10 dark:hover:bg-indigo-600/20 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20 rounded-xl text-xs font-bold uppercase smooth-transition cursor-pointer"
                >
                  Assign Staff
                </button>
              )}
            </div>

            {/* Close/Reopen Buttons */}
            {(complaint.status === 'RESOLVED' || complaint.status === 'CLOSED') && (
              <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  Workflow Action
                </span>
                <div className="flex gap-2">
                  {complaint.status === 'RESOLVED' && (
                    <button
                      onClick={triggerClose}
                      className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold uppercase smooth-transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Close Ticket
                    </button>
                  )}
                  <button
                    onClick={triggerReopen}
                    className="flex-1 py-2.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-600/10 dark:hover:bg-rose-600/20 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/25 rounded-xl text-xs font-bold uppercase smooth-transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reopen Ticket
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Ticket Information */}
          <div className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3.5 text-xs">
            <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2.5 mb-1">
              Ticket Info
            </h3>
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5"><FolderOpen className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />Category:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{complaint.category}</span>
            </div>
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5"><User className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />Created By:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{complaint.createdBy?.name || 'Unknown'}</span>
            </div>
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />Filed Date:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {new Date(complaint.createdAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />Last Update:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {new Date(complaint.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>

          {/* Activity Log Timeline */}
          <div className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
              <History className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Audit Trail
              </h3>
            </div>
            <div className="space-y-4 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
              {activityLog.map((log) => (
                <div key={log.id} className="flex gap-3 items-start relative pl-1.5">
                  <div className="h-3.5 w-3.5 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 flex items-center justify-center mt-1 z-10 shadow-xs">
                    <div className="h-1.5 w-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-xs text-slate-800 dark:text-slate-200 font-semibold leading-snug">{log.details}</p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                      By {log.performedBy?.name || 'System'} ({log.performedBy?.role || 'SYSTEM'}) •{' '}
                      {new Date(log.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Assignment Modal Overlay */}
      <AssignmentModal
        isOpen={isAssignOpen}
        onClose={() => setIsAssignOpen(false)}
        onAssign={handleAssign}
        complaintId={complaint.id}
      />

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={executeStatusChange}
        title={confirmAction.title}
        message={confirmAction.message}
        type={confirmAction.type === 'CLOSE' ? 'success' : 'warning'}
        confirmText={confirmAction.type === 'CLOSE' ? 'Close Complaint' : 'Reopen'}
      />
    </div>
  );
};

export default AdminComplaintDetails;
