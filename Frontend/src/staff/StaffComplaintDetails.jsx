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
  Check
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

    try {
      const updated = await api.complaints.resolve(id, resolutionNote, proofUrl, currentUser);
      setComplaint(updated);
      setShowResolutionForm(false);
      setResolutionNote('');
      setProofUrl('');
    } catch (err) {
      alert(err.message || 'Failed to resolve complaint');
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

  // Simulates uploading a resolution file/image
  const simulateUpload = () => {
    setMockUploading(true);
    setTimeout(() => {
      // Pick a random repair proof image from unsplash
      const images = [
        'https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=400', // router fix
        'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?q=80&w=400', // toolbox
        'https://images.unsplash.com/photo-1621905252507-b354bc25edac?q=80&w=400'  // wiring check
      ];
      const randomImg = images[Math.floor(Math.random() * images.length)];
      setProofUrl(randomImg);
      setMockUploading(false);
    }, 1200);
  };

  const triggerAccept = () => {
    setConfirmAction({
      type: 'ACCEPT',
      title: 'Accept Assignment?',
      message: 'Accept this task and transition it to "IN PROGRESS" status to signal that work has officially started.'
    });
    setIsConfirmOpen(true);
  };

  const executeConfirmAction = async () => {
    if (confirmAction.type === 'ACCEPT') {
      await handleStatusChange('IN_PROGRESS', 'Staff accepted and started work.');
    }
  };

  if (loading) {
    return (
      <div className="flex-1 p-6 space-y-6">
        <div className="h-6 w-32 bg-slate-900 rounded animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-[500px] bg-slate-900/50 border border-slate-800 rounded-xl animate-pulse" />
          <div className="h-[400px] bg-slate-900/50 border border-slate-800 rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="flex-1 p-6 flex flex-col items-center justify-center gap-4">
        <div className="p-3.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <p className="text-slate-350 font-medium">{error || 'Complaint not found'}</p>
        <button
          onClick={() => navigate('/staff/complaints')}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-slate-100 rounded-lg text-sm font-semibold smooth-transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to List
        </button>
      </div>
    );
  }

  const steps = ['ASSIGNED', 'IN_PROGRESS', 'RESOLVED'];
  const currentStepIndex = steps.indexOf(complaint.status);

  return (
    <div className="flex-1 p-6 space-y-6 page-fade-in">
      {/* Back navigation & Badges */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-850 pb-4">
        <button
          onClick={() => navigate('/staff/complaints')}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-slate-200 border border-slate-800 hover:bg-white/5 smooth-transition w-fit"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Task List
        </button>
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold font-mono text-indigo-400">{complaint.id}</span>
          <StatusBadge status={complaint.status} />
          <PriorityBadge priority={complaint.priority} />
        </div>
      </div>

      {/* Stepper tracker */}
      <div className="glass-panel p-6 rounded-xl border border-slate-800/40 shadow-md">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <span className="text-xs uppercase font-bold tracking-wider text-slate-400">
            Work Status Pipeline
          </span>
          <div className="flex items-center w-full md:w-auto max-w-md flex-1 px-4">
            {steps.map((step, idx) => {
              const isActive = steps.indexOf(complaint.status) >= idx || complaint.status === 'CLOSED';
              const isCurrent = complaint.status === step;
              return (
                <React.Fragment key={step}>
                  <div className="flex flex-col items-center relative z-10">
                    <div
                      className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold border smooth-transition ${
                        isCurrent
                          ? 'bg-indigo-600 border-indigo-400 text-indigo-100 ring-4 ring-indigo-500/25 scale-110'
                          : isActive
                          ? 'bg-emerald-950 border-emerald-500 text-emerald-400'
                          : 'bg-slate-900 border-slate-800 text-slate-500'
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <span
                      className={`text-[9px] uppercase font-bold tracking-wider mt-2 absolute top-7 whitespace-nowrap ${
                        isCurrent ? 'text-indigo-400' : isActive ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {step.replace('_', ' ')}
                    </span>
                  </div>
                  {idx < steps.length - 1 && (
                    <div
                      className={`flex-1 h-0.5 smooth-transition ${
                        steps.indexOf(complaint.status) > idx || complaint.status === 'CLOSED'
                          ? 'bg-emerald-600'
                          : 'bg-slate-850'
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4">
        {/* Left Side: Detail & Comment */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-6 rounded-xl border border-slate-800/40 shadow-xl space-y-4">
            <h2 className="text-xl font-extrabold text-slate-100 tracking-wide">
              {complaint.title}
            </h2>
            <p className="text-sm text-slate-350 leading-relaxed bg-slate-950/40 border border-slate-900/60 p-4 rounded-lg">
              {complaint.description}
            </p>

            {/* Resolved Detail (if active) */}
            {complaint.resolutionDetails && (
              <div className="p-5 bg-emerald-500/5 border border-emerald-500/20 rounded-xl space-y-3">
                <div className="flex items-center gap-2 text-emerald-400">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="text-sm font-bold tracking-wide">Completed Action Note</span>
                </div>
                <p className="text-xs text-slate-350 bg-slate-950/40 p-3 rounded border border-emerald-950/40 leading-relaxed">
                  {complaint.resolutionDetails.note}
                </p>
                {complaint.resolutionDetails.proofUrl && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Uploaded Resolution Proof
                    </span>
                    <div className="max-w-md rounded-lg overflow-hidden border border-slate-800">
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
            
            {/* Resolution Submission Input Form */}
            {showResolutionForm && (
              <form onSubmit={handleResolveSubmit} className="p-5 bg-indigo-500/5 border border-indigo-500/20 rounded-xl space-y-4 page-fade-in">
                <div className="flex items-center justify-between border-b border-indigo-500/15 pb-2">
                  <div className="flex items-center gap-2 text-indigo-400">
                    <Sparkles className="h-5 w-5" />
                    <span className="text-sm font-bold tracking-wide">Complete Resolution Document</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowResolutionForm(false)}
                    className="text-xs text-slate-400 hover:text-slate-200"
                  >
                    Cancel
                  </button>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Resolution Note (Describe your work)
                  </label>
                  <textarea
                    required
                    value={resolutionNote}
                    onChange={(e) => setResolutionNote(e.target.value)}
                    placeholder="Provide details on how the issue was fixed..."
                    rows={3}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 smooth-transition"
                  />
                </div>

                {/* Resolution proof mockup */}
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                    Attach Work Proof (Optional)
                  </span>
                  
                  {proofUrl ? (
                    <div className="relative max-w-xs rounded-lg overflow-hidden border border-slate-800 bg-slate-900 p-1 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <img src={proofUrl} alt="Attached" className="h-10 w-10 object-cover rounded" />
                        <span className="text-[10px] text-slate-400">proof_snapshot.jpg</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setProofUrl('')}
                        className="text-[10px] text-rose-400 font-bold uppercase mr-2 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={simulateUpload}
                      disabled={mockUploading}
                      className="px-4 py-2 border border-dashed border-slate-800 hover:border-indigo-500/50 hover:bg-indigo-500/5 rounded-lg text-xs font-semibold text-slate-400 hover:text-indigo-400 flex items-center gap-2 smooth-transition"
                    >
                      {mockUploading ? (
                        <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-indigo-400 border-t-transparent" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      {mockUploading ? 'Simulating Upload...' : 'Simulate Camera Upload'}
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={!resolutionNote.trim()}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-slate-100 rounded-lg text-xs font-bold uppercase smooth-transition flex items-center justify-center gap-2"
                >
                  <Check className="h-4 w-4" />
                  Submit Resolution
                </button>
              </form>
            )}
          </div>

          {/* Comments Panel */}
          <div className="glass-panel p-6 rounded-xl border border-slate-800/40 shadow-xl space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-850 pb-3">
              <MessageSquare className="h-5 w-5 text-slate-400" />
              <h3 className="text-base font-bold text-slate-100">Discussion & Progress Notes</h3>
            </div>

            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
              {complaint.comments.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500 italic">
                  No comments posted yet. Add a progress note below to update Admin.
                </div>
              ) : (
                complaint.comments.map((comm) => {
                  const isStaff = comm.sender.role === 'STAFF';
                  const isAdmin = comm.sender.role === 'ADMIN';
                  
                  return (
                    <div
                      key={comm.id}
                      className={`flex flex-col p-3 rounded-lg border max-w-[85%] space-y-1 ${
                        isStaff
                          ? 'ml-auto bg-emerald-500/5 border-emerald-500/25 text-right'
                          : isAdmin
                          ? 'mr-auto bg-indigo-500/5 border-indigo-500/25'
                          : 'mr-auto bg-slate-900 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold justify-between">
                        <span className={isStaff ? 'text-emerald-400' : isAdmin ? 'text-indigo-400' : 'text-slate-400'}>
                          {comm.sender.name} ({comm.sender.role})
                        </span>
                        <span>
                          {new Date(comm.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-200 text-left leading-relaxed">{comm.text}</p>
                    </div>
                  );
                })
              )}
            </div>

            <form onSubmit={handleAddComment} className="flex gap-2 pt-2 border-t border-slate-850">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Post an update or reply to administrator..."
                className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 smooth-transition"
              />
              <button
                type="submit"
                disabled={submittingComment || !newComment.trim()}
                className="p-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-slate-100 rounded-lg shadow-lg smooth-transition"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Right Side: Metadata & Workflow triggers */}
        <div className="space-y-6">
          {/* Action workspace */}
          <div className="glass-panel p-6 rounded-xl border border-slate-800/40 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider border-b border-slate-850 pb-2.5">
              Task Workspace
            </h3>

            {complaint.status === 'ASSIGNED' && (
              <button
                onClick={triggerAccept}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold uppercase tracking-wider smooth-transition shadow-lg"
              >
                Accept Assignment
              </button>
            )}

            {complaint.status === 'IN_PROGRESS' && (
              <div className="space-y-2">
                <button
                  onClick={() => setShowResolutionForm(true)}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold uppercase tracking-wider smooth-transition shadow-lg flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Mark Resolved
                </button>
                <p className="text-[10px] text-center text-slate-500 leading-normal">
                  Requires completing the resolution note and uploading work details.
                </p>
              </div>
            )}

            {complaint.status === 'RESOLVED' && (
              <div className="p-3 bg-emerald-950/20 border border-emerald-900/40 rounded-lg text-center text-emerald-400 text-xs font-semibold">
                This complaint is resolved. Waiting for Admin closure review.
              </div>
            )}

            {complaint.status === 'CLOSED' && (
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-center text-slate-400 text-xs font-semibold">
                This complaint is officially closed by the system administrator.
              </div>
            )}
          </div>

          {/* Ticket Information */}
          <div className="glass-panel p-6 rounded-xl border border-slate-800/40 shadow-xl space-y-3.5 text-xs">
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider border-b border-slate-850 pb-2.5 mb-1">
              Ticket Details
            </h3>
            <div className="flex items-center justify-between text-slate-400">
              <span className="flex items-center gap-1.5"><FolderOpen className="h-3.5 w-3.5 text-slate-500" />Category:</span>
              <span className="font-semibold text-slate-200">{complaint.category}</span>
            </div>
            <div className="flex items-center justify-between text-slate-400">
              <span className="flex items-center gap-1.5"><User className="h-3.5 w-3.5 text-slate-500" />Created By:</span>
              <span className="font-semibold text-slate-200">{complaint.createdBy.name}</span>
            </div>
            <div className="flex items-center justify-between text-slate-400">
              <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5 text-slate-500" />Filed Date:</span>
              <span className="font-semibold text-slate-200">{new Date(complaint.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center justify-between text-slate-400">
              <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-slate-500" />Last Update:</span>
              <span className="font-semibold text-slate-200">
                {new Date(complaint.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>

          {/* Activity audit log */}
          <div className="glass-panel p-6 rounded-xl border border-slate-800/40 shadow-xl space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-850 pb-2.5">
              <History className="h-4 w-4 text-slate-400" />
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
                Audit Trail
              </h3>
            </div>
            <div className="space-y-4 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-850">
              {complaint.activityLog.map((log) => (
                <div key={log.id} className="flex gap-3 items-start relative pl-1.5">
                  <div className="h-3.5 w-3.5 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center mt-1 z-10 shadow-sm">
                    <div className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-xs text-slate-200 font-semibold leading-snug">{log.details}</p>
                    <p className="text-[10px] text-slate-500 font-medium">
                      By {log.performedBy.name} • {new Date(log.createdAt).toLocaleDateString()}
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
        confirmText="Accept"
        type="info"
      />
    </div>
  );
};

export default StaffComplaintDetails;
