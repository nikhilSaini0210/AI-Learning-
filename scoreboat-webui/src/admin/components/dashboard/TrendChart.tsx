import React from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown } from "lucide-react";

interface TrendChartProps {
  data: Array<{
    label: string;
    thisMonth: number;
    lastMonth: number;
    growthPercent: string | number;
  }>;
  title: string;
  color?: string;
}

const TrendChart: React.FC<TrendChartProps> = ({
  data,
  title,
  color = "blue",
}) => {
  const maxValue = Math.max(...data.flatMap((d) => [d.thisMonth, d.lastMonth]));

  const getColorClasses = (colorName: string) => {
    const colors: Record<string, { bar: string; bg: string; text: string }> = {
      blue: {
        bar: "bg-gradient-to-r from-blue-500 to-blue-600",
        bg: "bg-blue-300 dark:bg-blue-700",
        text: "text-blue-600 dark:text-blue-400",
      },
      green: {
        bar: "bg-gradient-to-r from-green-500 to-green-600",
        bg: "bg-green-300 dark:bg-green-700",
        text: "text-green-600 dark:text-green-400",
      },
      purple: {
        bar: "bg-gradient-to-r from-purple-500 to-purple-600",
        bg: "bg-purple-300 dark:bg-purple-700",
        text: "text-purple-600 dark:text-purple-400",
      },
      orange: {
        bar: "bg-gradient-to-r from-orange-500 to-orange-600",
        bg: "bg-orange-300 dark:bg-orange-700",
        text: "text-orange-600 dark:text-orange-400",
      },
    };
    return colors[colorName] || colors.blue;
  };

  const colorClasses = getColorClasses(color);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">
        {title}
      </h3>

      <div className="space-y-6">
        {data.map((item, index) => {
          const growth = Number(item.growthPercent);
          const isPositive = growth >= 0;

          return (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {item.label}
                  </span>
                  <div
                    className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                      isPositive
                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                        : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                    }`}
                  >
                    {isPositive ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingDown className="w-3 h-3" />
                    )}
                    <span>{Math.abs(growth)}%</span>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-gray-600 dark:text-gray-400">
                    Last: {item.lastMonth}
                  </span>
                  <span className={`font-semibold ${colorClasses.text}`}>
                    Now: {item.thisMonth}
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                <div className="flex-1">
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${(item.thisMonth / maxValue) * 100}%`,
                      }}
                      transition={{ duration: 1, delay: index * 0.1 + 0.2 }}
                      className={`h-full ${colorClasses.bar} rounded-full`}
                    />
                  </div>
                </div>
                <div className="flex-1">
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${(item.lastMonth / maxValue) * 100}%`,
                      }}
                      transition={{ duration: 1, delay: index * 0.1 + 0.2 }}
                      className={`h-full ${colorClasses.bg} rounded-full`}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default TrendChart;
