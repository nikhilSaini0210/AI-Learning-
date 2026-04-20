import { Award, BookOpen, TrendingUp, Users } from "lucide-react";
import { type FC } from "react";
import Badge from "./Badge";

const BannerSection: FC = () => {
  return (
    <section className="py-6 sm:py-8 border-y border-gray-200 dark:border-gray-700/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className="
          grid grid-cols-1 
          sm:grid-cols-2 
          lg:grid-cols-4 
          gap-6 sm:gap-8
        "
        >
          <div className="flex items-start gap-4">
            <Badge variant="blue" className="px-3 py-3 rounded-lg shrink-0">
              <Users className="w-5 h-5" />
            </Badge>

            <p className="text-sm text-gray-600 dark:text-gray-400">
              8,234 students testing today
            </p>
          </div>
          <div className="flex items-start gap-4">
            <Badge variant="blue" className="px-3 py-3 rounded-lg shrink-0">
              <BookOpen className="w-5 h-5" />
            </Badge>

            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Tests for
              </p>
              <p className="text-sm sm:text-base text-gray-900 dark:text-gray-100">
                JEE • NEET • CAT • GATE • UPSC
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <Badge variant="blue" className="px-3 py-3 rounded-lg shrink-0">
              <TrendingUp className="w-5 h-5" />
            </Badge>

            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Avg. score improvement
              </p>
              <p className="text-sm sm:text-base text-gray-900 dark:text-gray-100 font-semibold">
                +28%
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <Badge variant="blue" className="px-3 py-3 rounded-lg shrink-0">
              <Award className="w-5 h-5" />
            </Badge>

            <p className="text-sm text-gray-600 dark:text-gray-400">
              500K+ tests completed this month
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BannerSection;
