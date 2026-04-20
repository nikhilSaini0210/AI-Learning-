import { useCallback, useEffect, useRef, useState, type FC, type ReactNode } from "react";
import { BookMarked, CheckCircle, Loader2, Plus, Search, Trash2, Upload } from "lucide-react";
import { apiService } from "../../apiservice/api.service";
import type {
  QuestionBankItem,
  QuestionBankFilters,
  BulkUploadResult,
  Pagination as PaginationType,
} from "../../types";
import { ApiError } from "../../../utils/ApiError";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import FilterSelectUI from "../../components/ui/FilterSelectUI";
import StatusModal from "../../components/ui/StatusModal";
import QuestionBankForm from "./QuestionBankForm";
import BulkUpload from "./BulkUpload";

const DIFFICULTY_OPTIONS = [
  { label: "All Difficulties", value: "" },
  { label: "Easy", value: "easy" },
  { label: "Medium", value: "medium" },
  { label: "Hard", value: "hard" },
];

const STATUS_OPTIONS = [
  { label: "All Statuses", value: "" },
  { label: "Draft", value: "draft" },
  { label: "Published", value: "published" },
];

const AdminQuestionBankPage: FC = () => {
  const [questions, setQuestions] = useState<QuestionBankItem[]>([]);
  const [pagination, setPagination] = useState<PaginationType | null>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<QuestionBankFilters>({
    page: 1,
    limit: 20,
    search: "",
    status: "",
    difficulty: "",
    examId: "",
    subjectId: "",
  });
  const [searchInput, setSearchInput] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [editItem, setEditItem] = useState<QuestionBankItem | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [statusModal, setStatusModal] = useState<{
    isOpen: boolean;
    type: "success" | "error" | null;
    message: string;
  }>({ isOpen: false, type: null, message: "" });

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [bulkPublishing, setBulkPublishing] = useState(false);
  const selectAllRef = useRef<HTMLInputElement>(null);

  const fetchQuestions = useCallback(async (f: QuestionBankFilters) => {
    setLoading(true);
    try {
      const res = await apiService.getQuestionBankList(f);
      if (res.success && res.data) {
        setQuestions(res.data.questions);
        setPagination(res.data.pagination);
      }
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Failed to fetch questions";
      setStatusModal({ isOpen: true, type: "error", message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuestions(filters);
  }, [filters, fetchQuestions]);

  useEffect(() => {
    const t = setTimeout(() => {
      setFilters((f) => ({ ...f, search: searchInput, page: 1 }));
    }, 500);
    return () => clearTimeout(t);
  }, [searchInput]);

  const handlePublish = async (row: QuestionBankItem) => {
    setActionLoading(row._id);
    try {
      if (row.status === "draft") {
        await apiService.publishQuestionBankItem(row._id);
      } else {
        await apiService.unpublishQuestionBankItem(row._id);
      }
      setStatusModal({
        isOpen: true,
        type: "success",
        message:
          row.status === "draft"
            ? "Question published"
            : "Question moved to draft",
      });
      await fetchQuestions(filters);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Action failed";
      setStatusModal({ isOpen: true, type: "error", message });
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (row: QuestionBankItem) => {
    if (!confirm("Delete this question? This cannot be undone.")) return;
    setActionLoading(row._id);
    try {
      await apiService.deleteQuestionBankItem(row._id);
      setStatusModal({
        isOpen: true,
        type: "success",
        message: "Question deleted",
      });
      await fetchQuestions(filters);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Delete failed";
      setStatusModal({ isOpen: true, type: "error", message });
    } finally {
      setActionLoading(null);
    }
  };

  const handlePageChange = (page: number) => {
    setSelectedIds(new Set());
    setFilters((f) => ({ ...f, page }));
  };

  const handleBulkDelete = async () => {
    const ids = [...selectedIds];
    if (!confirm(`Delete ${ids.length} question(s)? This cannot be undone.`)) return;
    setBulkDeleting(true);
    try {
      const res = await apiService.bulkDeleteQuestionBankItems(ids);
      setSelectedIds(new Set());
      setStatusModal({
        isOpen: true,
        type: "success",
        message: res.data?.deleted != null
          ? `${res.data.deleted} question(s) deleted`
          : "Questions deleted",
      });
      await fetchQuestions(filters);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Bulk delete failed";
      setStatusModal({ isOpen: true, type: "error", message });
    } finally {
      setBulkDeleting(false);
    }
  };

  const handleBulkPublish = async () => {
    const draftIds = [...selectedIds].filter(
      (id) => questions.find((q) => q._id === id)?.status === "draft"
    );
    if (draftIds.length === 0) {
      setStatusModal({
        isOpen: true,
        type: "error",
        message: "All selected questions are already published.",
      });
      return;
    }
    if (!confirm(`Publish ${draftIds.length} draft question(s)?`)) return;
    setBulkPublishing(true);
    try {
      const res = await apiService.bulkPublishQuestionBankItems(draftIds);
      setSelectedIds(new Set());
      setStatusModal({
        isOpen: true,
        type: "success",
        message: res.data?.published != null
          ? `${res.data.published} question(s) published`
          : "Questions published",
      });
      await fetchQuestions(filters);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Bulk publish failed";
      setStatusModal({ isOpen: true, type: "error", message });
    } finally {
      setBulkPublishing(false);
    }
  };

  useEffect(() => {
    if (!selectAllRef.current) return;
    const allSelected = questions.length > 0 && selectedIds.size === questions.length;
    const someSelected = selectedIds.size > 0 && selectedIds.size < questions.length;
    selectAllRef.current.checked = allSelected;
    selectAllRef.current.indeterminate = someSelected;
  }, [selectedIds, questions]);

  useEffect(() => {
    setSelectedIds(new Set());
  }, [filters]);

  const columns = [
    {
      key: "question" as keyof QuestionBankItem,
      label: "Question",
      render: (row: QuestionBankItem) => (
        <span className="line-clamp-2 max-w-xs text-sm">{row.question}</span>
      ),
    },
    { key: "examId" as keyof QuestionBankItem, label: "Exam" },
    { key: "subjectId" as keyof QuestionBankItem, label: "Subject" },
    { key: "topic" as keyof QuestionBankItem, label: "Topic" },
    {
      key: "difficulty" as keyof QuestionBankItem,
      label: "Difficulty",
      render: (row: QuestionBankItem) => {
        const colors: Record<string, string> = {
          easy: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
          medium:
            "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
          hard: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
        };
        return (
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${colors[row.difficulty]}`}
          >
            {row.difficulty}
          </span>
        );
      },
    },
    {
      key: "status" as keyof QuestionBankItem,
      label: "Status",
      render: (row: QuestionBankItem) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            row.status === "published"
              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
              : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
          }`}
        >
          {row.status}
        </span>
      ),
    },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BookMarked className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              Question Bank
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Manage past exam questions used to ground AI generation
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => setShowBulkUpload(true)}
            variant="secondary"
            size="sm"
            className="flex items-center gap-1"
          >
            <Upload className="w-4 h-4" /> Bulk Upload
          </Button>
          <Button
            onClick={() => {
              setEditItem(null);
              setShowForm(true);
            }}
            size="sm"
            className="flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> Add Question
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search questions, topics..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          <input
            type="text"
            placeholder="Exam ID"
            value={filters.examId || ""}
            onChange={(e) =>
              setFilters((f) => ({ ...f, examId: e.target.value, page: 1 }))
            }
            className="px-3 py-2 border rounded-lg text-sm bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white w-32"
          />
          <input
            type="text"
            placeholder="Subject ID"
            value={filters.subjectId || ""}
            onChange={(e) =>
              setFilters((f) => ({ ...f, subjectId: e.target.value, page: 1 }))
            }
            className="px-3 py-2 border rounded-lg text-sm bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white w-36"
          />
          <FilterSelectUI
            value={filters.status || ""}
            onChange={(v) =>
              setFilters((f) => ({
                ...f,
                status: v as QuestionBankFilters["status"],
                page: 1,
              }))
            }
            options={STATUS_OPTIONS}
            label="Status"
          />
          <FilterSelectUI
            value={filters.difficulty || ""}
            onChange={(v) =>
              setFilters((f) => ({
                ...f,
                difficulty: v as QuestionBankFilters["difficulty"],
                page: 1,
              }))
            }
            options={DIFFICULTY_OPTIONS}
            label="Difficulty"
          />
        </div>
      </Card>

      {/* Table */}
      <Card>
        <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
          <table className="w-full">
            <thead className="bg-gray-100 dark:bg-gray-900">
              <tr>
                <th className="px-4 py-4 w-10">
                  <input
                    ref={selectAllRef}
                    type="checkbox"
                    aria-label="Select all on page"
                    className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 accent-indigo-600 cursor-pointer"
                    checked={questions.length > 0 && selectedIds.size === questions.length}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedIds(new Set(questions.map((q) => q._id)));
                      } else {
                        setSelectedIds(new Set());
                      }
                    }}
                  />
                </th>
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
                Array.from({ length: 10 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={columns.length + 2} className="px-6 py-4">
                      <div className="animate-pulse h-4 bg-gray-200 dark:bg-gray-700 rounded" />
                    </td>
                  </tr>
                ))}
              {!loading && questions.length === 0 && (
                <tr>
                  <td
                    colSpan={columns.length + 2}
                    className="px-6 py-12 text-center text-gray-500 dark:text-gray-400"
                  >
                    <div className="flex flex-col items-center gap-3">
                      <BookMarked className="w-10 h-10" />
                      <p className="font-medium">No questions found</p>
                    </div>
                  </td>
                </tr>
              )}
              {!loading &&
                questions.map((row) => (
                  <tr
                    key={row._id}
                    className={`transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50 ${
                      selectedIds.has(row._id) ? "bg-indigo-50 dark:bg-indigo-900/10" : ""
                    }`}
                  >
                    <td className="px-4 py-4">
                      <input
                        type="checkbox"
                        aria-label={`Select: ${row.question.slice(0, 60)}`}
                        className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 accent-indigo-600 cursor-pointer"
                        checked={selectedIds.has(row._id)}
                        onChange={(e) => {
                          setSelectedIds((prev) => {
                            const next = new Set(prev);
                            if (e.target.checked) next.add(row._id);
                            else next.delete(row._id);
                            return next;
                          });
                        }}
                      />
                    </td>
                    {columns.map((col, colIdx) => (
                      <td
                        key={colIdx}
                        className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100"
                      >
                        {col.render
                          ? col.render(row)
                          : ((row[col.key as keyof QuestionBankItem] as ReactNode) ?? "N/A")}
                      </td>
                    ))}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handlePublish(row)}
                          disabled={actionLoading === row._id}
                          className="p-2 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-600 dark:text-blue-400 transition-colors disabled:opacity-40"
                          title={row.status === "draft" ? "Publish" : "Unpublish"}
                        >
                          {row.status === "draft" ? "↑" : "↓"}
                        </button>
                        <button
                          onClick={() => {
                            setEditItem(row);
                            setShowForm(true);
                          }}
                          className="p-2 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 text-green-600 dark:text-green-400 transition-colors"
                          title="Edit"
                        >
                          ✎
                        </button>
                        <button
                          onClick={() => handleDelete(row)}
                          disabled={actionLoading === row._id}
                          className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 transition-colors disabled:opacity-40"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>

          {/* Pagination */}
          {!loading && pagination && pagination.total > pagination.limit && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                <span>
                  Page {pagination.page} of{" "}
                  {Math.max(1, pagination.pages)}
                </span>
                <span className="text-gray-600 dark:text-gray-300">
                  Total Questions: {pagination.total}
                </span>
                <span className="text-gray-600 dark:text-gray-300">
                  Showing:{" "}
                  {Math.min(
                    pagination.limit,
                    pagination.total - (pagination.page - 1) * pagination.limit,
                  )}{" "}
                  questions
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  disabled={pagination.page === 1}
                  onClick={() => handlePageChange(pagination.page - 1)}
                  className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-200 text-gray-700 dark:text-gray-300"
                >
                  ‹
                </button>
                <button
                  disabled={
                    pagination.page >= pagination.pages
                  }
                  onClick={() => handlePageChange(pagination.page + 1)}
                  className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-200 text-gray-700 dark:text-gray-300"
                >
                  ›
                </button>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Sticky bulk-action bar */}
      {selectedIds.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl shadow-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
            ✓ {selectedIds.size} selected
          </span>
          <button
            onClick={() => setSelectedIds(new Set())}
            className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
          >
            Clear
          </button>
          <button
            onClick={handleBulkPublish}
            disabled={bulkPublishing}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white transition-colors"
          >
            {bulkPublishing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle className="w-4 h-4" />
            )}
            Publish ({selectedIds.size})
          </button>
          <button
            onClick={handleBulkDelete}
            disabled={bulkDeleting}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {bulkDeleting ? "Deleting…" : `Delete (${selectedIds.size})`}
          </button>
        </div>
      )}

      {showForm && (
        <QuestionBankForm
          editItem={editItem}
          onClose={() => {
            setShowForm(false);
            setEditItem(null);
          }}
          onSuccess={() => {
            setShowForm(false);
            setEditItem(null);
            fetchQuestions(filters);
          }}
        />
      )}

      {showBulkUpload && (
        <BulkUpload
          onClose={() => setShowBulkUpload(false)}
          onSuccess={(result: BulkUploadResult) => {
            setShowBulkUpload(false);
            const hasErrors = result.errors.length > 0;
            const hasSaved = result.saved > 0;
            setStatusModal({
              isOpen: true,
              type: hasErrors && !hasSaved ? "error" : "success",
              message: `${result.saved} question(s) saved as draft.${
                hasErrors
                  ? ` ${result.errors.length} row(s) skipped: ${result.errors
                      .slice(0, 3)
                      .join("; ")}`
                  : ""
              }`,
            });
            fetchQuestions(filters);
          }}
        />
      )}

      <StatusModal
        isOpen={statusModal.isOpen}
        type={statusModal.type}
        title={
          statusModal.type === "success"
            ? "Success"
            : statusModal.type === "error"
              ? "Error"
              : "Info"
        }
        message={statusModal.message}
        onClose={() => setStatusModal((s) => ({ ...s, isOpen: false }))}
      />
    </div>
  );
};

export default AdminQuestionBankPage;
