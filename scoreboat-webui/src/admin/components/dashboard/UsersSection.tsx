import React from "react";
import { Users, UserCheck, UserPlus } from "lucide-react";
import { motion } from "framer-motion";
import type { OverView } from "../../types";
import SectionHeader from "./SectionHeader";
import StatCard from "./StatCard";

interface UsersSectionProps {
  data: OverView;
}

const UsersSection: React.FC<UsersSectionProps> = ({ data }) => {
  const userGrowth = Number(data.monthlyTrend.users.growthPercent);
  const verifiedGrowth = Number(data.monthlyTrend.verifiedUsers.growthPercent);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="User Statistics"
        subtitle="Overview of user registrations and verification"
        icon={Users}
        iconColor="text-blue-600 dark:text-blue-400"
        accentColor="bg-blue-600"
      />

      <motion.div
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 },
          },
        }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <StatCard
          title="Total Users"
          value={data.totalUsers}
          icon={Users}
          trend={{
            value: userGrowth,
            isPositive: userGrowth >= 0,
          }}
          subtitle={`${data.monthlyTrend.users.thisMonth} this month`}
          iconColor="text-blue-600 dark:text-blue-400"
          gradientFrom="from-blue-500"
          gradientTo="to-blue-600"
          delay={0}
        />

        <StatCard
          title="Verified Users"
          value={data.verifiedUsers}
          icon={UserCheck}
          trend={{
            value: verifiedGrowth,
            isPositive: verifiedGrowth >= 0,
          }}
          subtitle={`${data.monthlyTrend.verifiedUsers.thisMonth} this month`}
          iconColor="text-green-600 dark:text-green-400"
          gradientFrom="from-green-500"
          gradientTo="to-green-600"
          delay={0.1}
        />

        <StatCard
          title="New Users Today"
          value={data.newUsersToday}
          icon={UserPlus}
          subtitle="Registered today"
          iconColor="text-purple-600 dark:text-purple-400"
          gradientFrom="from-purple-500"
          gradientTo="to-purple-600"
          delay={0.2}
        />

        <StatCard
          title="Verification Rate"
          value={`${((data.verifiedUsers / data.totalUsers) * 100).toFixed(1)}%`}
          icon={UserCheck}
          subtitle={`${data.verifiedUsers} of ${data.totalUsers}`}
          iconColor="text-indigo-600 dark:text-indigo-400"
          gradientFrom="from-indigo-500"
          gradientTo="to-indigo-600"
          delay={0.3}
        />
      </motion.div>
    </div>
  );
};

export default UsersSection;
