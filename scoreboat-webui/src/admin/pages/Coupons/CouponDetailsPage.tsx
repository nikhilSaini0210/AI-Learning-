import { useEffect, useState, type FC } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import { apiService } from "../../apiservice/api.service";
import { useAdmin } from "../../hooks/useAdmin";
import BackButton from "../../components/ui/BackButton";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Loader from "../../components/ui/Loader";
import EmptyState from "../../components/ui/EmptyState";
import ProgressRing from "../../components/ui/ProgressRing";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  Ticket,
  Percent,
  DollarSign,
  Layers,
  ClipboardList,
  Sparkles,
  User,
  Loader2,
} from "lucide-react";
import { formatDate, formatDateUTC } from "../../utils/formatted";
import StatusModal from "../../components/ui/StatusModal";
import { ApiError } from "../../../utils/ApiError";
import UpdateCouponModal from "../../components/coupon/UpdateCouponModal";

const CouponDetailsPage: FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getCouponById, coupon, loading, iPlans, getAllPlans } = useAdmin();
  const [isUpdateModal, setIsUpdateModal] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [tloading, setTloading] = useState(false);

  useEffect(() => {
    if (id) {
      getCouponById(id, true);
    }
  }, [getCouponById, id]);

  const handleEdit = () => {
    setIsUpdateModal(true);
    if (!iPlans.length) {
      getAllPlans();
    }
  };

  const handleToggleActive = async () => {
    setTloading(true);
    try {
      const res = await apiService.toggleCouponStatus(coupon?._id ?? "");
      if (res.success) {
        toast.success(
          res.message ??
            `Coupon ${coupon?.isActive ? "deactivated" : "activated"}`,
        );
        if (id) {
          await getCouponById(id, false);
        }
      }
    } catch (err) {
      if (err instanceof ApiError) {
        toast.error(err.message);
      } else {
        toast.error("Unable to change status. Please try again later.");
      }
    } finally {
      setTloading(false);
    }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      const res = await apiService.deleteCoupon(coupon?._id ?? "");
      if (res.success) {
        toast.success(res.message ?? "Coupon deleted successfully");
        setIsStatusModalOpen(false);
        navigate("/admin/coupons");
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader size="lg" text="Loading coupon details..." />
      </div>
    );
  }

  if (!coupon) {
    return (
      <div className="flex items-center justify-center min-h-screen px-4">
        <div className="text-center">
          <XCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Coupon Not Found
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            The coupon you are looking for does not exist or has been removed.
          </p>
        </div>
      </div>
    );
  }

  const now = new Date();
  const startsAt = new Date(coupon.startsAt);
  const expiresAt = coupon.expiresAt ? new Date(coupon.expiresAt) : null;
  const isExpired = expiresAt ? now > expiresAt : false;
  const isUpcoming = now < startsAt;
  const statusText = isExpired
    ? "Expired"
    : isUpcoming
      ? "Scheduled"
      : "Active";
  const statusGradient = isExpired
    ? "from-red-500 to-rose-600"
    : isUpcoming
      ? "from-blue-500 to-indigo-600"
      : "from-emerald-500 to-green-600";
  const statusIcon = isExpired ? (
    <XCircle className="w-6 h-6 text-white" />
  ) : isUpcoming ? (
    <Clock className="w-6 h-6 text-white" />
  ) : (
    <CheckCircle className="w-6 h-6 text-white" />
  );

  const usagePercentage = coupon.usageLimit
    ? Math.min(Math.round((coupon.usedCount / coupon.usageLimit) * 100), 100)
    : 0;

  return (
    <>
      <div className="max-w-8xl mx-auto">
        <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-cyan-400/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-violet-400/10 rounded-full blur-3xl animate-pulse delay-1000" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className={`bg-linear-to-br ${statusGradient} rounded-3xl shadow-2xl overflow-hidden mb-8 relative`}
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />

            <div className="relative px-8 py-10">
              <div className="mb-6">
                <BackButton title="Back" />
              </div>

              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-8">
                <div className="flex items-center gap-4">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 220, delay: 0.2 }}
                    className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg"
                  >
                    <Ticket className="w-8 h-8 text-white" />
                  </motion.div>

                  <div>
                    <motion.h1
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 }}
                      className="text-4xl font-bold text-white mb-1 tracking-tight"
                    >
                      {coupon.title}
                    </motion.h1>
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 }}
                      className="flex flex-wrap gap-3 items-center text-white/90"
                    >
                      <span className="text-sm uppercase tracking-[0.2em] text-white/80">
                        {coupon.code}
                      </span>
                      <Badge
                        variant={isExpired ? "danger" : "secondary"}
                        className="bg-white/20 text-white"
                      >
                        {statusText}
                      </Badge>
                      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white text-sm">
                        {statusIcon}
                        <span>
                          {coupon.discountType === "PERCENTAGE"
                            ? "Percentage"
                            : "Fixed amount"}
                        </span>
                      </span>
                    </motion.div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                  <Button
                    disabled={tloading}
                    variant="secondary"
                    size="sm"
                    onClick={handleEdit}
                  >
                    Edit
                  </Button>
                  <Button
                    variant={coupon?.isActive ? "warning" : "success"}
                    size="sm"
                    onClick={handleToggleActive}
                    disabled={tloading}
                  >
                    {tloading ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 className="animate-spin w-5 h-5" />
                        Processing...
                      </span>
                    ) : coupon?.isActive ? (
                      "Deactivate"
                    ) : (
                      "Activate"
                    )}
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    disabled={tloading}
                    onClick={() => {
                      setIsStatusModalOpen(true);
                    }}
                  >
                    Delete
                  </Button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-md">
                  <div className="rounded-3xl bg-white/15 border border-white/10 p-5 backdrop-blur-sm">
                    <p className="text-sm text-white/75">Discount</p>
                    <p className="text-3xl font-bold text-white mt-2">
                      {coupon.discountType === "PERCENTAGE"
                        ? `${coupon.discountValue}%`
                        : `₹${coupon.discountValue}`}
                    </p>
                    {coupon.discountType === "PERCENTAGE" &&
                      coupon.maxDiscount !== null && (
                        <p className="text-sm text-white/70 mt-2">
                          Max discount ₹{coupon.maxDiscount}
                        </p>
                      )}
                  </div>
                  <div className="rounded-3xl bg-white/15 border border-white/10 p-5 backdrop-blur-sm">
                    <p className="text-sm text-white/75">Usage</p>
                    <p className="text-3xl font-bold text-white mt-2">
                      {coupon.usageLimit === null
                        ? "Unlimited"
                        : coupon.usageLimit}
                    </p>
                    <p className="text-sm text-white/70 mt-2">
                      Used {coupon.usedCount} time
                      {coupon.usedCount === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                <div className="lg:col-span-2 rounded-3xl bg-white dark:bg-slate-900 shadow-xl p-6 border border-white/10">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Coupon summary
                  </h2>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                    {coupon.description ??
                      "No description provided for this coupon."}
                  </p>
                  <div className="grid grid-cols-2 gap-4 mt-6">
                    <div className="rounded-3xl bg-slate-50 dark:bg-slate-800 p-4">
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Minimum purchase
                      </p>
                      <p className="mt-2 text-lg font-semibold text-gray-900 dark:text-white">
                        ₹{coupon.minPurchase}
                      </p>
                    </div>
                    <div className="rounded-3xl bg-slate-50 dark:bg-slate-800 p-4">
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Starts at
                      </p>
                      <p className="mt-2 text-lg font-semibold text-gray-900 dark:text-white">
                        {formatDate(coupon.startsAt)}
                      </p>
                    </div>
                    <div className="rounded-3xl bg-slate-50 dark:bg-slate-800 p-4">
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Expires at
                      </p>
                      <p className="mt-2 text-lg font-semibold text-gray-900 dark:text-white">
                        {coupon?.expiresAt
                          ? formatDate(coupon?.expiresAt)
                          : "No expiry"}
                      </p>
                    </div>
                    <div className="rounded-3xl bg-slate-50 dark:bg-slate-800 p-4">
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Created by
                      </p>
                      <p className="mt-2 text-lg font-semibold text-gray-900 dark:text-white">
                        {coupon.createdBy.username}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl bg-white dark:bg-slate-900 shadow-xl p-6 border border-white/10">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-5">
                    Usage progress
                  </h2>
                  <div className="flex flex-col items-center gap-5">
                    <ProgressRing
                      percentage={
                        coupon.usageLimit === null ? 100 : usagePercentage
                      }
                      color={isExpired ? "#ef4444" : "#22c55e"}
                    />
                    <div className="text-center">
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Used
                      </p>
                      <p className="text-3xl font-bold text-gray-900 dark:text-white">
                        {coupon.usedCount}
                        {coupon.usageLimit !== null
                          ? ` / ${coupon.usageLimit}`
                          : ""}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {coupon.usageLimit === null
                          ? "Unlimited usage"
                          : `${usagePercentage}% used`}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="lg:col-span-2 space-y-6"
            >
              <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-6 border border-gray-200/50 dark:border-white/10">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-[0.2em]">
                      Coupon details
                    </p>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                      Detailed breakdown
                    </h3>
                  </div>
                  <Badge variant={coupon.isActive ? "success" : "danger"}>
                    {coupon.isActive ? "Live" : "Inactive"}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="rounded-3xl bg-slate-50 dark:bg-slate-800 p-4">
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Coupon code
                      </p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {coupon.code}
                      </p>
                    </div>
                    <div className="rounded-3xl bg-slate-50 dark:bg-slate-800 p-4">
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Discount type
                      </p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {coupon.discountType}
                      </p>
                    </div>
                    <div className="rounded-3xl bg-slate-50 dark:bg-slate-800 p-4">
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Max discount
                      </p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {coupon.discountType === "PERCENTAGE"
                          ? `₹${coupon.maxDiscount ?? 0}`
                          : "Not applicable"}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-3xl bg-slate-50 dark:bg-slate-800 p-4">
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Created on
                      </p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {formatDateUTC(coupon.createdAt)}
                      </p>
                    </div>
                    <div className="rounded-3xl bg-slate-50 dark:bg-slate-800 p-4">
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Updated on
                      </p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {formatDateUTC(coupon.updatedAt)}
                      </p>
                    </div>
                    <div className="rounded-3xl bg-slate-50 dark:bg-slate-800 p-4">
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Applicable plans
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {coupon.applicablePlans.length ? (
                          coupon.applicablePlans.map((plan) => (
                            <Badge
                              key={plan._id}
                              variant="secondary"
                              className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                            >
                              {plan.name}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            All plans
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-6 border border-gray-200/50 dark:border-white/10">
                <div className="flex items-center gap-3 mb-6">
                  <ClipboardList className="w-5 h-5 text-blue-600" />
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    Usage history
                  </h3>
                </div>

                {coupon.usageHistory.length ? (
                  <div className="space-y-4">
                    {coupon.usageHistory.map((entry, index) => (
                      <motion.div
                        key={`${entry.orderId}-${index}`}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: index * 0.05 }}
                        className="rounded-3xl bg-slate-50 dark:bg-slate-800 p-4 border border-gray-200/70 dark:border-white/10"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                          <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              Order ID
                            </p>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {entry.orderId}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              Discount applied
                            </p>
                            <p className="font-medium text-gray-900 dark:text-white">
                              ₹{entry.discountApplied}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              Used at
                            </p>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {formatDateUTC(entry.usedAt)}
                            </p>
                          </div>
                        </div>
                        <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                          <User className="w-3.5 h-3.5" />
                          {entry.userId}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={ClipboardList}
                    iconColor="text-blue-600 dark:text-blue-400"
                    title="No usage history"
                    description="This coupon has not been applied yet. Usage entries will appear here once it is used."
                  />
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="space-y-6"
            >
              <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-6 border border-gray-200/50 dark:border-white/10">
                <div className="flex items-center gap-3 mb-4">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    Quick stats
                  </h3>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  <div className="rounded-3xl bg-slate-50 dark:bg-slate-800 p-4">
                    <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 mb-2">
                      <Percent className="w-4 h-4" />
                      <span className="text-sm">Discount value</span>
                    </div>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">
                      {coupon.discountType === "PERCENTAGE"
                        ? `${coupon.discountValue}%`
                        : `₹${coupon.discountValue}`}
                    </p>
                  </div>
                  <div className="rounded-3xl bg-slate-50 dark:bg-slate-800 p-4">
                    <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 mb-2">
                      <DollarSign className="w-4 h-4" />
                      <span className="text-sm">Minimum purchase</span>
                    </div>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">
                      ₹{coupon.minPurchase}
                    </p>
                  </div>
                  <div className="rounded-3xl bg-slate-50 dark:bg-slate-800 p-4">
                    <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 mb-2">
                      <Layers className="w-4 h-4" />
                      <span className="text-sm">Plan coverage</span>
                    </div>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">
                      {coupon.applicablePlans.length
                        ? coupon.applicablePlans.length
                        : "All plans"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-6 border border-gray-200/50 dark:border-white/10">
                <div className="flex items-center gap-3 mb-4">
                  <Calendar className="w-5 h-5 text-sky-600" />
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    Validity
                  </h3>
                </div>
                <div className="space-y-4">
                  <div className="rounded-3xl bg-slate-50 dark:bg-slate-800 p-4">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Started
                    </p>
                    <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                      {formatDateUTC(coupon.startsAt)}
                    </p>
                  </div>
                  <div className="rounded-3xl bg-slate-50 dark:bg-slate-800 p-4">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Expires
                    </p>
                    <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                      {expiresAt
                        ? formatDateUTC(coupon?.expiresAt)
                        : "Never expires"}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
      {coupon && (
        <UpdateCouponModal
          isOpen={isUpdateModal}
          onClose={() => setIsUpdateModal(false)}
          coupon={coupon}
        />
      )}
      <StatusModal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        type={"danger"}
        loading={deleteLoading}
        title={`Delete ${coupon?.code}?`}
        message={
          "Are you sure you want to delete this plan? This action cannot be undone."
        }
        confirmText={"Delete"}
        cancelText={"Cancel"}
        onConfirm={handleDelete}
      />
    </>
  );
};

export default CouponDetailsPage;
