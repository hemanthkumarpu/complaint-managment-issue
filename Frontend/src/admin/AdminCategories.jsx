import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import DataTable from '../components/DataTable';
import ConfirmationModal from '../components/ConfirmationModal';
import { Plus, Edit2, ToggleLeft, ToggleRight, Tags, Info, X } from 'lucide-react';

export const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null); // null for create
  
  // Category Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  
  // Status Toggle target
  const [targetCategory, setTargetCategory] = useState(null);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await api.categories.getAll(true); // Include inactive
      setCategories(data || []);
    } catch (err) {
      console.error('Failed to load categories', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setName('');
    setDescription('');
    setFormError('');
    setIsFormOpen(true);
  };

  const handleOpenEdit = (category, e) => {
    e.stopPropagation();
    setEditingCategory(category);
    setName(category.name);
    setDescription(category.description || '');
    setFormError('');
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setFormError('');

    try {
      if (editingCategory) {
        await api.categories.update(editingCategory.id, name, description);
      } else {
        await api.categories.create(name, description);
      }
      setIsFormOpen(false);
      loadCategories();
    } catch (err) {
      setFormError(err.message || 'Operation failed');
    }
  };

  const toggleCategoryStatus = async () => {
    if (!targetCategory) return;
    const newStatus = targetCategory.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await api.categories.updateStatus(targetCategory.id, newStatus);
      loadCategories();
    } catch (err) {
      alert(err.message || 'Failed to update category status');
    }
  };

  const triggerStatusToggle = (category, e) => {
    e.stopPropagation();
    setTargetCategory(category);
    setIsConfirmOpen(true);
  };

  // Filter category list locally
  const filteredCategories = categories.filter((c) =>
    (c.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.description || '').toLowerCase().includes(search.toLowerCase())
  );

  // Table Columns
  const columns = [
    {
      header: 'Category Name',
      accessor: 'name',
      sortable: true,
      render: (row) => (
        <span className="font-bold text-slate-900 dark:text-slate-100 tracking-wide text-xs md:text-sm">
          {row.name}
        </span>
      ),
    },
    {
      header: 'Description',
      accessor: 'description',
      render: (row) => (
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm truncate" title={row.description}>
          {row.description || 'No description provided.'}
        </p>
      ),
    },
    {
      header: 'Status',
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
          <div className="flex items-center gap-2">
            <button
              onClick={(e) => handleOpenEdit(row, e)}
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 smooth-transition cursor-pointer"
              title="Edit Category"
            >
              <Edit2 className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={(e) => triggerStatusToggle(row, e)}
              className={`p-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 smooth-transition cursor-pointer ${
                isActive
                  ? 'bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/5 border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-400'
                  : 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/5 border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400'
              }`}
              title={isActive ? 'Deactivate Category' : 'Activate Category'}
            >
              {isActive ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}
              {isActive ? 'Deactivate' : 'Activate'}
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="flex-1 space-y-6 page-fade-in font-sans pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Category Index</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Create, modify, and toggle visibility of issue categories available for user submission.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-md smooth-transition cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Create Category
        </button>
      </div>

      <div className="bg-white dark:bg-[#111827] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <DataTable
          columns={columns}
          data={filteredCategories}
          loading={loading}
          searchQuery={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search categories by name, description..."
          emptyMessage="No categories found."
        />
      </div>

      {/* Create / Edit Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/40 dark:bg-slate-950/80 backdrop-blur-xs"
            onClick={() => setIsFormOpen(false)}
          />

          <div className="relative bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl z-10 page-fade-in space-y-4 font-sans">
            <button
              onClick={() => setIsFormOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 smooth-transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20">
                <Tags className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {editingCategory ? 'Edit Category' : 'Create New Category'}
              </h3>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-xs text-rose-700 dark:text-rose-400 font-medium">
                {formError}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Category Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Plumbing, Security, IT Support"
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs md:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 smooth-transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Summarize the scope of issues covered under this category..."
                  rows={3}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs md:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 smooth-transition"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 smooth-transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold uppercase tracking-wider text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md smooth-transition cursor-pointer"
                >
                  {editingCategory ? 'Update Category' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={isConfirmOpen}
        onClose={() => {
          setIsConfirmOpen(false);
          setTargetCategory(null);
        }}
        onConfirm={toggleCategoryStatus}
        title={targetCategory?.status === 'ACTIVE' ? 'Deactivate Category?' : 'Activate Category?'}
        message={
          targetCategory?.status === 'ACTIVE'
            ? `Are you sure you want to deactivate category "${targetCategory.name}"? Users will no longer be able to file new complaints under this category.`
            : `Are you sure you want to activate category "${targetCategory?.name}"? Users will immediately see this category in the ticket filing dropdown.`
        }
        confirmText={targetCategory?.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
        type={targetCategory?.status === 'ACTIVE' ? 'danger' : 'success'}
      />
    </div>
  );
};

export default AdminCategories;
