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
  Play,
  RotateCcw,
  Sparkles,
  User,
  AlertTriangle,
  Download,
  Clock,
  ArrowLeft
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
    try {
      await acceptComplaintResolution(currentComplaint.id);
    } catch (err) {
      console.error(err);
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

  const formatDateTime = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  if (loading && !currentComplaint) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !currentComplaint) {
    return (
      <div className="space-y-4">
        <button
          onClick={() => navigate('/user/complaints')}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to List
        </button>
        <ErrorMessage message={error || 'Complaint not found'} onRetry={() => fetchComplaintDetails(id)} />
      </div>
    );
  }

  const role = String(user?.role || '').toUpperCase();
  const workflowStages = [
    { key: 'PENDING', label: 'Pending' },
    { key: 'ASSIGNED', label: 'Assigned' },
    { key: 'IN_PROGRESS', label: 'In Progress' },
    { key: 'RESOLVED', label: 'Resolved' },
    { key: 'CLOSED', label: 'Closed' }
  ];

  const currentStatusIndex = workflowStages.findIndex(s => s.key === currentComplaint.status);
  const isReopened = currentComplaint.status === 'REOPENED';

  return (
    <div className="space-y-6 font-sans page-fade-in pb-12">
      {/* Top Bar Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate(role === 'STAFF' ? '/staff/complaints' : '/user/complaints')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Complaints
            </button>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="font-mono text-xs font-bold text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-slate-900 px-2 py-0.5 rounded-md border border-indigo-200 dark:border-slate-800">
              {currentComplaint.id}
            </span>
          </div>

          <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
            {currentComplaint.title}
          </h2>

          <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
            <span className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 font-semibold px-2 py-0.5 rounded-md">
              <Tag className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              {currentComplaint.category}
            </span>
            <StatusBadge status={currentComplaint.status} />
            <PriorityBadge priority={currentComplaint.priority} />
          </div>
        </div>

        {/* Dynamic Context Workflow Actions */}
        <div className="flex flex-wrap items-center gap-3">
          {/* User Action: Verify Resolution */}
          {role === 'USER' && currentComplaint.status === 'RESOLVED' && (
            <>
              <Button
                variant="danger"
                size="sm"
                icon={RotateCcw}
                onClick={() => setIsRejectModalOpen(true)}
                className="cursor-pointer"
              >
                Reject & Reopen
              </Button>
              <Button
                variant="success"
                size="sm"
                icon={CheckCircle}
                onClick={handleAccept}
                className="cursor-pointer"
              >
                Accept Resolution
              </Button>
            </>
          )}

          {/* User Action: Reopen closed complaint */}
          {role === 'USER' && currentComplaint.status === 'CLOSED' && (
            <Button
              variant="outline"
              size="sm"
              icon={RotateCcw}
              onClick={() => setIsRejectModalOpen(true)}
              className="cursor-pointer border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Reopen Ticket
            </Button>
          )}

          {/* Staff Actions */}
          {role === 'STAFF' && (
            <>
              {currentComplaint.status === 'PENDING' && (
                <Button
                  variant="primary"
                  size="sm"
                  icon={UserCheck}
                  onClick={handleAssign}
                  className="cursor-pointer bg-indigo-600 hover:bg-indigo-700"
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
                  className="cursor-pointer bg-indigo-600 hover:bg-indigo-700"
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
                  className="cursor-pointer"
                >
                  Mark as Resolved
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Visual Workflow Steps Tracking Bar */}
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-5">Workflow State Tracker</h3>
        
        {isReopened ? (
          <div className="flex flex-col sm:flex-row items-center gap-4 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 p-4 rounded-xl">
            <XCircle className="w-8 h-8 text-rose-600 dark:text-rose-400 shrink-0 animate-pulse" />
            <div>
              <span className="text-xs font-bold text-rose-700 dark:text-rose-400 block uppercase tracking-wider">Complaint Reopened</span>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                The resolution was rejected. Administrative staff will re-evaluate and continue work on this issue.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-5 text-center relative max-w-4xl mx-auto">
            {/* Background progress track line */}
            <div className="absolute top-4 left-[10%] right-[10%] h-1 bg-slate-200 dark:bg-slate-800 -z-0">
              <div 
                className="h-full bg-indigo-600 dark:bg-indigo-500 transition-all duration-500"
                style={{ width: `${Math.max(0, (currentStatusIndex / (workflowStages.length - 1)) * 100)}%` }}
              />
            </div>
            
            {workflowStages.map((stage, idx) => {
              const active = idx <= currentStatusIndex;
              const isCurrent = idx === currentStatusIndex;
              
              return (
                <div key={stage.key} className="flex flex-col items-center gap-2 relative z-10">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center border font-bold text-xs transition-all duration-300
                    ${isCurrent 
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow-md scale-110 ring-4 ring-indigo-500/20'
                      : active 
                      ? 'bg-indigo-600 dark:bg-indigo-700 border-indigo-600 dark:border-indigo-500 text-white' 
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500'
                    }
                  `}>
                    {idx + 1}
                  </div>
                  <span className={`text-[10px] md:text-xs font-bold tracking-tight
                    ${isCurrent ? 'text-indigo-600 dark:text-indigo-400 font-extrabold' : active ? 'text-slate-700 dark:text-slate-300' : 'text-slate-400 dark:text-slate-500'}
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
        
        {/* Left Column: Detail description cards */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Metadata Overview Card */}
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-xs">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base border-b border-slate-100 dark:border-slate-800 pb-3">Incident Overview</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs text-slate-600 dark:text-slate-300">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider block">Specific Location</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  {currentComplaint.location || 'Not Specified'}
                </span>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider block">Submission Date</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  {formatDateTime(currentComplaint.createdAt)}
                </span>
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-5">
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider block">Description</span>
              <p className="text-xs md:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line bg-slate-50 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                {currentComplaint.description}
              </p>
            </div>
          </div>

          {/* Resolution Note Banner */}
          {(currentComplaint.status === 'RESOLVED' || currentComplaint.status === 'CLOSED') && currentComplaint.resolutionNote && (
            <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 rounded-2xl p-6 space-y-3 relative overflow-hidden shadow-xs">
              <h3 className="font-bold text-emerald-700 dark:text-emerald-400 text-sm flex items-center gap-1.5">
                <Sparkles className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                Administrative Resolution Details
              </h3>
              <p className="text-xs md:text-sm text-slate-800 dark:text-slate-200 leading-relaxed bg-white/80 dark:bg-slate-950/80 p-4 rounded-xl border border-emerald-200 dark:border-emerald-500/20">
                {currentComplaint.resolutionNote}
              </p>
            </div>
          )}

          {/* Attachments Section */}
          {currentComplaint.attachments && currentComplaint.attachments.length > 0 && (
            <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-3">
                <Paperclip className="w-4.5 h-4.5 text-indigo-600 dark:text-indigo-400" />
                Attachments ({currentComplaint.attachments.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentComplaint.attachments.map((file, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="bg-white dark:bg-slate-950 p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-indigo-600 dark:text-indigo-400 shrink-0">
                        <Paperclip className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 text-xs">
                        <p className="font-bold text-slate-800 dark:text-slate-200 truncate">{file.name}</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">{file.size}</p>
                      </div>
                    </div>
                    {file.url && file.url !== '#' && (
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg smooth-transition"
                        title="Download / View Attachment"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Assigned Staff Status Panel */}
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm border-b border-slate-100 dark:border-slate-800 pb-3">Assigned Support Staff</h3>
            {currentComplaint.assignedStaff ? (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center font-bold text-indigo-700 dark:text-indigo-400 text-sm shrink-0">
                  {currentComplaint.assignedStaff.name?.split(' ').map(n => n[0]).join('').toUpperCase()}
                </div>
                <div>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 text-sm block leading-none">{currentComplaint.assignedStaff.name}</span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">{currentComplaint.assignedStaff.email}</span>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-center gap-2 text-xs text-slate-500 italic font-medium">
                <User className="w-4 h-4 opacity-60" />
                <span>No support staff assigned yet. Action pending administrative review.</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Comments & Activity Logs */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Discussion Forum Card */}
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-xs flex flex-col h-[450px]">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 shrink-0">
              <MessageSquare className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Discussion Forum
            </h3>

            {/* Message Thread list */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-1 text-xs">
              {(!currentComplaint.comments || currentComplaint.comments.length === 0) ? (
                <div className="flex flex-col items-center justify-center text-center h-full text-slate-400 dark:text-slate-500 italic font-medium">
                  <MessageSquare className="w-7 h-7 mb-2 opacity-30" />
                  <span>No discussion messages. Type below to post an inquiry.</span>
                </div>
              ) : (
                currentComplaint.comments.map((comm) => {
                  const isMe = (comm.senderEmail && user?.email && comm.senderEmail.toLowerCase() === user.email.toLowerCase()) || (comm.sender?.id && user?.id && String(comm.sender.id) === String(user.id));
                  return (
                    <div key={comm.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-400 dark:text-slate-500 font-bold mb-1">
                        <span>{isMe ? 'You' : comm.senderName || comm.sender?.name || 'User'}</span>
                        <span>•</span>
                        <span>{new Date(comm.date || comm.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      
                      <div className={`p-3 rounded-2xl max-w-[85%] leading-relaxed break-words font-medium text-xs
                        ${isMe 
                          ? 'bg-indigo-600 text-white rounded-tr-none shadow-xs' 
                          : comm.text?.startsWith('[SYSTEM:') || comm.text?.startsWith('[REOPEN')
                          ? 'bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-400 font-bold rounded-tl-none'
                          : 'bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none'
                        }
                      `}>
                        {comm.text || comm.message}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Input Submission */}
            <form onSubmit={handleAddComment} className="flex gap-2 border-t border-slate-100 dark:border-slate-800 pt-3 shrink-0">
              <input
                type="text"
                placeholder="Type your question or reply..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="flex-1 text-xs py-2.5 px-3.5 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-950/60 placeholder-slate-400 dark:placeholder-slate-600 smooth-transition"
              />
              <Button
                type="submit"
                variant="primary"
                loading={commentLoading}
                disabled={!commentText.trim()}
                icon={Send}
                className="px-3 shrink-0 cursor-pointer bg-indigo-600 hover:bg-indigo-700"
              >
                Send
              </Button>
            </form>
          </div>

          {/* Activity audit logs timeline */}
          <div className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-xs">
            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <History className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Activity Log History
            </h3>
            
            <div className="relative border-l border-slate-200 dark:border-slate-800 pl-4 ml-2.5 space-y-5 text-xs text-slate-600 dark:text-slate-400">
              {(currentComplaint.logs || []).map((log, idx) => (
                <div key={log.id || idx} className="relative group">
                  <div className="absolute -left-[22.5px] top-0.5 w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-700 border-2 border-white dark:border-[#111827] group-hover:bg-indigo-500 transition-colors"></div>
                  
                  <div className="space-y-0.5">
                    <p className="font-bold text-slate-800 dark:text-slate-200">{log.action}</p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold">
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
            <Button variant="outline" size="sm" onClick={() => setIsResolveModalOpen(false)} className="border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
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
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Provide a detailed summary of the resolution work completed. The submitter will review this note to verify and close the ticket.
          </p>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Resolution Note *</label>
            <textarea
              value={resolutionNote}
              onChange={(e) => setResolutionNote(e.target.value)}
              placeholder="e.g. Replaced burnt out network switch. Verified network connectivity across all ports."
              required
              rows={4}
              className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-200 focus:border-emerald-500 outline-none p-3.5 placeholder-slate-400"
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
            <Button variant="outline" size="sm" onClick={() => setIsRejectModalOpen(false)} className="border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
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
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Specify the reasons why the proposed resolution was unsatisfactory or why the incident needs further investigation.
          </p>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Reopen Feedback / Description *</label>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Issue persists in room 302, please re-inspect the hardware connection..."
              required
              rows={4}
              className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-200 focus:border-rose-500 outline-none p-3.5 placeholder-slate-400"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ComplaintDetails;
