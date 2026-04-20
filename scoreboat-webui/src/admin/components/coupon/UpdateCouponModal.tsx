import { useState, type FC } from "react";
import Modal from "../ui/Modal";
import type { Coupon, Plan } from "../../types";
import Input from "../ui/Input";
import FilterSelectUI from "../ui/FilterSelectUI";
import Button from "../ui/Button";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { ApiError } from "../../../utils/ApiError";
import { apiService } from "../../apiservice/api.service";
import { useAdmin } from "../../hooks/useAdmin";
import { toDateTimeLocal } from "../../../utils/formatedValues";
import { toISOStringWithTZ } from "../../utils/dateUtils";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  coupon: Coupon;
}

const UpdateCouponModal: FC<Props> = ({ isOpen, onClose, coupon }) => {
  const { iPlans, getCouponById } = useAdmin();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    code: coupon.code,
    title: coupon.title,
    description: coupon.description,
    discountType: String(coupon.discountType),
    discountValue: String(coupon.discountValue),
    maxDiscount: String(coupon.maxDiscount),
    minPurchase: String(coupon.minPurchase),
    usageLimit: coupon.usageLimit ? String(coupon.usageLimit) : "",
    startsAt: toDateTimeLocal(coupon.startsAt),
    expiresAt: toDateTimeLocal(coupon.expiresAt),
    applicablePlans: coupon.applicablePlans as Plan[],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (field: string, value: string) => {
    if (field === "code") {
      value = value.toUpperCase();
    }
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handlePlanToggle = (planId: string) => {
    setFormData((prev) => {
      const planIds = prev.applicablePlans.map((plan) => plan._id);

      const newPlanIds = planIds.includes(planId)
        ? planIds.filter((id) => id !== planId)
        : [...planIds, planId];

      const newPlans: Plan[] = iPlans
        .filter((p) => newPlanIds.includes(p._id))
        .map((p) => ({
          _id: p._id,
          code: p.code,
          name: p.name,
          price: Number(p.price),
        }));

      return {
        ...prev,
        applicablePlans: newPlans,
      };
    });
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.code.trim()) newErrors.code = "Code is required";
    if (!formData.title.trim()) newErrors.title = "Title is required";
    if (!formData.discountType)
      newErrors.discountType = "Discount type is required";
    if (!formData.discountValue)
      newErrors.discountValue = "Discount value is required";

    const discountValue = parseFloat(formData.discountValue);
    if (isNaN(discountValue) || discountValue < 0) {
      newErrors.discountValue = "Discount value must be a positive number";
    } else if (formData.discountType === "PERCENTAGE" && discountValue > 100) {
      newErrors.discountValue = "Percentage discount cannot exceed 100%";
    }

    if (formData.discountType === "PERCENTAGE" && formData.maxDiscount) {
      const maxDiscount = parseFloat(formData.maxDiscount);
      if (isNaN(maxDiscount) || maxDiscount < 0) {
        newErrors.maxDiscount = "Max discount must be a positive number";
      }
    }

    if (formData.minPurchase) {
      const minPurchase = parseFloat(formData.minPurchase);
      if (isNaN(minPurchase) || minPurchase < 0) {
        newErrors.minPurchase = "Min purchase must be a positive number";
      }
    }

    if (formData.usageLimit) {
      console.log(formData.usageLimit);
      const usageLimit = parseInt(formData.usageLimit);

      if (isNaN(usageLimit) || usageLimit < 1) {
        newErrors.usageLimit = "Usage limit must be at least 1";
      }
    }

    if (formData.startsAt && formData.expiresAt) {
      const startDate = new Date(formData.startsAt);
      const endDate = new Date(formData.expiresAt);
      if (startDate >= endDate) {
        newErrors.expiresAt = "Expiry date must be after start date";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleClose = () => {
    setErrors({});
    onClose();
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);

    try {
      const response = await apiService.updateCoupon(coupon._id, {
        ...formData,
        discountType: formData.discountType as "PERCENTAGE" | "FIXED",
        discountValue: parseFloat(formData.discountValue),
        maxDiscount: formData.maxDiscount
          ? parseFloat(formData.maxDiscount)
          : undefined,
        minPurchase: parseFloat(formData.minPurchase),
        usageLimit: formData.usageLimit
          ? parseInt(formData.usageLimit)
          : undefined,
        startsAt: toISOStringWithTZ(formData.startsAt) || undefined,
        expiresAt: toISOStringWithTZ(formData.expiresAt) || undefined,
        applicablePlans:
          formData.applicablePlans.length > 0
            ? formData.applicablePlans.map((plan) => plan._id)
            : undefined,
      });

      if (response.success) {
        toast.success(response?.message ?? "Coupon updated successfully");
        handleClose();
        await getCouponById(coupon._id, false);
      }
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Action failed");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Edit Coupon">
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Code"
            placeholder="Enter coupon code"
            value={formData.code}
            onChange={(e) => handleInputChange("code", e.target.value)}
            error={errors.code}
            className="uppercase"
          />
          <Input
            label="Title"
            placeholder="Enter coupon title"
            value={formData.title}
            onChange={(e) => handleInputChange("title", e.target.value)}
            error={errors.title}
          />
        </div>

        <Input
          label="Description"
          placeholder="Enter coupon description (optional)"
          value={formData.description}
          onChange={(e) => handleInputChange("description", e.target.value)}
          isTextArea
          rows={3}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FilterSelectUI
              label="Discount Type"
              value={formData.discountType}
              onChange={(value) => handleInputChange("discountType", value)}
              options={[
                { label: "Percentage", value: "PERCENTAGE" },
                { label: "Fixed Amount", value: "FIXED" },
              ]}
            />
            {errors.discountType && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {errors.discountType}
              </p>
            )}
          </div>
          <Input
            label="Discount Value"
            placeholder={
              formData.discountType === "PERCENTAGE" ? "e.g., 10" : "e.g., 100"
            }
            type="number"
            value={formData.discountValue}
            onChange={(e) => handleInputChange("discountValue", e.target.value)}
            error={errors.discountValue}
          />
        </div>

        {formData.discountType === "PERCENTAGE" && (
          <Input
            label="Max Discount (optional)"
            placeholder="Maximum discount amount"
            type="number"
            value={formData.maxDiscount}
            onChange={(e) => handleInputChange("maxDiscount", e.target.value)}
            error={errors.maxDiscount}
          />
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Min Purchase"
            placeholder="Minimum purchase amount"
            type="number"
            value={formData.minPurchase}
            onChange={(e) => handleInputChange("minPurchase", e.target.value)}
            error={errors.minPurchase}
          />
          <Input
            label="Usage Limit (optional)"
            placeholder="Maximum number of uses"
            type="number"
            value={formData.usageLimit}
            onChange={(e) => handleInputChange("usageLimit", e.target.value)}
            error={errors.usageLimit}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Start Date (optional)"
            type="datetime-local"
            value={formData.startsAt}
            onChange={(e) => handleInputChange("startsAt", e.target.value)}
          />
          <Input
            label="Expiry Date (optional)"
            type="datetime-local"
            value={formData.expiresAt}
            onChange={(e) => handleInputChange("expiresAt", e.target.value)}
            error={errors.expiresAt}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
            Applicable Plans (optional)
          </label>
          <div className="max-h-32 overflow-y-auto border border-gray-300 dark:border-gray-600 rounded-lg p-3">
            {iPlans.map((plan) => (
              <label
                key={plan._id}
                className="flex items-center space-x-2 mb-2"
              >
                <input
                  type="checkbox"
                  checked={formData.applicablePlans.some(
                    (p) => p._id === plan?._id,
                  )}
                  onChange={() => handlePlanToggle(plan._id)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-900 dark:text-white">
                  {plan.name} ({plan.code})
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <Button variant="secondary" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="animate-spin w-5 h-5" />
                Processing...
              </span>
            ) : (
              "Update Coupon"
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default UpdateCouponModal;
