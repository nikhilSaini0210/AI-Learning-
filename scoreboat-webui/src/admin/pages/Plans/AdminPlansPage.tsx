import { useCallback, useEffect, useMemo, useState, type FC } from "react";
import Button from "../../components/ui/Button";
import { Filter, Plus, Search } from "lucide-react";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Table, { type Pagination } from "../../components/ui/Table";
import type {
  Column,
  GetSeacrhParams,
  IPlan,
  Message,
  ModalStatus,
} from "../../types";
import { useNavigate } from "react-router-dom";
import { useAdmin } from "../../hooks/useAdmin";
import { useDebounce } from "../../hooks/useDebounce";
import CreatePlanModal from "../../components/plans/CreatePlanModal";
import StatusModal from "../../components/ui/StatusModal";
import { ApiError } from "../../../utils/ApiError";

const AdminPlansPage: FC = () => {
  const navigate = useNavigate();
  const { iPlans, getAllPlans, loading, pagination, deletePlan } = useAdmin();
  const [searchTerm, setSearchTerm] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<GetSeacrhParams>({
    page: 1,
    limit: 20,
    search: "",
    isActive: undefined,
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [msg, setMsg] = useState<Message | null>(null);
  const [modalType, setModalType] = useState<ModalStatus>({
    isOpen: false,
    type: null,
  });
  const [selectedPlan, setSelectedPlan] = useState<IPlan | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const debouncedSearch = useDebounce(searchTerm, 500);

  const columns: Column<IPlan>[] = [
    {
      key: "code",
      label: "Code",
    },
    { key: "name", label: "Name" },
    {
      key: "price",
      label: "Price",
      render: (row) => <span>{`₹ ${row.price}.00`}</span>,
    },
    { key: "flashCardsPerWeek", label: "FlashCards / Week" },
    { key: "totalMockTests", label: "Total Mock Tests" },
    { key: "totalExams", label: "Total Exams" },
    {
      key: "questionFormats",
      label: "Question Formats",
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.questionFormats?.length ? (
            row.questionFormats.map((q) => (
              <span
                key={q}
                className="px-2 py-0.5 text-xs rounded bg-indigo-100 text-indigo-700"
              >
                {q}
              </span>
            ))
          ) : (
            <span>-</span>
          )}
        </div>
      ),
    },
    {
      key: "durationMonths",
      label: "Plan Duration (Months)",
      render: (row) => (
        <span>{row.durationMonths ? row.durationMonths : "Unlimited"}</span>
      ),
    },
    {
      key: "isActive",
      label: "Status",
      render: (row) => (
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium ${
            row.isActive
              ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
              : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400"
          }`}
        >
          {row.isActive ? "Active" : "Inactive"}
        </span>
      ),
    },
  ];

  const onPageChange = useCallback((page: number) => {
    setFilters((prev) => ({
      ...prev,
      page,
    }));
  }, []);

  const paginationItem: Pagination = useMemo(
    () => ({
      page: pagination?.page ?? 0,
      pageSize: pagination?.limit ?? 0,
      total: pagination?.total ?? 0,
      onChange: onPageChange,
      type: "Plans",
    }),
    [pagination?.page, pagination?.limit, pagination?.total, onPageChange],
  );

  const showError = (text: string) => {
    setMsg({ type: "error", text });
    setModalType({ isOpen: true, type: "error" });
  };

  const showSuccess = (text: string) => {
    setMsg({
      type: "success",
      text,
    });
    setModalType({
      isOpen: true,
      type: "success",
    });
  };

  const onClose = () => {
    setSelectedPlan(null);
    setMsg(null);
    setModalType({
      isOpen: false,
      type: null,
    });
  };

  const onAddPlan = async () => {
    setIsModalOpen(true);
  };

  const onView = async (row: IPlan) => {
    navigate(`/admin/plan-details/${row._id}`, {
      //   state: {
      //     modeId: row._id,
      //     title: row.title,
      //     subtitle: row.modeId,
      //   },
    });
  };

  const onDelete = (row: IPlan) => {
    setSelectedPlan(row);
    setModalType({
      isOpen: true,
      type: "danger",
    });
  };

  const handleDeletePlan = async () => {
    if (!selectedPlan) {
      return showError("Please select mode.");
    }
    setDeleteLoading(true);
    try {
      const response = await deletePlan(selectedPlan._id);
      if (response.success) {
        showSuccess(response?.message ?? "Plan deleted successfully.");
        setDeleteLoading(false);
        await getAllPlans({ loader: true });
      }
    } catch (error) {
      if (error instanceof ApiError) {
        showError(
          error.message ?? "Unable to delete plan. Please try again later.",
        );
      } else {
        showError("Something went wrong. Please try again later.");
      }
    } finally {
      setDeleteLoading(false);
    }
  };

  useEffect(() => {
    setFilters((prev) => {
      if (prev.search === debouncedSearch) return prev;

      return {
        ...prev,
        search: debouncedSearch,
        page: 1,
      };
    });
  }, [debouncedSearch]);

  useEffect(() => {
    getAllPlans({ loader: true }, filters);
  }, [filters, getAllPlans]);

  return (
    <>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Plans
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Manage assessment plans
            </p>
          </div>
          <Button onClick={onAddPlan} icon={Plus}>
            Add Mode
          </Button>
        </div>

        <Card>
          <div className="mb-6 flex items-center gap-3">
            <div className="flex-1 max-w-8xl">
              <Input
                icon={Search}
                placeholder="Search by code or name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onClear={() => setSearchTerm("")}
              />
            </div>
            <button
              onClick={() => setShowFilters((prev) => !prev)}
              className={`p-3 rounded-xl border ${showFilters ? "border-blue-700 dark:border-blue-800 bg-blue-600 dark:bg-blue-700 hover:bg-blue-300 dark:hover:bg-blue-400" : "border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"} transition`}
              title="Filters"
            >
              <Filter
                className={`w-5 h-5 ${showFilters ? "text-white" : "text-gray-600 dark:text-gray-300"}`}
              />
            </button>
          </div>
          {/* {showFilters && (
            <div className="bg-white mb-6 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <FilterSelectUI
                  value={filters.isActive || "All"}
                  onChange={(value: string) => {
                    setFilters((prev) => ({
                      ...prev,
                      isActive: value === "All" ? "" : value,
                      page: 1,
                    }));
                  }}
                  options={[
                    { value: "All", label: "Default" },
                    { value: "true", label: "Active Modes" },
                    { value: "false", label: "Inactive Modes" },
                  ]}
                  label="Modes Status"
                />
              </div>
            </div>
          )} */}
          <Table<IPlan>
            columns={columns}
            data={iPlans}
            // onEdit={(mode: Mode) => {
            //   setSelectedMode(mode);
            //   setShowEdit(true);
            // }}
            onRowClick={onView}
            onView={onView}
            onDelete={onDelete}
            loading={loading}
            pagination={paginationItem}
          />
        </Card>
      </div>
      <CreatePlanModal
        isModalOpen={isModalOpen}
        showError={showError}
        showSuccess={showSuccess}
        onClose={() => setIsModalOpen(false)}
      />
      <StatusModal
        isOpen={modalType.isOpen}
        onClose={onClose}
        type={modalType.type}
        loading={deleteLoading}
        title={
          modalType.type === "error"
            ? "Oops!"
            : modalType.type === "success"
              ? "Success!"
              : `Delete ${selectedPlan?.name}?`
        }
        message={
          modalType.type === "error" || modalType.type === "success"
            ? (msg?.text ?? "")
            : "Are you sure you want to delete this plan? This action cannot be undone."
        }
        confirmText={modalType.type === "danger" ? "Delete" : "OK"}
        cancelText={modalType.type === "danger" ? "Cancel" : ""}
        onConfirm={modalType.type === "danger" ? handleDeletePlan : onClose}
      />
    </>
  );
};

export default AdminPlansPage;
