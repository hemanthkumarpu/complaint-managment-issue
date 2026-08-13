import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import DataTable from '../components/DataTable';
import ConfirmationModal from '../components/ConfirmationModal';
import { Users, ShieldCheck, Mail, Phone, ToggleLeft, ToggleRight, UserCog, Calendar, MapPin, X } from 'lucide-react';

export const AdminUsers = ({ defaultRole = 'USER' }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(defaultRole);

  useEffect(() => {
    setActiveTab(defaultRole);
  }, [defaultRole]);
  
  // Details Modal
  const [selectedUser, setSelectedUser] = useState(null);
  
  // Confirm Activation Toggle State
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [targetUser, setTargetUser] = useState(null);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await api.users.getAll({ role: activeTab });
      setUsers(data || []);
    } catch (err) {
      console.error('Failed to load users', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [activeTab]);

  const toggleUserStatus = async () => {
    if (!targetUser) return;
    const newStatus = targetUser.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await api.users.updateStatus(targetUser.id, newStatus);
      loadUsers();
      if (selectedUser?.id === targetUser.id) {
        setSelectedUser({ ...selectedUser, status: newStatus });
      }
    } catch (err) {
      alert(err.message || 'Failed to update user status');
    }
  };

  const triggerStatusToggle = (user, e) => {
    e.stopPropagation();
    setTargetUser(user);
    setIsConfirmOpen(true);
  };

  // Define Table Columns
  const columns = [
    {
      header: 'Name',
      accessor: 'name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-indigo-50 dark:bg-slate-900 border border-indigo-200 dark:border-slate-800 flex items-center justify-center font-bold text-sm text-indigo-700 dark:text-indigo-400">
            {row.name.charAt(0)}
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-slate-100">{row.name}</p>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">{row.id}</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Email',
      accessor: 'email',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
          <Mail className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
          <span>{row.email}</span>
        </div>
      ),
    },
    {
      header: 'Phone',
      accessor: 'phone',
      render: (row) => (
        <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
          <Phone className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
          <span>{row.phone || 'N/A'}</span>
        </div>
      ),
    },
    ...(activeTab === 'STAFF'
      ? [
          {
            header: 'Department / Support Area',
            accessor: 'department',
            render: (row) => (
              <span className="text-xs px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                {row.department || 'General Support'}
              </span>
            ),
          },
        ]
      : [
          {
            header: 'Location / Room',
            accessor: 'room',
            render: (row) => (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {row.room || 'Not Assigned'}
              </span>
            ),
          },
        ]),
    {
      header: 'Account Status',
      accessor: 'status',
      render: (row) => {
        const isActive = row.status === 'ACTIVE';
        return (
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
              isActive
                ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20'
                : 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20'
            }`}
          >
            {row.status}
          </span>
        );
      },
    },
    {
      header: 'Actions',
      accessor: 'actions',
      render: (row) => {
        const isActive = row.status === 'ACTIVE';
        return (
          <button
            onClick={(e) => triggerStatusToggle(row, e)}
            className={`p-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 smooth-transition cursor-pointer ${
              isActive
                ? 'bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/5 border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-400'
                : 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/5 border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400'
            }`}
            title={isActive ? 'Deactivate Account' : 'Activate Account'}
          >
            {isActive ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}
            {isActive ? 'Deactivate' : 'Activate'}
          </button>
        );
      },
    },
  ];

  return (
    <div className="flex-1 space-y-6 page-fade-in font-sans pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">User Directory</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Browse and manage roles, profile details, and toggle account activation.
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('USER')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 smooth-transition cursor-pointer ${
            activeTab === 'USER'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-500/5'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Users className="h-4 w-4" />
          Regular Users
        </button>
        <button
          onClick={() => setActiveTab('STAFF')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 smooth-transition cursor-pointer ${
            activeTab === 'STAFF'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-500/5'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          Field Staff
        </button>
      </div>

      {/* Directory Table */}
      <div className="bg-white dark:bg-[#111827] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <DataTable
          columns={columns}
          data={users}
          loading={loading}
          emptyMessage={`No ${activeTab.toLowerCase()} accounts registered.`}
          onRowClick={(row) => setSelectedUser(row)}
        />
      </div>

      {/* Details Slide-Over Drawer */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop overlay */}
          <div
            className="absolute inset-0 bg-slate-900/40 dark:bg-slate-950/80 backdrop-blur-xs"
            onClick={() => setSelectedUser(null)}
          />

          {/* Drawer Body */}
          <div className="relative w-full max-w-md h-full bg-white dark:bg-[#0b0f19] border-l border-slate-200 dark:border-slate-800 shadow-2xl p-6 flex flex-col z-10 animate-slide-in">
            <button
              onClick={() => setSelectedUser(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 border border-slate-200 dark:border-slate-800 smooth-transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-col items-center text-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-6 mt-8">
              <div className="h-16 w-16 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-2 border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center font-bold text-2xl uppercase">
                {selectedUser.name.charAt(0)}
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{selectedUser.name}</h3>
                <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-700 dark:text-indigo-400 px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/5 border border-indigo-200 dark:border-indigo-500/15 mt-1 inline-block">
                  {selectedUser.role}
                </span>
              </div>
            </div>

            <div className="flex-1 py-6 space-y-5 text-xs text-slate-600 dark:text-slate-300">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Account ID</span>
                <p className="font-mono text-slate-800 dark:text-slate-200 font-semibold">{selectedUser.id}</p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Email Address</span>
                <p className="text-slate-800 dark:text-slate-200 font-semibold">{selectedUser.email}</p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Phone Number</span>
                <p className="text-slate-800 dark:text-slate-200 font-semibold">{selectedUser.phone || 'N/A'}</p>
              </div>

              {selectedUser.role === 'STAFF' ? (
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Department</span>
                  <p className="text-slate-800 dark:text-slate-200 font-semibold">{selectedUser.department || 'General Support'}</p>
                </div>
              ) : (
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Room Allocation</span>
                  <p className="text-slate-800 dark:text-slate-200 font-semibold">{selectedUser.room || 'Not Assigned'}</p>
                </div>
              )}

              <div className="space-y-1.5 pt-2">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Activation Status</span>
                <div className="flex items-center gap-3">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold uppercase tracking-wider ${
                      selectedUser.status === 'ACTIVE'
                        ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20'
                        : 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20'
                    }`}
                  >
                    {selectedUser.status}
                  </span>
                  <button
                    onClick={(e) => triggerStatusToggle(selectedUser, e)}
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-bold uppercase cursor-pointer"
                  >
                    Change Status
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={isConfirmOpen}
        onClose={() => {
          setIsConfirmOpen(false);
          setTargetUser(null);
        }}
        onConfirm={toggleUserStatus}
        title={targetUser?.status === 'ACTIVE' ? 'Deactivate User?' : 'Activate User?'}
        message={
          targetUser?.status === 'ACTIVE'
            ? `Are you sure you want to deactivate ${targetUser.name}'s account? They will lose authentication privileges immediately.`
            : `Are you sure you want to activate ${targetUser?.name}'s account? They will be allowed to log into the portal.`
        }
        confirmText={targetUser?.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
        type={targetUser?.status === 'ACTIVE' ? 'danger' : 'success'}
      />
    </div>
  );
};

export default AdminUsers;
