import { type FC, useMemo } from "react";
import Card from "./Card";
import ReactPieChart from "react-pie-chart-easy";
import { useTheme } from "../../hooks/useTheme";

interface Props {
  correctCount: number;
  incorrectCount: number;
  totalQuestions: number;
}

const ScoreDistribution: FC<Props> = ({
  correctCount = 8,
  incorrectCount = 12,
  totalQuestions = 20,
}) => {
  const { theme } = useTheme();

  const correctPercent = (correctCount / totalQuestions) * 100;
  const incorrectPercent = (incorrectCount / totalQuestions) * 100;

  const borderColor = theme === "dark" ? "#1f2937" : "#ffffff";

  const chartData = useMemo(
    () => [
      { title: "Incorrect", value: incorrectCount },
      { title: "Correct", value: correctCount },
    ],
    [correctCount, incorrectCount]
  );

  return (
    <Card>
      <h2 className="text-lg md:text-xl font-semibold mb-6 text-gray-900 dark:text-white">
        Score Distribution
      </h2>

      <div className="flex items-center justify-center w-full">
        <div className="w-[180px] h-[180px] sm:w-[220px] sm:h-[220px] md:w-[260px] md:h-[260px] flex items-center justify-center">
          <ReactPieChart
            data={chartData}
            backgroundColor={["#14b8a6", "#3b82f6"]}
            borderColor={[borderColor, borderColor]}
            radius={80}
            animate="yes"
            zoom={false}
            rotate={90}
            cutout={0}
            showLegend={false}
          />
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-4 mt-6">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-blue-500" />
          <span className="text-sm font-medium text-blue-500">
            Correct: {Math.round(correctPercent)}%
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-teal-500" />
          <span className="text-sm font-medium text-teal-500">
            Incorrect: {Math.round(incorrectPercent)}%
          </span>
        </div>
      </div>
    </Card>
  );
};

export default ScoreDistribution;
