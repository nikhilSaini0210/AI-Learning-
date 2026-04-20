import { Download, Filter, Loader2, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type FC } from "react";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Table, { type Pagination } from "../../components/ui/Table";
import { useAdmin } from "../../hooks/useAdmin";
import type {
  Column,
  Message,
  ModalStatus,
  PaymentDetails,
  PaymentFilters,
  PaymentRecord,
} from "../../types";
import { convertToCSV, formatDate, formatINR } from "../../utils/formatted";
import { statusClasses } from "../../utils/sbs";
import { useNavigate } from "react-router-dom";
import StatusModal from "../../components/ui/StatusModal";
import { ApiError } from "../../../utils/ApiError";
import Input from "../../components/ui/Input";
import FilterSelectUI from "../../components/ui/FilterSelectUI";
import { PlanType, SortBy, PaymentStatus } from "../../utils/filterUtils";
import { useDebounce } from "../../hooks/useDebounce";
import CalendarFilter from "../../components/ui/CalendarFilter";

const PaymentsListPage: FC = () => {
  const {
    getAllPayments,
    paymentsDetails,
    loading,
    pagination,
    exportPayments,
  } = useAdmin();
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<PaymentFilters>({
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

  const columns: Column<PaymentDetails>[] = [
    { key: "email", label: "Email" },
    {
      key: "amount",
      label: "Amount",
      render: (row) => (
        <span>{row.amount ? formatINR(row.amount) : "N/A"}</span>
      ),
    },
    {
      key: "planType",
      label: "Plan",
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium ${
            statusClasses[row.status] ??
            "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
          }`}
        >
          {row.status}
        </span>
      ),
    },
    {
      key: "razorpayOrderId",
      label: "Order Id",
    },
    {
      key: "razorpayPaymentId",
      label: "Payment ID",
    },
    {
      key: "paymentMethod",
      label: "Payment Method",
      render: (row) => (
        <span className="uppercase">
          {(row.paymentMethod ?? "N/A").toString()}
        </span>
      ),
    },
    {
      key: "paidAt",
      label: "Paid At",
      render: (row) => (
        <span>{row.paidAt ? formatDate(row.paidAt) : "N/A"}</span>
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
      type: "Payments",
    }),
    [pagination?.page, pagination?.limit, pagination?.total, onPageChange],
  );

  const onView = (row: PaymentDetails) => {
    navigate(`/admin/payment-details/${row._id}`);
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
      const response = await exportPayments(filters);

      if (response.success && response.data) {
        const csv = convertToCSV(response.data as PaymentRecord[]);
        const blob = new Blob([csv], { type: "text/csv" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `payments_${new Date().toISOString()}.csv`;
        a.click();
        setMsg({
          type: "success",
          text: "Payments exported successfully",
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
            "Failed to export payments. Please try again later.",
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
    getAllPayments({ loader: true }, filters);
  }, [filters, getAllPayments]);

  return (
    <>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              All Payments
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Manage all payments in your system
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
                placeholder="Search by email, order id or payment id..."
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
                <CalendarFilter
                  label="Payment Date"
                  value={filters.paidAt}
                  onChange={(date) =>
                    setFilters((prev) => ({
                      ...prev,
                      paidAt: date ?? "",
                      page: 1,
                    }))
                  }
                />
                <FilterSelectUI
                  value={filters.status || "All"}
                  onChange={(value: string) => {
                    setFilters((prev) => ({
                      ...prev,
                      status: value === "All" ? "" : value,
                      page: 1,
                    }));
                  }}
                  options={PaymentStatus}
                  label="Payment Status"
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
              </div>
            </div>
          )}
          <Table<PaymentDetails>
            columns={columns}
            data={paymentsDetails}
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

export default PaymentsListPage;
