import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import { Calendar, User, UserCheck } from 'lucide-react';

export const AdminComplaints = () => {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Filter States
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [sortField, setSortField] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  // Fetch categories for filtering dropdown
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const list = await api.categories.getAll(false);
        setCategories(list);
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    };
    loadCategories();
  }, []);

  // Fetch complaints based on search/filter/sort parameters
  const loadComplaints = async () => {
    setLoading(true);
    try {
      const data = await api.complaints.getAll({
        search,
        category: selectedCategory,
        priority: selectedPriority,
        status: selectedStatus,
        sortBy: sortField,
        sortOrder,
        page,
        limit: 8,
      });
      setComplaints(data.complaints || []);
      setTotalPages(data.totalPages || 1);
      setTotalCount(data.totalComplaints || 0);
    } catch (err) {
      console.error('Failed to load complaints', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, [search, selectedCategory, selectedPriority, selectedStatus, sortField, sortOrder, page]);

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

  // Define table columns
  const columns = [
    {
      header: 'ID',
      accessor: 'id',
      sortable: true,
      render: (row) => <span className="font-mono font-bold text-indigo-700 dark:text-indigo-400">{row.id}</span>,
    },
    {
      header: 'Title & Category',
      accessor: 'title',
      sortable: true,
      render: (row) => (
        <div className="max-w-xs sm:max-w-md truncate">
          <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">{row.title}</p>
          <span className="text-[10px] text-slate-600 dark:text-slate-400 font-medium bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-800 uppercase mt-0.5 inline-block">
            {row.category}
          </span>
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
      header: 'Created By',
      accessor: (row) => row.createdBy?.name || 'Unknown',
      sortable: false,
      render: (row) => (
        <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
          <User className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
          <span>{row.createdBy?.name || 'Unknown'}</span>
        </div>
      ),
    },
    {
      header: 'Assigned Staff',
      accessor: (row) => row.assignedStaff?.name || 'Unassigned',
      sortable: false,
      render: (row) => (
        <div className="flex items-center gap-1.5 text-xs">
          <UserCheck className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
          {row.assignedStaff ? (
            <span className="text-slate-800 dark:text-slate-200 font-medium">{row.assignedStaff.name}</span>
          ) : (
            <span className="text-slate-400 dark:text-slate-500 italic font-normal">Unassigned</span>
          )}
        </div>
      ),
    },
    {
      header: 'Date Created',
      accessor: 'createdAt',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <Calendar className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
          <span>
            {new Date(row.createdAt).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </span>
        </div>
      ),
    },
  ];

  // Filters JSX
  const filterControls = (
    <>
      <select
        value={selectedCategory}
        onChange={(e) => handleFilterChange(setSelectedCategory, e.target.value)}
        className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-indigo-500 smooth-transition cursor-pointer"
      >
        <option value="">All Categories</option>
        {categories.map((cat) => (
          <option key={cat.id} value={cat.name}>
            {cat.name}
          </option>
        ))}
      </select>

      <select
        value={selectedPriority}
        onChange={(e) => handleFilterChange(setSelectedPriority, e.target.value)}
        className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-indigo-500 smooth-transition cursor-pointer"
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
        className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-indigo-500 smooth-transition cursor-pointer"
      >
        <option value="">All Statuses</option>
        <option value="PENDING">Pending</option>
        <option value="ASSIGNED">Assigned</option>
        <option value="IN_PROGRESS">In Progress</option>
        <option value="RESOLVED">Resolved</option>
        <option value="CLOSED">Closed</option>
        <option value="REOPENED">Reopened</option>
      </select>
    </>
  );

  return (
    <div className="flex-1 space-y-6 page-fade-in font-sans pb-12">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Complaints Repository</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Search, filter, assign, and track all submitted service requests ({totalCount} total).
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-[#111827] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <DataTable
          columns={columns}
          data={complaints}
          loading={loading}
          searchQuery={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search complaints by ID, title, user..."
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
          sortField={sortField}
          sortOrder={sortOrder}
          onSort={handleSort}
          filterControls={filterControls}
          emptyMessage="No complaints found matching your search criteria."
          onRowClick={(row) => navigate(`/admin/complaints/${row.id}`)}
        />
      </div>
    </div>
  );
};

export default AdminComplaints;
