import React from "react";
import ProfileCard from "./ProfileCard";
import SectionHeader from "./SectionHeader";
import type { User } from "../../types";
import { useNavigate } from "react-router-dom";

interface Props {
  user: User;
  onUpgradePlan: () => void;
}

const ManagePayments: React.FC<Props> = ({ user, onUpgradePlan }) => {
  const navigate = useNavigate();

  return (
    <ProfileCard delay="delay-800">
      <div className="p-6 sm:p-8">
        <SectionHeader
          title="Subscription & Payments"
          subtitle="Manage your plan and payment history"
        />

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex items-center justify-between rounded-xl border dark:border-gray-700/60 border-gray-300/60 dark:bg-gray-800/40 bg-gray-100/40 p-5">
            <div>
              <h4 className="text-sm font-semibold dark:text-gray-100 text-gray-900">
                Change Subscription
              </h4>
              <p className="text-xs dark:text-gray-400 text-gray-600 mt-1">
                Upgrade or modify your current plan
              </p>
            </div>

            <button
              onClick={onUpgradePlan}
              disabled={user?.planType === "PRO"}
              className={`
                      px-4 py-2 text-sm rounded-lg font-medium transition
                      ${
                        user?.planType === "PRO"
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-emerald-500/90 hover:bg-emerald-600 text-white"
                      }
                    `}
            >
              Manage
            </button>
          </div>

          <div className="flex items-center justify-between rounded-xl border dark:border-gray-700/60 border-gray-300/60 dark:bg-gray-800/40 bg-gray-100/40 p-5">
            <div>
              <h4 className="text-sm font-semibold dark:text-gray-100 text-gray-900">
                Payment History
              </h4>
              <p className="text-xs dark:text-gray-400 text-gray-600 mt-1">
                View invoices and past transactions
              </p>
            </div>

            <button
              onClick={() => navigate("/payment-history")}
              className="
                      px-4 py-2 text-sm rounded-lg
                      border dark:border-indigo-500/50 border-indigo-500/70
                      dark:text-indigo-400 text-indigo-600
                      hover:bg-indigo-500/10
                      dark:hover:bg-indigo-500/10
                      font-medium
                      transition
                    "
            >
              View
            </button>
          </div>
        </div>
      </div>
    </ProfileCard>
  );
};

export default ManagePayments;
