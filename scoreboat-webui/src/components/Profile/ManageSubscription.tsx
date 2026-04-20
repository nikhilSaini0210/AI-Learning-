import React from "react";
import ProfileCard from "./ProfileCard";
import SectionHeader from "./SectionHeader";
import SubscriptionDashboard from "./SubscriptionDashboard";
import type { Subscription } from "../../types";
import { useNavigate } from "react-router-dom";

interface Props {
  subscription: Subscription;
  onUpgradePlan: () => void;
}

const ManageSubscription: React.FC<Props> = ({
  subscription,
  onUpgradePlan,
}) => {
  const navigate = useNavigate();

  return (
    <ProfileCard delay="delay-700">
      <div className="p-6 sm:p-8">
        <SectionHeader
          title="Subscribe Plan"
          subtitle="Your current plan and billing options"
        />
        {subscription ? (
          <SubscriptionDashboard
            subscription={subscription}
            onUpgradePlan={onUpgradePlan}
          />
        ) : (
          <div
            className="rounded-2xl p-10 text-center 
                  bg-white dark:bg-gray-900 
                  border border-dashed border-gray-300 dark:border-gray-700"
          >
            <h4 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
              No Active Subscription
            </h4>

            <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
              You're currently on a free account. Upgrade to unlock full access,
              advanced analytics, and unlimited exam practice.
            </p>

            <button
              onClick={() => navigate("/upgrade")}
              className="px-8 py-3 
                    bg-linear-to-r from-blue-600 to-purple-600 
                    hover:from-blue-700 hover:to-purple-700 
                    text-white rounded-xl font-semibold transition shadow-xl"
            >
              View Plans & Subscribe
            </button>
          </div>
        )}
      </div>
    </ProfileCard>
  );
};

export default ManageSubscription;
