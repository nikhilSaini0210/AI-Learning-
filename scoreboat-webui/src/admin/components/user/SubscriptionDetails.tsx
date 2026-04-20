import React from "react";
import type { Subscription } from "../../types";
import Card from "../ui/Card";
import { TicketCheck, Power, Loader2, Eye } from "lucide-react";
import InfoRow from "../ui/InfoRow";
import Badge from "../ui/Badge";
import { formatDateUTC } from "../../utils/formatted";
import Button from "../ui/Button";
import { useNavigate } from "react-router-dom";

interface Props {
  subscription: Subscription;
  onToggleStatus?: (id: string, isActive: boolean) => void;
  loading?: boolean;
  onchangePlan: () => void;
}

const SubscriptionDetails: React.FC<Props> = ({
  subscription,
  onToggleStatus,
  loading,
  onchangePlan,
}) => {
  const navigate = useNavigate();
  const isActive = subscription.isActive;
  const plan = subscription?.planType ?? "FREE";
  const examsPerMonth = subscription?.examsPerMonth ?? 0;
  const examsUsedThisMonth = subscription?.examsUsedThisMonth ?? 0;
  const mockTestsPerMonth = subscription?.mockTestsPerMonth ?? 0;
  const mockTestsUsedThisMonth = subscription?.mockTestsUsedThisMonth ?? 0;

  const onViewDetails = (id: string) => {
    navigate(`/admin/subscription-details/${id}`);
  };

  return (
    <Card className="p-6 relative">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
          <TicketCheck className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          Subscription Details
        </h3>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            className="flex items-center gap-1"
            onClick={() => onViewDetails(subscription._id)}
          >
            <Eye className="w-4 h-4" />
            View
          </Button>
          {onToggleStatus && (
            <Button
              variant={isActive ? "danger" : "success"}
              size="sm"
              disabled={loading}
              className="flex items-center gap-1"
              onClick={() => onToggleStatus(subscription._id, isActive)}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  <Power className="w-4 h-4" />
                  {isActive ? "Deactivate" : "Activate"}
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      <dl className="space-y-3">
        <InfoRow label="Plan Type" value={plan} />

        <InfoRow
          label="Status"
          value={
            isActive ? (
              <Badge variant="success">Active</Badge>
            ) : (
              <Badge variant="danger">Inactive</Badge>
            )
          }
        />

        <InfoRow
          label="Start Date"
          value={formatDateUTC(subscription.startDate)}
        />

        <InfoRow
          label="Expiry Date"
          value={formatDateUTC(subscription.expiryDate)}
        />

        <div className="mt-4">
          <p className="text-sm font-medium mb-1 text-gray-500 dark:text-gray-400">
            Total Exams Usage
          </p>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
            <div
              className="bg-linear-to-r from-blue-600 to-purple-600 h-2.5 rounded-full transition-all"
              style={{
                width: `${
                  (subscription.examsUsed / subscription.totalExams) * 100
                }%`,
              }}
            />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {subscription.examsUsed} / {subscription.totalExams} used
          </p>
        </div>

        {plan !== "FREE" && examsPerMonth > 0 && (
          <div className="mt-4">
            <p className="text-sm font-medium mb-1 text-gray-500 dark:text-gray-400">
              Monthly Exams Usage
            </p>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
              <div
                className="bg-linear-to-r from-green-500 to-emerald-500 h-2.5 rounded-full transition-all"
                style={{
                  width: `${(examsUsedThisMonth / examsPerMonth) * 100}%`,
                }}
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {examsUsedThisMonth} / {examsPerMonth} used this month
            </p>
          </div>
        )}

        <div className="mt-4">
          <p className="text-sm font-medium mb-1 text-gray-500 dark:text-gray-400">
            Total Mock Tests Usage
          </p>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
            <div
              className="bg-linear-to-r from-blue-600 to-purple-600 h-2.5 rounded-full transition-all"
              style={{
                width: `${
                  (subscription.mockTestsUsed / subscription.totalMockTests) *
                  100
                }%`,
              }}
            />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {subscription.mockTestsUsed} / {subscription.totalMockTests} used
          </p>
        </div>

        {plan !== "FREE" && mockTestsPerMonth > 0 && (
          <div className="mt-4">
            <p className="text-sm font-medium mb-1 text-gray-500 dark:text-gray-400">
              Monthly Mock Tests Usage
            </p>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
              <div
                className="bg-linear-to-r from-green-500 to-emerald-500 h-2.5 rounded-full transition-all"
                style={{
                  width: `${
                    (mockTestsUsedThisMonth / mockTestsPerMonth) * 100
                  }%`,
                }}
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {mockTestsUsedThisMonth} / {mockTestsPerMonth} used this month
            </p>
          </div>
        )}

        <div className="mt-4">
          <p className="text-sm font-medium mb-1 text-gray-500 dark:text-gray-400">
            Weekly Flashcards Usage
          </p>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
            <div
              className="bg-linear-to-r from-blue-600 to-purple-600 h-2.5 rounded-full transition-all"
              style={{
                width: `${
                  (subscription.flashCardsUsedThisWeek /
                    subscription.flashCardsPerWeek) *
                  100
                }%`,
              }}
            />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {subscription.flashCardsUsedThisWeek} /{" "}
            {subscription.flashCardsPerWeek} used
          </p>
        </div>
      </dl>
      <div className="absolute bottom-4 right-4">
        <Button
          variant="primary"
          size="sm"
          disabled={loading}
          className="flex items-center gap-2 shadow-lg"
          onClick={onchangePlan}
        >
          <>
            <TicketCheck className="w-4 h-4" />
            Change Plan
          </>
        </Button>
      </div>
    </Card>
  );
};

export default SubscriptionDetails;
