import { type FC } from "react";
import Card from "./Card";
import {
  Briefcase,
  Building,
  Cpu,
  GraduationCap,
  Stethoscope,
} from "lucide-react";

const ExamCategoriesSection: FC = () => {
  const examCategories = [
    {
      icon: GraduationCap,
      name: "JEE Main & Advanced",
      active: 3456,
      color:
        "bg-purple-100 dark:bg-purple-300 text-purple-600 dark:text-purple-700",
    },
    {
      icon: Stethoscope,
      name: "NEET UG & PG",
      active: 4234,
      color: "bg-red-100 dark:bg-red-300 text-red-600 dark:text-red-700",
    },
    {
      icon: Briefcase,
      name: "CAT & MBA Entrance",
      active: 2145,
      color: "bg-blue-100 dark:bg-blue-300 text-blue-600 dark:text-blue-700",
    },
    {
      icon: Cpu,
      name: "GATE (All Streams)",
      active: 1876,
      color:
        "bg-green-100 dark:bg-green-300 text-green-600 dark:text-green-700",
    },
    {
      icon: Building,
      name: "UPSC CSE",
      active: 2987,
      color:
        "bg-orange-100 dark:bg-orange-300 text-orange-600 dark:text-orange-700",
    },
    {
      icon: GraduationCap,
      name: "Other Competitive Exams",
      active: 1543,
      color:
        "bg-indigo-100 dark:bg-indigo-300 text-indigo-600 dark:text-indigo-700",
    },
  ];

  return (
    <section
      id="exams"
      className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10 sm:mb-14 lg:mb-16">
          <h2
            className="
              text-2xl sm:text-3xl md:text-4xl lg:text-5xl
              font-bold
              text-gray-900 dark:text-gray-100
              mb-3 sm:mb-4
            "
          >
            Prepare for Any Competitive Exam
          </h2>

          <p
            className="
              text-sm sm:text-lg
              text-gray-600 dark:text-gray-300
              max-w-3xl mx-auto
            "
          >
            Comprehensive preparation for India's toughest competitive exams
          </p>
        </div>
        <div
          className="
            grid
            grid-cols-1
            sm:grid-cols-2
            lg:grid-cols-3
            gap-5 sm:gap-6
          "
        >
          {examCategories.map((category, idx) => (
            <Card
              key={idx}
              className="
                px-5 py-5 sm:px-6 sm:py-6
                hover:border-blue-500
                dark:hover:border-blue-400
                transition-all
              "
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div
                    className={`
                      w-12 h-12 sm:w-14 sm:h-14
                      rounded-xl
                      flex items-center justify-center
                      text-xl sm:text-2xl
                      ${category.color}
                    `}
                  >
                    <category.icon />
                  </div>
                </div>

                <div className="text-right">
                  <p
                    className="
                        text-xs sm:text-sm
                        text-gray-600 dark:text-gray-400
                      "
                  >
                    Active Now
                  </p>
                  <div
                    className="
                      text-lg sm:text-2xl
                      text-blue-600 dark:text-blue-400
                    "
                  >
                    {category.active.toLocaleString()}
                  </div>
                </div>
              </div>
              <div className="mt-2.5">
                <h3
                  className="
                        text-lg sm:text-lg
                        font-bold 
                        text-gray-900 dark:text-gray-100
                      "
                >
                  {category.name}
                </h3>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ExamCategoriesSection;
