import React from "react";
import { FileText, CheckCircle, Users, TrendingUp, Award } from "lucide-react";
import type { OverView } from "../../types";
import SectionHeader from "./SectionHeader";
import StatCard from "./StatCard";
import { motion } from "framer-motion";
import TrendChart from "./TrendChart";

interface ExamsSectionProps {
  data: OverView;
}

const ExamsSection: React.FC<ExamsSectionProps> = ({ data }) => {
  const attemptGrowth = Number(data.monthlyTrend.attemptedExam.growthPercent);
  const submitGrowth = Number(data.monthlyTrend.submittedExam.growthPercent);
  const scoreGrowth = Number(data.monthlyTrend.avgScore.growthPercent);
  const completionRate =
    data.totalExamsAttempted > 0
      ? ((data.submittedExams / data.totalExamsAttempted) * 100).toFixed(1)
      : "0.0";

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Exam Analytics"
        subtitle="Performance metrics and exam statistics"
        icon={FileText}
        iconColor="text-orange-600 dark:text-orange-400"
        accentColor="bg-orange-600"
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
          title="Total Attempts"
          value={data.totalExamsAttempted}
          icon={FileText}
          trend={{
            value: attemptGrowth,
            isPositive: attemptGrowth >= 0,
          }}
          subtitle={`${data.monthlyTrend.attemptedExam.thisMonth} this month`}
          iconColor="text-orange-600 dark:text-orange-400"
          gradientFrom="from-orange-500"
          gradientTo="to-orange-600"
          delay={0}
        />

        <StatCard
          title="Submitted Exams"
          value={data.submittedExams}
          icon={CheckCircle}
          trend={{
            value: submitGrowth,
            isPositive: submitGrowth >= 0,
          }}
          subtitle={`${data.monthlyTrend.submittedExam.thisMonth} this month`}
          iconColor="text-green-600 dark:text-green-400"
          gradientFrom="from-green-500"
          gradientTo="to-green-600"
          delay={0.1}
        />

        <StatCard
          title="Completion Rate"
          value={`${completionRate}%`}
          icon={TrendingUp}
          subtitle={`${data.submittedExams} of ${data.totalExamsAttempted}`}
          iconColor="text-blue-600 dark:text-blue-400"
          gradientFrom="from-blue-500"
          gradientTo="to-blue-600"
          delay={0.2}
        />

        <StatCard
          title="Average Score"
          value={`${data.avgScore}%`}
          icon={Award}
          trend={{
            value: scoreGrowth,
            isPositive: scoreGrowth >= 0,
          }}
          subtitle={`${data.monthlyTrend.avgScore.thisMonth}% this month`}
          iconColor="text-purple-600 dark:text-purple-400"
          gradientFrom="from-purple-500"
          gradientTo="to-purple-600"
          delay={0.3}
        />
      </motion.div>

      {/* Unique Users Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="bg-linear-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 shadow-lg text-white"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-white/20 backdrop-blur-sm">
              <Users className="w-8 h-8 text-white" />
            </div>
            <div>
              <p className="text-white/80 text-sm font-medium mb-1">
                Unique Users Taking Exams
              </p>
              <p className="text-4xl font-bold">{data.uniqueUsers}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-white/80 text-sm">Engagement Rate</p>
            <p className="text-2xl font-bold">
              {((data.uniqueUsers / data.totalUsers) * 100).toFixed(1)}%
            </p>
          </div>
        </div>
      </motion.div>

      {/* Subject and Exam Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TrendChart
          data={data.monthlyTrend.subjects.map((s) => ({
            label: s.subject,
            thisMonth: s.thisMonth,
            lastMonth: s.lastMonth,
            growthPercent: s.growthPercent,
          }))}
          title="Subject Performance"
          color="blue"
        />

        <TrendChart
          data={data.monthlyTrend.exams.map((e) => ({
            label: e.exam,
            thisMonth: e.thisMonth,
            lastMonth: e.lastMonth,
            growthPercent: e.growthPercent,
          }))}
          title="Exam Type Distribution"
          color="purple"
        />
      </div>
    </div>
  );
};

export default ExamsSection;
