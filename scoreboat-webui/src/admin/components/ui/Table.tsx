import {
  ChevronLeft,
  ChevronRight,
  Edit2,
  Eye,
  FolderOpen,
  Trash2,
} from "lucide-react";
import type { Column } from "../../types";

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
  type?: string;
}

export interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  onView?: (row: T) => void;
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  loading: boolean;
  skeletonRows?: number;
  onRowClick?: (row: T) => void;
  pagination?: Pagination;
}

const Table = <T,>({
  columns,
  data,
  onEdit,
  onDelete,
  onView,
  loading,
  skeletonRows = 10,
  onRowClick,
  pagination,
}: TableProps<T>) => {
  const totalColumns = columns.length + 1;

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
      <table className="w-full">
        <thead className="bg-gray-100 dark:bg-gray-900">
          <tr>
            {columns.map((col, idx) => (
              <th
                key={idx}
                className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider"
              >
                {col.label}
              </th>
            ))}
            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {loading &&
            Array.from({ length: skeletonRows }).map((_, i) => (
              <tr key={i}>
                <td colSpan={totalColumns} className="px-6 py-4">
                  <div className="animate-pulse h-4 bg-gray-200 dark:bg-gray-700 rounded" />
                </td>
              </tr>
            ))}
          {!loading && data.length === 0 && (
            <tr>
              <td
                colSpan={totalColumns}
                className="px-6 py-12 text-center text-gray-500 dark:text-gray-400"
              >
                <div className="flex flex-col items-center gap-3">
                  <FolderOpen className="w-10 h-10" />
                  <p className="font-medium">No records found</p>
                </div>
              </td>
            </tr>
          )}

          {!loading &&
            data.map((row, idx) => (
              <tr
                key={idx}
                onClick={() => onRowClick?.(row)}
                className={`transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50 ${
                  onRowClick ? "cursor-pointer" : ""
                }`}
              >
                {columns.map((col, colIdx) => (
                  <td
                    key={colIdx}
                    className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100"
                  >
                    {col.render
                      ? col.render(row)
                      : ((row[col.key] as React.ReactNode) ?? "N/A")}
                  </td>
                ))}
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    {onView && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onView(row);
                        }}
                        className="p-2 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-600 dark:text-blue-400 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    )}
                    {onEdit && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onEdit(row);
                        }}
                        className="p-2 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 text-green-600 dark:text-green-400 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    )}
                    {onDelete && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(row);
                        }}
                        className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
        </tbody>
      </table>
      {!loading && pagination && pagination.total > pagination.pageSize && (
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
          <div className="text-sm font-medium text-gray-700 dark:text-gray-300 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
            <span>
              Page {pagination.page} of{" "}
              {Math.max(1, Math.ceil(pagination.total / pagination.pageSize))}
            </span>

            <span className="text-gray-600 dark:text-gray-300">
              {`Total ${pagination.type}: ${pagination.total}`}
            </span>

            <span className="text-gray-600 dark:text-gray-300">
              Showing:{" "}
              {Math.min(
                pagination.pageSize,
                pagination.total - (pagination.page - 1) * pagination.pageSize,
              )}{" "}
              {pagination.type}
            </span>
          </div>

          <div className="flex gap-2">
            <button
              disabled={pagination.page === 1}
              onClick={() => pagination.onChange(pagination.page - 1)}
              className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 
                     bg-white dark:bg-gray-700 
                     hover:bg-gray-50 dark:hover:bg-gray-600 
                     disabled:opacity-40 disabled:cursor-not-allowed
                     transition-colors duration-200
                     text-gray-700 dark:text-gray-300"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              disabled={
                pagination.page >=
                Math.ceil(pagination.total / pagination.pageSize)
              }
              onClick={() => pagination.onChange(pagination.page + 1)}
              className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 
                     bg-white dark:bg-gray-700 
                     hover:bg-gray-50 dark:hover:bg-gray-600 
                     disabled:opacity-40 disabled:cursor-not-allowed
                     transition-colors duration-200
                     text-gray-700 dark:text-gray-300"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Table;
