import { ArrowRight, TrendingUp } from "lucide-react";
import { type FC } from "react";
import Badge from "./Badge";
import Button from "../../components/ui/Button";
import Divider from "../../components/ui/Divider";
import Card from "./Card";
import { useNavigate } from "react-router-dom";

const HeroSection: FC = () => {
  const navigate = useNavigate();
  const leaderboardData = [
    {
      rank: 1,
      name: "Priya Sharma",
      percentile: "99.2th percentile",
      score: 98,
      color: "bg-yellow-400 dark:bg-yellow-500",
    },
    {
      rank: 2,
      name: "Rahul Kumar",
      percentile: "98.5th percentile",
      score: 96,
      color: "bg-gray-300 dark:bg-gray-600",
    },
    {
      rank: 3,
      name: "Anjali Patel",
      percentile: "97.8th percentile",
      score: 94,
      color: "bg-orange-400 dark:bg-orange-500",
    },
    {
      rank: "You",
      name: "Your Position",
      percentile: "96.3th percentile",
      score: 92,
      color: "bg-blue-500 dark:bg-blue-600",
      highlight: true,
    },
    {
      rank: 5,
      name: "Vikram Singh",
      percentile: "95.1th percentile",
      score: 90,
      color: "bg-gray-200 dark:bg-gray-700",
    },
  ];

  return (
    <section className="pt-10 pb-16 md:pt-16 md:pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div className="space-y-5 text-center lg:text-left">
            <div className="flex justify-center lg:justify-start">
              <Badge variant="blue" className="py-2 px-4 text-sm sm:text-base">
                <TrendingUp className="w-4 h-4" />
                Join 10,000+ aspirants preparing together
              </Badge>
            </div>

            <h1
              className="
              text-3xl sm:text-4xl md:text-5xl lg:text-6xl 
              font-medium leading-tight
              text-gray-900 dark:text-gray-100
            "
            >
              Know Where You Stand Against{" "}
              <span className="text-blue-600 dark:text-blue-400">
                10,000+ Exam Aspirants
              </span>
            </h1>

            <p
              className="
              text-base sm:text-lg 
              leading-relaxed 
              text-gray-600 dark:text-gray-300
              max-w-2xl mx-auto lg:mx-0
            "
            >
              AI-powered mock tests with real-time competitive rankings. Get
              detailed performance analytics and know exactly where you stand.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button
                onClick={() => navigate("/register")}
                variant="primary"
                className="text-base sm:text-lg px-6 sm:px-8 py-3"
              >
                Start Free Test
                <ArrowRight className="w-5 h-5" />
              </Button>

              <Button
                variant="outline"
                className="
                  text-base sm:text-lg px-6 sm:px-8 py-3
                  dark:hover:bg-transparent
                  hover:border-blue-700
                  dark:hover:border-blue-700
                "
                onClick={() => navigate("/login")}
              >
                See Your Rank
              </Button>
            </div>

            <Divider className="my-6" />

            <div className="grid grid-cols-3 gap-4 sm:gap-6 max-w-md mx-auto lg:mx-0">
              {[
                { value: "10K+", label: "Active Students" },
                { value: "2M+", label: "Tests Taken" },
                { value: "95%", label: "Improvement Rate" },
              ].map((stat, i) => (
                <div key={i} className="text-center lg:text-left">
                  <div className="text-2xl sm:text-3xl text-blue-600 dark:text-blue-400 font-semibold">
                    {stat.value}
                  </div>
                  <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <Card className="relative max-w-md sm:max-w-lg mx-auto lg:mx-0">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-gray-100">
                  Live Leaderboard
                </h3>
                <Badge variant="green" className="text-xs sm:text-sm px-3 py-1">
                  Live
                </Badge>
              </div>

              <Divider className="mb-4" />

              <div className="space-y-3 sm:space-y-4">
                {leaderboardData.map((item, idx) => (
                  <div
                    key={idx}
                    className={`
                      flex items-center justify-between 
                      p-3 sm:p-4 rounded-xl
                      ${
                        item.highlight
                          ? "bg-blue-50 border border-blue-400 dark:bg-blue-950/40 dark:border-blue-500/60"
                          : "bg-gray-50 dark:bg-gray-800/50"
                      }
                    `}
                  >
                    <div className="flex items-center gap-3 sm:gap-4">
                      <div
                        className={`
                          w-8 h-8 sm:w-9 sm:h-9 
                          rounded-full flex items-center justify-center 
                          text-xs sm:text-sm
                          ${item.color}
                          ${
                            item.highlight
                              ? "text-white"
                              : "text-gray-800 dark:text-gray-100"
                          }
                        `}
                      >
                        {item.rank === "You" ? "You" : item.rank}
                      </div>

                      <div>
                        <div className="text-sm sm:text-base text-gray-900 dark:text-gray-100">
                          {item.name}
                        </div>
                        <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                          {item.percentile}
                        </div>
                      </div>
                    </div>

                    <div className="text-sm sm:text-lg font-semibold text-gray-900 dark:text-gray-100">
                      {item.score}
                    </div>
                  </div>
                ))}
              </div>

              <div
                className="
                  absolute z-10
                  -bottom-6 left-1/2 -translate-x-1/2
                  sm:left-6 sm:translate-x-0
                "
              >
                <div
                  className="
                    flex items-center gap-3
                    bg-white dark:bg-gray-900
                    rounded-xl shadow-lg
                    px-4 py-3
                    border border-gray-200 dark:border-gray-800
                    w-max
                  "
                >
                  <div
                    className="
                      w-10 h-10 rounded-full
                      bg-green-100 dark:bg-green-900/40
                      flex items-center justify-center
                    "
                  >
                    <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
                  </div>

                  <div>
                    <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                      Rank Improved
                    </div>
                    <div className="text-base sm:text-lg font-semibold text-gray-900 dark:text-gray-100">
                      ↑ 127 positions
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
