import { useCallback, useEffect, useMemo, useState, type FC } from "react";
import { useAdmin } from "../../hooks/useAdmin";
import type {
  Column,
  Message,
  ModalStatus,
  SubscriptionDetails,
  SubscriptionFilters,
  SubscriptionSummary,
} from "../../types";
import StatusModal from "../../components/ui/StatusModal";
import { useNavigate } from "react-router-dom";
import Button from "../../components/ui/Button";
import { Download, Filter, Loader2, Search } from "lucide-react";
import Card from "../../components/ui/Card";
import Table, { type Pagination } from "../../components/ui/Table";
import { convertToCSV, formatDate, formatDateUTC } from "../../utils/formatted";
import { ApiError } from "../../../utils/ApiError";
import { useDebounce } from "../../hooks/useDebounce";
import FilterSelectUI from "../../components/ui/FilterSelectUI";
import {
  ActiveStatus,
  ExpiredStatus,
  PlanType,
  SortBy,
} from "../../utils/filterUtils";
import Input from "../../components/ui/Input";

const SubscriptionPage: FC = () => {
  const {
    getAllSubscriptions,
    subscriptionsDetails,
    loading,
    pagination,
    exportSubscriptions,
  } = useAdmin();
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<SubscriptionFilters>({
    page: 1,
    limit: 20,
    search: "",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  const [msg, setMsg] = useState<Message | null>(null);
  const [modalType, setModalType] = useState<ModalStatus>({
    isOpen: false,
    type: null,
  });
  const [exportLoading, setExportLoading] = useState(false);

  const debouncedSearch = useDebounce(searchTerm, 500);

  const columns: Column<SubscriptionDetails>[] = [
    { key: "planType", label: "Plan" },
    {
      key: "totalExams",
      label: "Total Exams",
    },
    {
      key: "examsRemaining",
      label: "Remaining",
    },
    {
      key: "examsUsed",
      label: "Used",
    },
    {
      key: "startDate",
      label: "Start",
      render: (row) => (
        <span>{row.startDate ? formatDateUTC(row.startDate) : "N/A"}</span>
      ),
    },
    {
      key: "expiryDate",
      label: "Expire",
      render: (row) => (
        <span>{row.expiryDate ? formatDateUTC(row.expiryDate) : "N/A"}</span>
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
    {
      key: "paymentId",
      label: "Payment ID",
      render: (row) => (
        <span>{row.paymentId ? row.paymentId?.razorpayPaymentId : "N/A"}</span>
      ),
    },
    {
      key: "createdAt",
      label: "Created At",
      render: (row) => (
        <span>{row.createdAt ? formatDate(row.createdAt) : "N/A"}</span>
      ),
    },
    {
      key: "updatedAt",
      label: "Updated At",
      render: (row) => (
        <span>{row.updatedAt ? formatDate(row.updatedAt) : "N/A"}</span>
      ),
    },
  ];

  const onPageChange = useCallback(async (page: number) => {
    setFilters((prev) => ({
      ...prev,
      page,
    }));
  }, []);

  const paginationItem: Pagination = useMemo(
    () => ({
      page: pagination?.page ?? 1,
      pageSize: pagination?.limit ?? 20,
      total: pagination?.total ?? 0,
      onChange: onPageChange,
      type: "Subscriptions",
    }),
    [pagination?.page, pagination?.limit, pagination?.total, onPageChange],
  );

  const onView = (row: SubscriptionDetails) => {
    navigate(`/admin/subscription-details/${row._id}`);
  };

  const onClose = () => {
    setMsg(null);
    setModalType({
      isOpen: false,
      type: null,
    });
  };

  const handleExport = async () => {
    setExportLoading(true);
    try {
      const response = await exportSubscriptions(filters);

      if (response.success && response.data) {
        const csv = convertToCSV(response.data as SubscriptionSummary[]);
        const blob = new Blob([csv], { type: "text/csv" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `subscriptions_${new Date().toISOString()}.csv`;
        a.click();
        setMsg({
          type: "success",
          text: "Subscriptions exported successfully",
        });
        setModalType({
          isOpen: true,
          type: "success",
        });
      }
    } catch (error) {
      if (error instanceof ApiError) {
        setMsg({
          type: "error",
          text:
            error.message ??
            "Failed to export subscriptions. Please try again later.",
        });
      } else {
        setMsg({
          type: "error",
          text: "Something went wrong. Please try again later.",
        });
      }
      setModalType({
        isOpen: true,
        type: "error",
      });
    } finally {
      setExportLoading(false);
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
    getAllSubscriptions({ loader: true }, filters);
  }, [filters, getAllSubscriptions]);

  return (
    <>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              All Subscriptions
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Manage all subscriptions in your system
            </p>
          </div>
          <Button
            onClick={handleExport}
            disabled={exportLoading}
            icon={exportLoading ? Loader2 : Download}
            loading={exportLoading}
          >
            {exportLoading ? "Exporting..." : "Export CSV"}
          </Button>
        </div>

        <Card>
          <div className="mb-6 flex items-center gap-3">
            <div className="flex-1 max-w-8xl">
              <Input
                icon={Search}
                placeholder="Search by name or eamil..."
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
          {showFilters && (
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
                  options={ActiveStatus}
                  label="Status"
                />
                <FilterSelectUI
                  value={filters.planType || "All"}
                  onChange={(value: string) => {
                    setFilters((prev) => ({
                      ...prev,
                      planType: value === "All" ? "" : value,
                      page: 1,
                    }));
                  }}
                  options={PlanType}
                  label="Plans"
                />
                <FilterSelectUI
                  value={filters.sortBy || "All"}
                  onChange={(value: string) => {
                    setFilters((prev) => ({
                      ...prev,
                      sortBy: value === "All" ? "" : value,
                      page: 1,
                    }));
                  }}
                  options={SortBy}
                  label="Sort By"
                />
                <FilterSelectUI
                  value={filters.expiryStatus || "All"}
                  onChange={(value: string) => {
                    setFilters((prev) => ({
                      ...prev,
                      expiryStatus: value === "All" ? "" : value,
                      page: 1,
                    }));
                  }}
                  options={ExpiredStatus}
                  label="Expired Status"
                />
              </div>
            </div>
          )}
          <Table<SubscriptionDetails>
            columns={columns}
            data={subscriptionsDetails}
            onRowClick={onView}
            onView={onView}
            loading={loading}
            pagination={paginationItem}
          />
        </Card>
      </div>
      <StatusModal
        isOpen={modalType.isOpen}
        onClose={onClose}
        type={modalType.type}
        title={modalType.type === "error" ? "Oops!" : "Success!"}
        message={msg?.text ?? ""}
        confirmText={"OK"}
        cancelText={""}
        onConfirm={onClose}
      />
    </>
  );
};

export default SubscriptionPage;
