import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useComplaints } from '../context/ComplaintContext';
import { useAuth } from '../context/AuthContext';
import {
  ChevronLeft,
  Calendar,
  MapPin,
  Tag,
  Paperclip,
  CheckCircle,
  XCircle,
  MessageSquare,
  History,
  Send,
  UserCheck,
  Zap,
  Play,
  RotateCcw,
  Sparkles,
  User
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import Modal from '../components/Modal';

const ComplaintDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const {
    currentComplaint,
    loading,
    error,
    fetchComplaintDetails,
    addComplaintComment,
    assignToSelf,
    startWorkOnComplaint,
    resolveComplaintItem,
    acceptComplaintResolution,
    rejectComplaintResolution
  } = useComplaints();

  const [commentText, setCommentText] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  
  // Resolve Action State
  const [isResolveModalOpen, setIsResolveModalOpen] = useState(false);
  const [resolutionNote, setResolutionNote] = useState('');
  const [resolveLoading, setResolveLoading] = useState(false);

  // Reject/Reopen Action State
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectLoading, setRejectLoading] = useState(false);

  useEffect(() => {
    fetchComplaintDetails(id);
  }, [id]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setCommentLoading(true);
    try {
      await addComplaintComment(currentComplaint.id, commentText);
      setCommentText('');
    } catch (err) {
      console.error(err);
    } finally {
      setCommentLoading(false);
    }
  };

  const handleAssign = async () => {
    try {
      await assignToSelf(currentComplaint.id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleStartWork = async () => {
    try {
      await startWorkOnComplaint(currentComplaint.id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleResolveSubmit = async (e) => {
    e.preventDefault();
    if (!resolutionNote.trim()) return;

    setResolveLoading(true);
    try {
      await resolveComplaintItem(currentComplaint.id, resolutionNote);
      setIsResolveModalOpen(false);
      setResolutionNote('');
    } catch (err) {
      console.error(err);
    } finally {
      setResolveLoading(false);
    }
  };

  const handleAccept = async () => {
    if (window.confirm('Are you sure you want to accept this resolution and close the ticket?')) {
      try {
        await acceptComplaintResolution(currentComplaint.id);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectReason.trim()) return;

    setRejectLoading(true);
    try {
      await rejectComplaintResolution(currentComplaint.id, rejectReason);
      setIsRejectModalOpen(false);
      setRejectReason('');
    } catch (err) {
      console.error(err);
    } finally {
      setRejectLoading(false);
    }
  };

  if (loading && !currentComplaint) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error && !currentComplaint) {
    return <ErrorMessage message={error} onRetry={() => fetchComplaintDetails(id)} />;
  }

  if (!currentComplaint) return null;

  // Workflow visual tracker stages definitions
  const workflowStages = [
    { key: 'PENDING', label: 'Pending' },
    { key: 'ASSIGNED', label: 'Assigned' },
    { key: 'IN_PROGRESS', label: 'In Progress' },
    { key: 'RESOLVED', label: 'Resolved' },
    { key: 'CLOSED', label: 'Closed' }
  ];

  const currentStatusIndex = workflowStages.findIndex(
    (stage) => stage.key === currentComplaint.status.toUpperCase()
  );

  const isReopened = currentComplaint.status === 'REOPENED';

  // Format Date: e.g., Aug 12, 2026 at 10:30 AM
  const formatDateTime = (dateStr) => {
    const d = new Date(dateStr);
    return `${d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })} at ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Top Breadcrumb & ID Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="space-y-1.5">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors mb-1 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Directory
          </button>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-slate-400 tracking-wider font-mono bg-slate-100 px-2.5 py-1 rounded-lg">
              {currentComplaint.id}
            </span>
            <h1 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight leading-none">
              {currentComplaint.title}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs pt-1.5">
            <span className="flex items-center gap-1.5 bg-slate-50 text-slate-500 font-bold px-2 py-0.5 rounded">
              <Tag className="w-3.5 h-3.5" />
              {currentComplaint.category}
            </span>
            <StatusBadge status={currentComplaint.status} />
            <PriorityBadge priority={currentComplaint.priority} />
          </div>
        </div>

        {/* Dynamic Context Workflow Actions */}
        <div className="flex flex-wrap items-center gap-3">
          {/* User Action: Verify Resolution */}
          {user?.role === 'user' && currentComplaint.status === 'RESOLVED' && (
            <>
              <Button
                variant="danger"
                size="sm"
                icon={RotateCcw}
                onClick={() => setIsRejectModalOpen(true)}
              >
                Reject & Reopen
              </Button>
              <Button
                variant="success"
                size="sm"
                icon={CheckCircle}
                onClick={handleAccept}
              >
                Accept Resolution
              </Button>
            </>
          )}

          {/* User Action: Reopen closed complaint */}
          {user?.role === 'user' && currentComplaint.status === 'CLOSED' && (
            <Button
              variant="outline"
              size="sm"
              icon={RotateCcw}
              onClick={() => setIsRejectModalOpen(true)}
            >
              Reopen Ticket
            </Button>
          )}

          {/* Staff Actions */}
          {user?.role === 'staff' && (
            <>
              {currentComplaint.status === 'PENDING' && (
                <Button
                  variant="primary"
                  size="sm"
                  icon={UserCheck}
                  onClick={handleAssign}
                >
                  Assign to Self
                </Button>
              )}

              {(currentComplaint.status === 'ASSIGNED' || currentComplaint.status === 'REOPENED') && (
                <Button
                  variant="primary"
                  size="sm"
                  icon={Play}
                  onClick={handleStartWork}
                >
                  Start Progress
                </Button>
              )}

              {currentComplaint.status === 'IN_PROGRESS' && (
                <Button
                  variant="success"
                  size="sm"
                  icon={CheckCircle}
                  onClick={() => setIsResolveModalOpen(true)}
                >
                  Mark as Resolved
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Visual Workflow Steps Tracking Bar */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-5">Workflow State Tracker</h3>
        
        {isReopened ? (
          /* Reopened Custom Workflow alert */
          <div className="flex flex-col sm:flex-row items-center gap-4 bg-rose-50 border border-rose-100 p-4 rounded-xl">
            <XCircle className="w-10 h-10 text-rose-500 shrink-0 animate-pulse" />
            <div>
              <span className="text-xs font-bold text-rose-800 block uppercase tracking-wider">Complaint Reopened</span>
              <p className="text-xs text-rose-600">
                The user has rejected the resolution note. Administrative staff must start progress again to resolve the issue.
              </p>
            </div>
          </div>
        ) : (
          /* Regular Stepped Progress Bar */
          <div className="grid grid-cols-5 text-center relative max-w-4xl mx-auto">
            {/* Background progress track line */}
            <div className="absolute top-4 left-[10%] right-[10%] h-1 bg-slate-100 -z-0">
              <div 
                className="h-full bg-primary-500 transition-all duration-500"
                style={{ width: `${(currentStatusIndex / (workflowStages.length - 1)) * 100}%` }}
              />
            </div>
            
            {workflowStages.map((stage, idx) => {
              const active = idx <= currentStatusIndex;
              const isCurrent = idx === currentStatusIndex;
              
              return (
                <div key={stage.key} className="flex flex-col items-center gap-2 relative z-10">
                  <div className={`w-8.5 h-8.5 rounded-full flex items-center justify-center border font-bold text-xs transition-all duration-300
                    ${isCurrent 
                      ? 'bg-primary-600 border-primary-600 text-white shadow-md shadow-primary-200 scale-110 ring-4 ring-primary-100'
                      : active 
                      ? 'bg-primary-500 border-primary-500 text-white' 
                      : 'bg-white border-slate-200 text-slate-400'
                    }
                  `}>
                    {idx + 1}
                  </div>
                  <span className={`text-[10px] md:text-xs font-bold tracking-tight
                    ${isCurrent ? 'text-primary-700 font-extrabold' : active ? 'text-slate-700' : 'text-slate-400'}
                  `}>
                    {stage.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Two Column Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Detail description cards */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Metadata Card */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-6 shadow-xs">
            <h3 className="font-bold text-slate-800 text-base border-b border-slate-50 pb-3">Incident Overview</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm text-slate-600">
              <div className="space-y-1">
                <span className="text-xs text-slate-400 font-bold block">SPECIFIC LOCATION</span>
                <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  {currentComplaint.location}
                </span>
              </div>

              <div className="space-y-1">
                <span className="text-xs text-slate-400 font-bold block">SUBMISSION DATE</span>
                <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  {formatDateTime(currentComplaint.createdAt)}
                </span>
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-50 pt-5">
              <span className="text-xs text-slate-400 font-bold block">DESCRIPTION</span>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                {currentComplaint.description}
              </p>
            </div>
          </div>

          {/* Resolution Note Banner */}
          {(currentComplaint.status === 'RESOLVED' || currentComplaint.status === 'CLOSED') && currentComplaint.resolutionNote && (
            <div className="bg-emerald-50/50 border border-emerald-200 rounded-2xl p-6 space-y-3 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-xl"></div>
              <h3 className="font-bold text-emerald-800 text-sm flex items-center gap-1.5">
                <Sparkles className="w-5 h-5 text-emerald-600" />
                Administrative Resolution Details
              </h3>
              <p className="text-xs md:text-sm text-emerald-700 leading-relaxed bg-white/60 p-4 rounded-xl border border-emerald-100">
                {currentComplaint.resolutionNote}
              </p>
            </div>
          )}

          {/* Attachments Section */}
          {currentComplaint.attachments && currentComplaint.attachments.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4 shadow-xs">
              <h3 className="font-bold text-slate-800 text-base flex items-center gap-1.5 border-b border-slate-50 pb-3">
                <Paperclip className="w-4.5 h-4.5 text-slate-400" />
                Attachments ({currentComplaint.attachments.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentComplaint.attachments.map((file, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3.5 bg-slate-50/50 border border-slate-200/50 rounded-xl hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="bg-white p-2 rounded-lg border border-slate-100 text-slate-400 shadow-xs shrink-0">
                        <Paperclip className="w-4.5 h-4.5 text-primary-500" />
                      </div>
                      <div className="min-w-0 text-xs">
                        <p className="font-bold text-slate-700 truncate">{file.name}</p>
                        <p className="text-[10px] text-slate-400 font-semibold">{file.size}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Assigned Staff Status Panel */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4 shadow-xs">
            <h3 className="font-bold text-slate-800 text-sm border-b border-slate-50 pb-3">Assigned Support Staff</h3>
            {currentComplaint.assignedStaff ? (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center font-bold text-indigo-600 text-sm shrink-0">
                  {currentComplaint.assignedStaff.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                </div>
                <div>
                  <span className="font-semibold text-slate-800 text-sm block leading-none">{currentComplaint.assignedStaff.name}</span>
                  <span className="text-[10px] text-slate-400 font-semibold">{currentComplaint.assignedStaff.email}</span>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center gap-2 text-xs text-slate-400 italic font-medium">
                <User className="w-4 h-4 opacity-60" />
                <span>No support staff assigned yet. Action pending review.</span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Comments and Activity logs */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Discussion comments section */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-4 shadow-xs flex flex-col h-[400px]">
            <h3 className="font-bold text-slate-800 text-base flex items-center gap-2 border-b border-slate-50 pb-3 shrink-0">
              <MessageSquare className="w-5 h-5 text-slate-400" />
              Discussion Forum
            </h3>

            {/* Message Thread list */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-1 text-xs">
              {currentComplaint.comments.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center h-full text-slate-400 italic font-medium">
                  <MessageSquare className="w-7 h-7 mb-2 opacity-30" />
                  <span>No discussion logs. Type below to consult support staff.</span>
                </div>
              ) : (
                currentComplaint.comments.map((comm) => {
                  const isMe = comm.senderEmail === user.email;
                  return (
                    <div key={comm.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold mb-1">
                        <span>{isMe ? 'You' : comm.senderName}</span>
                        <span>•</span>
                        <span>{new Date(comm.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      
                      <div className={`p-3 rounded-2xl max-w-[85%] leading-relaxed break-words font-medium
                        ${isMe 
                          ? 'bg-primary-600 text-white rounded-tr-none' 
                          : comm.text.startsWith('[SYSTEM:')
                          ? 'bg-rose-50 border border-rose-100 text-rose-800 font-bold rounded-tl-none'
                          : 'bg-slate-100 text-slate-700 rounded-tl-none'
                        }
                      `}>
                        {comm.text}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Input Submission */}
            <form onSubmit={handleAddComment} className="flex gap-2 border-t border-slate-50 pt-3 shrink-0">
              <input
                type="text"
                placeholder="Type your question or query..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="flex-1 text-xs py-2.5 px-3.5 border border-slate-200 rounded-xl outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 text-slate-800 bg-slate-50/20"
              />
              <Button
                type="submit"
                variant="primary"
                loading={commentLoading}
                disabled={!commentText.trim()}
                icon={Send}
                className="px-3 shrink-0 cursor-pointer"
              >
                Send
              </Button>
            </form>
          </div>

          {/* Activity audit logs timeline */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-4 shadow-xs">
            <h3 className="font-bold text-slate-800 text-base flex items-center gap-2 border-b border-slate-50 pb-3">
              <History className="w-5 h-5 text-slate-400" />
              Activity Log History
            </h3>
            
            <div className="relative border-l border-slate-100 pl-4 ml-2.5 space-y-5 text-xs text-slate-600">
              {currentComplaint.logs.map((log) => (
                <div key={log.id} className="relative group">
                  {/* Circle indicator */}
                  <div className="absolute -left-[22.5px] top-0.5 w-2 h-2 rounded-full bg-slate-200 border-2 border-white group-hover:bg-primary-500 transition-colors"></div>
                  
                  <div className="space-y-0.5">
                    <p className="font-bold text-slate-850">{log.action}</p>
                    <p className="text-[10px] text-slate-400 font-bold">
                      {formatDateTime(log.date)} {log.actor && `• By: ${log.actor}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Resolve Input Notes Modal (Staff only) */}
      <Modal
        isOpen={isResolveModalOpen}
        onClose={() => setIsResolveModalOpen(false)}
        title="Resolve Complaint Ticket"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setIsResolveModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="success"
              size="sm"
              loading={resolveLoading}
              onClick={handleResolveSubmit}
              disabled={!resolutionNote.trim()}
            >
              Confirm Resolution
            </Button>
          </>
        }
      >
        <form onSubmit={handleResolveSubmit} className="space-y-4">
          <p className="text-xs text-slate-500">
            Provide a detail log of the resolution actions taken. The submitter will review this note to verify and close the ticket.
          </p>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">Resolution Note *</label>
            <textarea
              value={resolutionNote}
              onChange={(e) => setResolutionNote(e.target.value)}
              placeholder="e.g. Replaced burnt out projection bulb. Tested HDMI connection. Verified display at 1080p."
              required
              rows={4}
              className="w-full text-xs rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none p-3.5 text-slate-800 bg-white"
            />
          </div>
        </form>
      </Modal>

      {/* Reject/Reopen Notes Input Modal (User only) */}
      <Modal
        isOpen={isRejectModalOpen}
        onClose={() => setIsRejectModalOpen(false)}
        title={currentComplaint.status === 'CLOSED' ? 'Reopen Closed Complaint' : 'Reject Resolution'}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setIsRejectModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              loading={rejectLoading}
              onClick={handleRejectSubmit}
              disabled={!rejectReason.trim()}
            >
              Reopen Ticket
            </Button>
          </>
        }
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <p className="text-xs text-slate-500">
            Specify the reasons why the proposed resolution was unsatisfactory or why the incident needs further support.
          </p>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">Reopen Description / Feedback *</label>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. The leaking water has started again near the hostel door, or the projector bulb works but HDMI has flickering color lines..."
              required
              rows={4}
              className="w-full text-xs rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 outline-none p-3.5 text-slate-800 bg-white"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ComplaintDetails;
