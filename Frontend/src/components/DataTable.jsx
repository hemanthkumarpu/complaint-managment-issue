import React from 'react';
import { ArrowUpDown, ChevronLeft, ChevronRight, Search } from 'lucide-react';

export const DataTable = ({
  columns,
  data = [],
  loading = false,
  searchQuery,
  onSearchChange,
  searchPlaceholder = 'Search...',
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  sortField,
  sortOrder,
  onSort,
  filterControls,
  emptyMessage = 'No records found.',
  onRowClick,
}) => {
  return (
    <div className="flex flex-col gap-4 font-sans">
      {/* Top Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        {/* Search */}
        {onSearchChange && (
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="pl-10 pr-4 py-2 w-full bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 smooth-transition"
            />
          </div>
        )}
        
        {/* Custom Filters (e.g. status/priority selects) */}
        {filterControls && (
          <div className="flex flex-wrap items-center gap-2">
            {filterControls}
          </div>
        )}
      </div>

      {/* Table Container */}
      <div className="w-full overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs">
        <table className="w-full border-collapse text-left text-xs text-slate-700 dark:text-slate-300">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 text-[11px] font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">
              {columns.map((col, index) => (
                <th
                  key={index}
                  className={`px-5 py-3.5 font-bold ${col.sortable && onSort ? 'cursor-pointer select-none hover:text-slate-900 dark:hover:text-slate-200' : ''}`}
                  onClick={() => col.sortable && onSort && onSort(col.accessor)}
                >
                  <div className="flex items-center gap-1.5">
                    {col.header}
                    {col.sortable && onSort && (
                      <ArrowUpDown className={`h-3 w-3 ${sortField === col.accessor ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 dark:border-indigo-400 border-t-transparent"></div>
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Loading data...</span>
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                  <div className="flex flex-col items-center gap-2">
                    <p className="font-semibold text-slate-700 dark:text-slate-300">{emptyMessage}</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500">Try modifying your search or filter parameters.</p>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((row, rowIndex) => (
                <tr
                  key={rowIndex}
                  onClick={() => onRowClick && onRowClick(row)}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 cursor-pointer smooth-transition"
                >
                  {columns.map((col, colIndex) => (
                    <td key={colIndex} className="px-5 py-4 whitespace-nowrap text-slate-700 dark:text-slate-300">
                      {col.render
                        ? col.render(row)
                        : typeof col.accessor === 'function'
                        ? col.accessor(row)
                        : row[col.accessor]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-1 px-1">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Page <span className="font-bold text-slate-800 dark:text-slate-200">{currentPage}</span> of{' '}
            <span className="font-bold text-slate-800 dark:text-slate-200">{totalPages}</span>
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1 || loading}
              className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 disabled:opacity-40 disabled:hover:text-slate-400 disabled:cursor-not-allowed smooth-transition cursor-pointer shadow-xs"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages || loading}
              className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 disabled:opacity-40 disabled:hover:text-slate-400 disabled:cursor-not-allowed smooth-transition cursor-pointer shadow-xs"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTable;
