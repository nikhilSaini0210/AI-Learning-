import { useCallback, useEffect, useMemo, useState, type FC } from "react";
import Button from "../../components/ui/Button";
import { Filter, Plus, Search } from "lucide-react";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import { useAdmin } from "../../hooks/useAdmin";
import CreateCouponModal from "../../components/coupon/CreateCouponModal";
import type { Column, Coupon } from "../../types";
import Table, { type Pagination } from "../../components/ui/Table";
import { useDebounce } from "../../hooks/useDebounce";
import { formatDateUTC } from "../../utils/formatted";
import { useNavigate } from "react-router-dom";
import StatusModal from "../../components/ui/StatusModal";
import toast from "react-hot-toast";
import { ApiError } from "../../../utils/ApiError";
import { apiService } from "../../apiservice/api.service";
import FilterSelectUI from "../../components/ui/FilterSelectUI";

interface CouponFilters {
  search?: string;
  isActive?: boolean;
  discountType?: "PERCENTAGE" | "FIXED";
}

interface PaginationState {
  page: number;
  limit: number;
  sortBy: string;
  sortOrder: "asc" | "desc";
}

const CouponPage: FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [filters, setFilters] = useState<CouponFilters>({
    isActive: undefined,
    discountType: undefined,
  });
  const [paginations, setPaginations] = useState<PaginationState>({
    page: 1,
    limit: 20,
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { iPlans, getAllPlans, getAllCoupons, coupons, pagination, loading } =
    useAdmin();

  const debouncedSearch = useDebounce(searchTerm, 500);

  const columns: Column<Coupon>[] = [
    {
      key: "code",
      label: "Code",
    },
    { key: "discountType", label: "Type" },
    {
      key: "discountValue",
      label: "Discount",
      render: (row) => (
        <span>
          {row.discountType === "PERCENTAGE"
            ? `${row.discountValue}.00%`
            : `₹ ${row.discountValue}.00`}
        </span>
      ),
    },
    { key: "maxDiscount", label: "Max Discount" },
    {
      key: "usageLimit",
      label: "Limit",
      render: (row) => (
        <span>{row.usageLimit ? `${row.usageLimit}` : `Unlimited`}</span>
      ),
    },
    { key: "usedCount", label: "Used" },
    {
      key: "applicablePlans",
      label: "Apply In",
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.applicablePlans?.length ? (
            row.applicablePlans.map((q) => (
              <span
                key={q._id}
                className="px-2 py-0.5 text-xs rounded bg-indigo-100 text-indigo-700"
              >
                {q.code}
              </span>
            ))
          ) : (
            <span>-</span>
          )}
        </div>
      ),
    },
    {
      key: "startsAt",
      label: "Start",
      render: (row) => <span>{formatDateUTC(row?.startsAt)}</span>,
    },
    {
      key: "expiresAt",
      label: "End",
      render: (row) => <span>{formatDateUTC(row.expiresAt)}</span>,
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
    setPaginations((prev) => ({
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
    [pagination, onPageChange],
  );

  const onAddCoupon = () => {
    setIsAddModalOpen(true);
    if (!iPlans.length) {
      getAllPlans();
    }
  };

  const handleCloseModal = () => {
    setIsAddModalOpen(false);
  };

  const onView = (row: Coupon) => {
    navigate(`/admin/coupons-details/${row._id}`);
  };

  const onDelete = (row: Coupon) => {
    setSelectedCoupon(row);
    setIsStatusModalOpen(true);
  };

  const onClose = () => {
    setSelectedCoupon(null);
    setIsStatusModalOpen(false);
  };

  const handleDeleteCoupon = async () => {
    if (!selectedCoupon) {
      toast.error("Please select coupon");
      return;
    }

    setDeleteLoading(true);
    try {
      const res = await apiService.deleteCoupon(selectedCoupon?._id);
      if (res.success) {
        toast.success(res.message ?? "Coupon deleted successfully.");
        onClose();
        await getAllCoupons({});
      }
    } catch (err) {
      if (err instanceof ApiError) {
        toast.error(err.message);
      } else {
        toast.error("Unable to delete coupon. Please try again later.");
      }
    } finally {
      setDeleteLoading(false);
    }
  };

  const buildParams = useCallback(
    () => ({
      search: debouncedSearch || undefined,
      ...filters,
      ...paginations,
    }),
    [debouncedSearch, filters, paginations],
  );

  useEffect(() => {
    getAllCoupons(buildParams());
  }, [buildParams, getAllCoupons]);

  return (
    <>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Coupons
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Manage assessment coupons
            </p>
          </div>
          <Button onClick={onAddCoupon} icon={Plus}>
            Add Coupon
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
          {showFilters && (
            <div className="bg-white mb-6 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <FilterSelectUI
                  value={
                    filters.isActive === undefined
                      ? "All"
                      : filters.isActive
                        ? "active"
                        : "inactive"
                  }
                  onChange={(value: string) => {
                    setFilters((prev) => ({
                      ...prev,
                      isActive:
                        value === "All"
                          ? undefined
                          : value === "active"
                            ? true
                            : false,
                    }));
                    setPaginations((prev) => ({
                      ...prev,
                      page: 1,
                    }));
                  }}
                  options={[
                    { value: "All", label: "Default" },
                    { value: "active", label: "Active Coupons" },
                    { value: "inactive", label: "Inactive Coupons" },
                  ]}
                  label="Coupons Status"
                />

                <FilterSelectUI
                  value={
                    filters.discountType === undefined
                      ? "All"
                      : filters.discountType
                  }
                  onChange={(value: string) => {
                    setFilters((prev) => ({
                      ...prev,
                      discountType:
                        value === "All"
                          ? undefined
                          : (value as "PERCENTAGE" | "FIXED"),
                    }));
                    setPaginations((prev) => ({
                      ...prev,
                      page: 1,
                    }));
                  }}
                  options={[
                    { value: "All", label: "Default" },
                    { value: "PERCENTAGE", label: "PERCENTAGE" },
                    { value: "FIXED", label: "FIXED" },
                  ]}
                  label="Discount Type"
                />
              </div>
            </div>
          )}
          <Table<Coupon>
            columns={columns}
            data={coupons}
            onRowClick={onView}
            onView={onView}
            onDelete={onDelete}
            loading={loading}
            pagination={paginationItem}
          />
        </Card>
      </div>
      <CreateCouponModal isOpen={isAddModalOpen} onClose={handleCloseModal} />

      <StatusModal
        isOpen={isStatusModalOpen}
        onClose={onClose}
        type={"danger"}
        loading={deleteLoading}
        title={`Delete ${selectedCoupon?.code}?`}
        message={
          "Are you sure you want to delete this plan? This action cannot be undone."
        }
        confirmText={"Delete"}
        cancelText={"Cancel"}
        onConfirm={handleDeleteCoupon}
      />
    </>
  );
};

export default CouponPage;
