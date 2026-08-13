import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import ConfirmationModal from '../components/ConfirmationModal';
import {
  Calendar,
  User,
  Tag,
  Clock,
  ArrowLeft,
  MessageSquare,
  History,
  CheckCircle2,
  AlertTriangle,
  FolderOpen,
  Send,
  Upload,
  Sparkles,
  Paperclip,
  Check,
  MapPin,
  Mail,
  Play,
  RotateCcw,
  ExternalLink,
  FileText,
} from 'lucide-react';

export const StaffComplaintDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Comment & Modals State
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  // Status Action / Resolution Form State
  const [resolutionNote, setResolutionNote] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [mockUploading, setMockUploading] = useState(false);
  const [showResolutionForm, setShowResolutionForm] = useState(false);
  const [resolving, setResolving] = useState(false);
  
  // Confirmation Modal
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState({ type: '', title: '', message: '' });

  const loadComplaint = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.complaints.getById(id);
      setComplaint(data);
      if (data.status === 'RESOLVED' || data.status === 'CLOSED') {
        setShowResolutionForm(false);
      }
    } catch (err) {
      setError(err.message || 'Failed to load complaint details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaint();
  }, [id]);

  const handleStatusChange = async (nextStatus, noteText = '') => {
    try {
      const updated = await api.complaints.updateStatus(id, nextStatus, currentUser, noteText);
      setComplaint(updated);
    } catch (err) {
      alert(err.message || 'Failed to update status');
    }
  };

  const handleResolveSubmit = async (e) => {
    e.preventDefault();
    if (!resolutionNote.trim()) return;

    setResolving(true);
    try {
      const updated = await api.complaints.resolve(id, resolutionNote.trim(), proofUrl, currentUser);
      setComplaint(updated);
      setShowResolutionForm(false);
      setResolutionNote('');
      setProofUrl('');
    } catch (err) {
      alert(err.message || 'Failed to resolve complaint');
    } finally {
      setResolving(false);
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
      alert(err.message || 'Failed to post comment');
    } finally {
      setSubmittingComment(false);
    }
  };

  const triggerAccept = () => {
    setConfirmAction({
      type: 'IN_PROGRESS',
      title: 'Accept & Start Working on Ticket?',
      message: 'This complaint will move from ASSIGNED to IN_PROGRESS status. The citizen will see that work has started.'
    });
    setIsConfirmOpen(true);
  };

  const triggerStartReopened = () => {
    setConfirmAction({
      type: 'IN_PROGRESS',
      title: 'Restart Work on Reopened Complaint?',
      message: 'This will move the complaint back into IN_PROGRESS for further investigation and fixes.'
    });
    setIsConfirmOpen(true);
  };

  const executeConfirmAction = async () => {
    if (confirmAction.type === 'IN_PROGRESS') {
      await handleStatusChange('IN_PROGRESS', 'Work started by field staff');
    }
  };

  const simulateUpload = () => {
    setMockUploading(true);
    setTimeout(() => {
      setProofUrl('https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=600');
      setMockUploading(false);
    }, 1000);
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
          onClick={() => navigate('/staff/complaints')}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider smooth-transition shadow-md cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to List
        </button>
      </div>
    );
  }

  const steps = ['ASSIGNED', 'IN_PROGRESS', 'RESOLVED'];
  const isReopened = complaint.status === 'REOPENED';
  const isClosed = complaint.status === 'CLOSED';
  const comments = complaint.comments || [];
  const activityLog = complaint.activityLog || complaint.logs || [];
  const attachments = complaint.attachments || [];

  return (
    <div className="flex-1 space-y-6 page-fade-in font-sans pb-12">
      {/* Back Navigation Bar & Quick Badges */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <button
          onClick={() => navigate('/staff/complaints')}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 smooth-transition w-fit cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Assigned Tasks
        </button>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-bold font-mono text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-slate-900 px-2.5 py-1 rounded-md border border-indigo-200 dark:border-slate-800">
            {complaint.id}
          </span>
          <StatusBadge status={complaint.status} />
          <PriorityBadge priority={complaint.priority} />
        </div>
      </div>

      {/* Visual Workflow Pipeline Tracker */}
      <div className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <span className="text-xs uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400">
            Task Resolution Pipeline
          </span>

          {isReopened ? (
            <div className="flex items-center gap-2.5 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/25 px-4 py-2 rounded-xl text-xs text-rose-700 dark:text-rose-400 font-bold">
              <RotateCcw className="h-4 w-4 animate-spin" />
              <span>Ticket Reopened by Submitter — Investigation in progress</span>
            </div>
          ) : (
            <div className="flex items-center w-full md:w-auto max-w-md flex-1 px-4">
              {steps.map((step, idx) => {
                const isActive = steps.indexOf(complaint.status) >= idx || isClosed;
                const isCurrent = complaint.status === step;
                return (
                  <React.Fragment key={step}>
                    <div className="flex flex-col items-center relative z-10">
                      <div
                        className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold border smooth-transition ${
                          isCurrent
                            ? 'bg-indigo-600 border-indigo-500 text-white ring-4 ring-indigo-500/20 scale-110 shadow-xs'
                            : isActive
                            ? 'bg-emerald-600 dark:bg-emerald-700 border-emerald-500 text-white'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {idx + 1}
                      </div>
                      <span
                        className={`text-[9px] uppercase font-bold tracking-wider mt-2 absolute top-8 whitespace-nowrap ${
                          isCurrent ? 'text-indigo-600 dark:text-indigo-400 font-extrabold' : isActive ? 'text-slate-700 dark:text-slate-300' : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {step.replace('_', ' ')}
                      </span>
                    </div>
                    {idx < steps.length - 1 && (
                      <div
                        className={`flex-1 h-0.5 smooth-transition ${
                          steps.indexOf(complaint.status) > idx || isClosed
                            ? 'bg-emerald-500'
                            : 'bg-slate-200 dark:bg-slate-800'
                        }`}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Main Resolution Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
        {/* Left Column: Complaint Details, Attachments, Resolution Notes, and Comments */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Incident Description Card */}
          <div className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
                {complaint.title}
              </h2>
            </div>
            
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                Submitter's Issue Description
              </span>
              <p className="text-xs md:text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 rounded-xl whitespace-pre-line">
                {complaint.description}
              </p>
            </div>

            {/* User Attachments (if any) */}
            {attachments.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block flex items-center gap-1.5">
                  <Paperclip className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                  Submitted Evidence Attachments ({attachments.length})
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {attachments.map((att, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-xl">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{att.name}</p>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">{att.size}</p>
                        </div>
                      </div>
                      {att.url && att.url !== '#' && (
                        <a
                          href={att.url}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg smooth-transition"
                          title="Open Attachment"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Existing Resolution Note (if active) */}
            {(complaint.resolutionNote || complaint.resolutionDetails) && (
              <div className="p-5 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 rounded-2xl space-y-3">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="text-sm font-bold tracking-wide">Documented Resolution Details</span>
                </div>
                <p className="text-xs md:text-sm text-slate-700 dark:text-slate-300 bg-white/80 dark:bg-slate-950/80 p-4 rounded-xl border border-emerald-200 dark:border-emerald-500/20 leading-relaxed whitespace-pre-line">
                  {complaint.resolutionNote || complaint.resolutionDetails?.note}
                </p>
                {complaint.resolutionDetails?.proofUrl && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Work Proof Image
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
              </div>
            )}
            
            {/* Interactive Resolution Submission Form */}
            {showResolutionForm && (
              <form onSubmit={handleResolveSubmit} className="p-6 bg-indigo-50/50 dark:bg-indigo-500/5 border border-indigo-200 dark:border-indigo-500/20 rounded-2xl space-y-4 page-fade-in">
                <div className="flex items-center justify-between border-b border-indigo-200 dark:border-indigo-500/20 pb-3">
                  <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-400">
                    <Sparkles className="h-5 w-5" />
                    <span className="text-sm font-bold tracking-wide">Submit Resolution Work</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowResolutionForm(false)}
                    className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center justify-between">
                    <span>Resolution Summary Note *</span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-normal lowercase">Visible to citizen submitter</span>
                  </label>
                  <textarea
                    required
                    value={resolutionNote}
                    onChange={(e) => setResolutionNote(e.target.value)}
                    placeholder="Describe how the problem was resolved (e.g. Replaced leaking drain pipe in ceiling, verified pressure test, cleaned work area)..."
                    rows={4}
                    className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 text-xs md:text-sm text-slate-900 dark:text-slate-200 focus:outline-none focus:border-indigo-500 placeholder-slate-400 dark:placeholder-slate-600 smooth-transition leading-relaxed"
                  />
                </div>

                {/* Repair Proof Attachment Simulation */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-400 uppercase tracking-wider block">
                    Attach Repair Verification Photo (Optional)
                  </span>
                  
                  {proofUrl ? (
                    <div className="relative max-w-xs rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1.5 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <img src={proofUrl} alt="Attached" className="h-10 w-10 object-cover rounded-lg" />
                        <span className="text-[10px] text-slate-700 dark:text-slate-300 font-medium">repair_snapshot.jpg</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setProofUrl('')}
                        className="text-[10px] text-rose-600 dark:text-rose-400 font-bold uppercase mr-2 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={simulateUpload}
                      disabled={mockUploading}
                      className="px-4 py-2 border border-dashed border-slate-300 dark:border-slate-800 hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-2 smooth-transition cursor-pointer"
                    >
                      {mockUploading ? (
                        <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-indigo-600 dark:border-indigo-400 border-t-transparent" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      {mockUploading ? 'Uploading proof image...' : 'Attach Proof Photo (Camera / File)'}
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={resolving || !resolutionNote.trim()}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold uppercase tracking-wider smooth-transition flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  {resolving ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    <>
                      <Check className="h-4 w-4" />
                      Confirm & Mark as RESOLVED
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Discussion & Progress Notes Section */}
          <div className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <MessageSquare className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Live Discussion & Progress Forum</h3>
            </div>

            <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-2 text-xs">
              {comments.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400 dark:text-slate-500 italic">
                  No discussion messages on this ticket yet. Post an update or ask a question below.
                </div>
              ) : (
                comments.map((comm) => {
                  const roleStr = String(comm.sender?.role || '').toUpperCase();
                  const isStaff = roleStr === 'STAFF';
                  const isAdmin = roleStr === 'ADMIN';
                  
                  return (
                    <div
                      key={comm.id}
                      className={`flex flex-col p-3.5 rounded-2xl border max-w-[85%] space-y-1 ${
                        isStaff
                          ? 'ml-auto bg-indigo-50 dark:bg-indigo-600/15 border-indigo-200 dark:border-indigo-500/30 text-right rounded-tr-none'
                          : isAdmin
                          ? 'mr-auto bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/25 rounded-tl-none'
                          : comm.text?.startsWith('[SYSTEM:') || comm.text?.startsWith('[REOPEN')
                          ? 'mr-auto bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-400 font-bold rounded-tl-none'
                          : 'mr-auto bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-tl-none'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-[10px] font-bold justify-between">
                        <span className={isStaff ? 'text-indigo-700 dark:text-indigo-400' : isAdmin ? 'text-amber-700 dark:text-amber-400' : 'text-slate-600 dark:text-slate-400'}>
                          {comm.senderName || comm.sender?.name || 'User'} ({roleStr || 'CITIZEN'})
                        </span>
                        <span className="text-slate-400 dark:text-slate-500">
                          {new Date(comm.date || comm.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-800 dark:text-slate-200 text-left leading-relaxed">{comm.text || comm.message}</p>
                    </div>
                  );
                })
              )}
            </div>

            <form onSubmit={handleAddComment} className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Post a technical update or reply to citizen..."
                className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-indigo-500 smooth-transition"
              />
              <button
                type="submit"
                disabled={submittingComment || !newComment.trim()}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl shadow-md smooth-transition cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Workstation Control Box, Submitter Info, and Activity Trail */}
        <div className="space-y-6">
          
          {/* Action Workstation Box */}
          <div className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
              <Play className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              Workstation Actions
            </h3>

            {complaint.status === 'ASSIGNED' && (
              <button
                onClick={triggerAccept}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider smooth-transition shadow-md cursor-pointer flex items-center justify-center gap-2"
              >
                <Play className="h-4 w-4" />
                Accept & Start Progress
              </button>
            )}

            {complaint.status === 'REOPENED' && (
              <div className="space-y-3">
                <div className="p-3 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 rounded-xl text-rose-700 dark:text-rose-400 text-xs">
                  <span className="font-bold block uppercase tracking-wider mb-1">Reopen Guarantee Active</span>
                  The citizen reported the issue is not yet resolved.
                </div>
                <button
                  onClick={triggerStartReopened}
                  className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider smooth-transition shadow-md cursor-pointer flex items-center justify-center gap-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  Restart Investigation
                </button>
              </div>
            )}

            {complaint.status === 'IN_PROGRESS' && (
              <div className="space-y-3">
                <button
                  onClick={() => setShowResolutionForm(true)}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider smooth-transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Complete Work & Resolve
                </button>
                <p className="text-[10px] text-center text-slate-500 dark:text-slate-400 leading-relaxed">
                  Click to submit resolution notes and mark task as finished.
                </p>
              </div>
            )}

            {complaint.status === 'RESOLVED' && (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 rounded-2xl text-center space-y-1">
                <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400 mx-auto mb-1" />
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 block uppercase tracking-wider">
                  Work Completed
                </span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Awaiting submitter review and final acceptance closure.
                </p>
              </div>
            )}

            {complaint.status === 'CLOSED' && (
              <div className="p-4 bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl text-center space-y-1">
                <Check className="h-6 w-6 text-slate-600 dark:text-slate-400 mx-auto mb-1" />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-300 block uppercase tracking-wider">
                  Ticket Closed
                </span>
                <p className="text-[11px] text-slate-500">
                  Resolution accepted and archived.
                </p>
              </div>
            )}
          </div>

          {/* Submitter & Location Details */}
          <div className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3.5 text-xs">
            <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-3">
              Submitter & Ticket Details
            </h3>

            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />Location:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{complaint.location || 'Not specified'}</span>
            </div>

            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5"><FolderOpen className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />Category:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{complaint.category}</span>
            </div>

            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5"><User className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />Submitter:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{complaint.createdBy?.name || 'Citizen'}</span>
            </div>

            {complaint.createdBy?.email && (
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />Email:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[150px]">{complaint.createdBy.email}</span>
              </div>
            )}

            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />Submitted:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{new Date(complaint.createdAt).toLocaleDateString()}</span>
            </div>

            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />Last Update:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {new Date(complaint.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>

          {/* Audit History Log */}
          <div className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <History className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Audit Timeline Trail
              </h3>
            </div>
            <div className="space-y-4 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800 text-xs">
              {activityLog.map((log, idx) => (
                <div key={log.id || idx} className="flex gap-3 items-start relative pl-1.5">
                  <div className="h-3.5 w-3.5 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 flex items-center justify-center mt-1 z-10 shadow-xs">
                    <div className="h-1.5 w-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-xs text-slate-800 dark:text-slate-200 font-semibold leading-snug">{log.action || log.details}</p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                      By {log.actor || log.performedBy?.name || 'System'} • {new Date(log.date || log.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={executeConfirmAction}
        title={confirmAction.title}
        message={confirmAction.message}
        confirmText="Confirm & Start"
        type="info"
      />
    </div>
  );
};

export default StaffComplaintDetails;
