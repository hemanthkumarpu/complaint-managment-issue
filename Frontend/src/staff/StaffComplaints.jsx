import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import { Calendar, Tag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const StaffComplaints = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Search & Filter States
  const [search, setSearch] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [sortField, setSortField] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const loadComplaints = async () => {
    setLoading(true);
    try {
      const data = await api.complaints.getAll({
        staffId: user.id,
        search,
        priority: selectedPriority,
        status: selectedStatus,
        sortBy: sortField,
        sortOrder,
        page,
        limit: 8,
      });
      setComplaints(data.complaints);
      setTotalPages(data.totalPages);
      setTotalCount(data.totalComplaints);
    } catch (err) {
      console.error('Failed to load staff complaints', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, [user, search, selectedPriority, selectedStatus, sortField, sortOrder, page]);

  const handleFilterChange = (setter, value) => {
    setter(value);
    setPage(1);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
    setPage(1);
  };

  // Define Columns
  const columns = [
    {
      header: 'ID',
      accessor: 'id',
      sortable: true,
      render: (row) => <span className="font-mono font-bold text-indigo-400">{row.id}</span>,
    },
    {
      header: 'Complaint Details',
      accessor: 'title',
      sortable: true,
      render: (row) => (
        <div className="max-w-xs sm:max-w-md truncate">
          <p className="font-semibold text-slate-200 truncate">{row.title}</p>
          <div className="flex items-center gap-1 mt-0.5 text-slate-500 text-[10px]">
            <Tag className="h-3 w-3" />
            <span className="uppercase">{row.category}</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Priority',
      accessor: 'priority',
      sortable: true,
      render: (row) => <PriorityBadge priority={row.priority} />,
    },
    {
      header: 'Status',
      accessor: 'status',
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: 'Assigned Date',
      accessor: 'updatedAt',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <Calendar className="h-3.5 w-3.5 text-slate-500" />
          <span>
            {new Date(row.updatedAt).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            })}
          </span>
        </div>
      ),
    },
  ];

  // Filtering select dropdowns
  const filterControls = (
    <>
      <select
        value={selectedPriority}
        onChange={(e) => handleFilterChange(setSelectedPriority, e.target.value)}
        className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 smooth-transition"
      >
        <option value="">All Priorities</option>
        <option value="LOW">Low</option>
        <option value="MEDIUM">Medium</option>
        <option value="HIGH">High</option>
        <option value="CRITICAL">Critical</option>
      </select>

      <select
        value={selectedStatus}
        onChange={(e) => handleFilterChange(setSelectedStatus, e.target.value)}
        className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 smooth-transition"
      >
        <option value="">All Statuses</option>
        <option value="ASSIGNED">Assigned</option>
        <option value="IN_PROGRESS">In Progress</option>
        <option value="RESOLVED">Resolved</option>
        <option value="CLOSED">Closed</option>
        <option value="REOPENED">Reopened</option>
      </select>
    </>
  );

  return (
    <div className="flex-1 p-6 space-y-6 page-fade-in">
      <div className="border-b border-slate-850 pb-4">
        <h2 className="text-xl font-bold tracking-wide text-slate-100">Assigned Tasks Directory</h2>
        <p className="text-xs text-slate-400 mt-1">
          Review, search, and update status settings for all service requests assigned to you ({totalCount} total).
        </p>
      </div>

      <div className="glass-panel p-6 rounded-xl border border-slate-800/40 shadow-xl">
        <DataTable
          columns={columns}
          data={complaints}
          loading={loading}
          searchQuery={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search assigned complaints by ID, title..."
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
          sortField={sortField}
          sortOrder={sortOrder}
          onSort={handleSort}
          filterControls={filterControls}
          emptyMessage="No assigned complaints found."
          onRowClick={(row) => navigate(`/staff/complaints/${row.id}`)}
        />
      </div>
    </div>
  );
};

export default StaffComplaints;
