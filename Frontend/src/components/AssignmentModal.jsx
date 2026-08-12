import React, { useState, useEffect } from 'react';
import { X, UserCheck } from 'lucide-react';
import { api } from '../services/api';

export const AssignmentModal = ({ isOpen, onClose, onAssign, complaintId }) => {
  const [staffList, setStaffList] = useState([]);
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      const fetchStaff = async () => {
        setLoading(true);
        setError('');
        try {
          const data = await api.users.getStaff();
          setStaffList(data);
          if (data.length > 0) {
            setSelectedStaffId(data[0].id);
          }
        } catch (err) {
          setError('Failed to load staff members');
        } finally {
          setLoading(false);
        }
      };
      fetchStaff();
    }
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedStaffId) return;
    onAssign(selectedStaffId);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="relative glass-panel border border-slate-800 rounded-xl max-w-md w-full p-6 shadow-2xl z-10 page-fade-in">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-md text-slate-400 hover:text-slate-200 hover:bg-white/5 smooth-transition"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <UserCheck className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-bold tracking-wide text-slate-100">
            Assign Complaint {complaintId}
          </h3>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Select Staff Member
            </label>
            {loading ? (
              <div className="py-2.5 text-center text-sm text-slate-500">
                Loading staff list...
              </div>
            ) : staffList.length === 0 ? (
              <div className="py-2.5 text-center text-sm text-slate-400 bg-slate-900/50 rounded-lg border border-slate-800">
                No active staff members available.
              </div>
            ) : (
              <select
                value={selectedStaffId}
                onChange={(e) => setSelectedStaffId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 smooth-transition"
              >
                {staffList.map((staff) => (
                  <option key={staff.id} value={staff.id} className="bg-slate-950">
                    {staff.name} ({staff.department || 'Staff'})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-850">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-slate-400 hover:text-slate-200 border border-slate-800 rounded-lg hover:bg-white/5 smooth-transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || staffList.length === 0}
              className="px-4 py-2 text-sm text-slate-100 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-lg font-medium smooth-transition"
            >
              Assign Staff
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssignmentModal;
