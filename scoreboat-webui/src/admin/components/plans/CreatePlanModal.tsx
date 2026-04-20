import React, { useState } from "react";
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import Button from "../ui/Button";
import { Loader2 } from "lucide-react";
import type { CreatePlanPayload } from "../../types";
import { ApiError } from "../../../utils/ApiError";
import { useAdmin } from "../../hooks/useAdmin";

interface PlanModalProps {
  isModalOpen: boolean;
  showError: (text: string) => void;
  showSuccess: (text: string) => void;
  onClose: () => void;
}

const defaultPlanState: CreatePlanPayload = {
  code: "",
  name: "",
  price: 0,
  flashCardsPerWeek: 0,
  mockTestsTotal: undefined,
  examsTotal: undefined,
  mockTestsPerMonth: undefined,
  examsPerMonth: undefined,
  durationMonths: undefined,
  questionFormats: [],
};

const CreatePlanModal: React.FC<PlanModalProps> = ({
  isModalOpen,
  showError,
  showSuccess,
  onClose,
}) => {
  const { createPlan, getAllPlans } = useAdmin();
  const [planCreate, setPlanCreate] =
    useState<CreatePlanPayload>(defaultPlanState);
  const [createLoading, setCreateLoading] = useState(false);

  const onModalClose = () => {
    setPlanCreate(defaultPlanState);
    onClose();
  };

  const handleCreatePlan = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    console.log(planCreate);

    if (!planCreate.code.trim()) {
      return showError("Please enter plan code.");
    }

    if (!planCreate.name.trim()) {
      return showError("Please enter plan name.");
    }

    if (planCreate.price < 0) {
      return showError("Price cannot be negative.");
    }

    if (planCreate.flashCardsPerWeek <= 0) {
      return showError("Flash cards per week must be greater than 0.");
    }

    if (!planCreate.questionFormats.length) {
      return showError("Please select at least one question format.");
    }

    const isFreePlan = planCreate.price === 0;

    if (isFreePlan) {
      if (!planCreate.mockTestsTotal || planCreate.mockTestsTotal <= 0) {
        return showError("Please enter total mock tests for free plan.");
      }

      if (!planCreate.examsTotal || planCreate.examsTotal <= 0) {
        return showError("Please enter total exams for free plan.");
      }
    }

    if (!isFreePlan) {
      if (!planCreate.mockTestsPerMonth || planCreate.mockTestsPerMonth <= 0) {
        return showError("Please enter mock tests per month.");
      }

      if (!planCreate.examsPerMonth || planCreate.examsPerMonth <= 0) {
        return showError("Please enter exams per month.");
      }

      if (!planCreate.durationMonths || planCreate.durationMonths <= 0) {
        return showError("Please enter plan duration in months.");
      }
    }

    setCreateLoading(true);
    try {
      const response = await createPlan(planCreate);
      if (response?.success) {
        showSuccess(response?.message ?? "Plan created successfully.");
        onModalClose();
        setCreateLoading(false);
        await getAllPlans({ loader: true });
      }
    } catch (error) {
      if (error instanceof ApiError) {
        showError(
          error.message ?? "Unable to create plan. Please try again later.",
        );
      } else {
        showError("Something went wrong. Please try again later.");
      }
    } finally {
      setCreateLoading(false);
    }
  };

  return (
    <Modal isOpen={isModalOpen} onClose={onModalClose} title="Add New Plan">
      <form className="space-y-4" onSubmit={handleCreatePlan}>
        <Input
          label="Plan Code"
          placeholder="e.g., FREE, PRO, TRY"
          onChange={(e) =>
            setPlanCreate((prev) => ({
              ...prev,
              code: e.target.value.toUpperCase(),
            }))
          }
        />
        <Input
          label="Plan Name"
          placeholder="e.g., Free Tier, Pro Plan"
          onChange={(e) =>
            setPlanCreate((prev) => ({
              ...prev,
              name: e.target.value,
            }))
          }
        />

        <Input
          label="Price (₹)"
          type="number"
          placeholder="0"
          min={0}
          onChange={(e) =>
            setPlanCreate((prev) => ({
              ...prev,
              price: Number(e.target.value),
            }))
          }
        />

        <Input
          label="Flash Cards / Week"
          type="number"
          placeholder="0"
          min={0}
          onChange={(e) =>
            setPlanCreate((prev) => ({
              ...prev,
              flashCardsPerWeek: Number(e.target.value),
            }))
          }
        />

        <Input
          label="Question Formats"
          placeholder="e.g., 25,40,60"
          onChange={(e) =>
            setPlanCreate((prev) => ({
              ...prev,
              questionFormats: e.target.value
                .split(",")
                .map((v) => Number(v.trim()))
                .filter(Boolean),
            }))
          }
        />

        {planCreate.price === 0 && (
          <>
            <Input
              label="Total Mock Tests"
              type="number"
              placeholder="0"
              min={0}
              onChange={(e) =>
                setPlanCreate((prev) => ({
                  ...prev,
                  mockTestsTotal: Number(e.target.value),
                }))
              }
            />

            <Input
              label="Total Exams"
              type="number"
              min={0}
              placeholder="0"
              onChange={(e) =>
                setPlanCreate((prev) => ({
                  ...prev,
                  examsTotal: Number(e.target.value),
                }))
              }
            />
          </>
        )}

        {planCreate.price > 0 && (
          <>
            <Input
              label="Mock Tests / Month"
              type="number"
              min={0}
              placeholder="0"
              onChange={(e) =>
                setPlanCreate((prev) => ({
                  ...prev,
                  mockTestsPerMonth: Number(e.target.value),
                }))
              }
            />

            <Input
              label="Exams / Month"
              type="number"
              min={0}
              placeholder="0"
              onChange={(e) =>
                setPlanCreate((prev) => ({
                  ...prev,
                  examsPerMonth: Number(e.target.value),
                }))
              }
            />

            <Input
              label="Duration (Months)"
              type="number"
              min={1}
              placeholder="1"
              onChange={(e) =>
                setPlanCreate((prev) => ({
                  ...prev,
                  durationMonths: Number(e.target.value),
                }))
              }
            />
          </>
        )}

        <div className="flex gap-3 pt-4">
          <Button disabled={createLoading} variant="primary" className="flex-1">
            {createLoading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="animate-spin w-5 h-5" />
                Processing...
              </span>
            ) : (
              "Create Plan"
            )}
          </Button>
          <Button
            disabled={createLoading}
            variant="secondary"
            onClick={onModalClose}
          >
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default CreatePlanModal;
