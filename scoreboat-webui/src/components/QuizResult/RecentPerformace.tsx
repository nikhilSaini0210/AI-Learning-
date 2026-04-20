import { useEffect, useState, type FC } from "react";
import Card from "./Card";

export interface PerformanceItem {
  score: number;
  value: number;
}

interface Props {
  performanceData: PerformanceItem[];
}

const RecentPerformace: FC<Props> = ({ performanceData = [] }) => {
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  const [animateBars, setAnimateBars] = useState(false);

  useEffect(() => {
    const barTimer = setTimeout(() => setAnimateBars(true), 600);
    return () => clearTimeout(barTimer);
  }, []);

  return (
    <Card>
      <h2 className="text-lg md:text-xl font-semibold mb-2 text-gray-900 dark:text-white">
        Your Recent Performance
      </h2>

      <p className="text-xs md:text-sm mb-6 md:mb-8 text-gray-600 dark:text-gray-400">
        Your last 10 quiz attempts for this topic
      </p>

      <div className="w-full relative" style={{ height: "320px" }}>
        {/* Y-axis */}
        <div className="absolute left-0 top-0 h-[260px] w-10 flex flex-col justify-between">
          {[12, 9, 6, 3, 0].map((val) => (
            <div key={val} className="text-sm text-gray-600 dark:text-gray-400">
              {val}
            </div>
          ))}
        </div>

        {/* Chart area */}
        <div className="absolute left-[50px] right-0 top-0 h-[260px]">
          {/* Grid lines */}
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="absolute left-0 right-0 border-t border-dashed border-gray-300 dark:border-gray-700"
              style={{ top: `${i * 25}%` }}
            />
          ))}

          {/* Bars */}
          <div className="absolute bottom-0 left-0 right-0 h-full flex items-end justify-around gap-4 px-5">
            {performanceData.map((item, index) => {
              const barHeight = (item.value / 12) * 100;

              return (
                <div
                  key={index}
                  className="relative flex-1 max-w-20 rounded-t-md bg-blue-500 cursor-pointer transition-[height,filter] duration-700 ease-out hover:brightness-110"
                  style={{
                    height: animateBars ? `${barHeight}%` : "0%",
                    transitionDelay: `${index * 0.1}s`,
                  }}
                  onMouseEnter={() => setHoveredBar(index)}
                  onMouseLeave={() => setHoveredBar(null)}
                >
                  {/* Tooltip */}
                  {hoveredBar === index && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 rounded-lg bg-gray-900 dark:bg-gray-700 text-white shadow-lg animate-tooltip">
                      <div className="text-base font-bold">{item.score}</div>
                      <div className="text-xs text-blue-400">
                        score : {item.value}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* X-axis labels */}
        <div className="absolute left-[50px] right-0 top-[270px] h-10 flex items-center justify-around gap-4 px-5">
          {performanceData.map((item, index) => (
            <div key={index} className="flex-1 max-w-20 text-center">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                {item.score}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Tooltip animation */}
      <style>{`
        @keyframes tooltipFadeIn {
          from {
            opacity: 0;
            transform: translateX(-50%) translateY(-6px);
          }
          to {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
          }
        }

        .animate-tooltip {
          animation: tooltipFadeIn 0.2s ease-out;
        }
      `}</style>
    </Card>
  );
};

export default RecentPerformace;
