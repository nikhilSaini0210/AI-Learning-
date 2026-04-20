import { Brain, FileText, Trophy } from "lucide-react";
import { type FC } from "react";
import Card from "./Card";

const StackUpSection: FC = () => {
  const features = [
    {
      icon: <Brain className="w-6 h-6" />,
      title: "AI-Powered Flashcards",
      description:
        "Master concepts with intelligent flashcards that adapt to your learning pace. Track your progress against thousands of students.",
      color:
        "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400",
    },
    {
      icon: <FileText className="w-6 h-6" />,
      title: "Competitive Mock Tests",
      description:
        "Take AI-generated mock tests designed to match real exam patterns. Get instant results and detailed analytics.",
      color: "bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
    },
    {
      icon: <Trophy className="w-6 h-6" />,
      title: "Real-Time Leaderboards",
      description:
        "See exactly where you stand against other aspirants. Subject-wise rankings, percentile tracking, and performance trends.",
      color:
        "bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-400",
    },
  ];

  return (
    <section className="py-10 sm:py-14 lg:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8 sm:mb-12 lg:mb-16">
          <h2
            className="
              text-xl sm:text-3xl md:text-4xl lg:text-5xl
              font-medium
              text-gray-900 dark:text-gray-100
              mb-3 sm:mb-4
              leading-snug
            "
          >
            How Do You Stack Up Against Competitive Students?
          </h2>

          <p
            className="
              text-sm sm:text-lg lg:text-xl
              text-gray-600 dark:text-gray-300
              max-w-3xl mx-auto
              leading-relaxed
            "
          >
            Three powerful study methods designed to evaluate and improve your
            performance against thousands of aspirants
          </p>
        </div>

        {/* Cards */}
        <div
          className="
            grid grid-cols-1
            sm:grid-cols-2
            lg:grid-cols-3
            gap-5 sm:gap-8
          "
        >
          {features.map((feature, idx) => (
            <Card key={idx} className="text-center px-5 py-6 sm:px-6 sm:py-8">
              <div
                className={`
                  w-12 h-12 sm:w-16 sm:h-16
                  rounded-2xl
                  flex items-center justify-center
                  mx-auto mb-4 sm:mb-6
                  ${feature.color}
                `}
              >
                {feature.icon}
              </div>

              <h3
                className="
                  text-base sm:text-xl
                  font-medium
                  text-gray-900 dark:text-gray-100
                  mb-2 sm:mb-3
                "
              >
                {feature.title}
              </h3>

              <p
                className="
                  text-sm sm:text-base
                  text-gray-600 dark:text-gray-400
                  leading-relaxed
                "
              >
                {feature.description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StackUpSection;
