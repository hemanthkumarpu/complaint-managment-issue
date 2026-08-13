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
          setStaffList(data || []);
          if (data && data.length > 0) {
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 font-sans">
      {/* Overlay backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/40 dark:bg-slate-950/80 backdrop-blur-xs"
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="relative bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl z-10 page-fade-in space-y-4">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 smooth-transition cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20">
            <UserCheck className="h-5 w-5" />
          </div>
          <h3 className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Assign Complaint {complaintId}
          </h3>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-xs text-rose-700 dark:text-rose-400 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Select Staff Officer
            </label>
            {loading ? (
              <div className="py-3 text-center text-xs text-slate-500 dark:text-slate-400">
                Loading staff list...
              </div>
            ) : staffList.length === 0 ? (
              <div className="py-3 text-center text-xs text-slate-500 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800">
                No active staff members available.
              </div>
            ) : (
              <select
                value={selectedStaffId}
                onChange={(e) => setSelectedStaffId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-200 focus:outline-none focus:border-indigo-500 smooth-transition cursor-pointer"
              >
                {staffList.map((staff) => (
                  <option key={staff.id} value={staff.id}>
                    {staff.name} ({staff.department || 'Staff'})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 smooth-transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || staffList.length === 0}
              className="px-5 py-2 text-xs font-bold uppercase tracking-wider text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-md smooth-transition cursor-pointer"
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
