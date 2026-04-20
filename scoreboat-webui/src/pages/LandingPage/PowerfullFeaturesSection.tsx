import { type FC } from "react";
import Card from "./Card";
import { BarChart3, Clock, Shield, Sparkles, Target, Zap } from "lucide-react";

const PowerfullFeaturesSection: FC = () => {
  const powerfulFeatures = [
    {
      icon: <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />,
      title: "AI-Powered Test Generation",
      description:
        "Our AI creates personalized tests based on your performance history and exam patterns.",
    },
    {
      icon: <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6" />,
      title: "Detailed Performance Analytics",
      description:
        "Track your progress with comprehensive analytics comparing you against thousands of peers.",
    },
    {
      icon: <Zap className="w-5 h-5 sm:w-6 sm:h-6" />,
      title: "Adaptive Difficulty",
      description:
        "Questions automatically adjust to your skill level, ensuring optimal learning challenge.",
    },
    {
      icon: <Target className="w-5 h-5 sm:w-6 sm:h-6" />,
      title: "Subject-Wise Rankings",
      description:
        "See your percentile rank in each subject and identify exactly where to improve.",
    },
    {
      icon: <Clock className="w-5 h-5 sm:w-6 sm:h-6" />,
      title: "Real-Time Updates",
      description:
        "Get instant results and see your rank update in real-time as you complete tests.",
    },
    {
      icon: <Shield className="w-5 h-5 sm:w-6 sm:h-6" />,
      title: "Exam-Accurate Patterns",
      description:
        "Our tests mirror actual exam patterns, difficulty levels, and time constraints.",
    },
  ];

  return (
    <section
      id="features"
      className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-10 sm:mb-14 lg:mb-16">
          <h2
            className="
              text-2xl sm:text-3xl md:text-4xl lg:text-5xl
              font-bold
              text-gray-900 dark:text-gray-100
              mb-3 sm:mb-4
            "
          >
            Powerful Features for Serious Aspirants
          </h2>

          <p className="text-sm sm:text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Everything you need to prepare smarter and outperform your
            competition
          </p>
        </div>

        {/* Feature Cards */}
        <div
          className="
            grid grid-cols-1
            sm:grid-cols-2
            lg:grid-cols-3
            gap-5 sm:gap-8
          "
        >
          {powerfulFeatures.map((feature, idx) => (
            <Card key={idx} className="px-5 py-6 sm:px-6 sm:py-8">
              <div
                className="
                  w-10 h-10 sm:w-12 sm:h-12
                  bg-blue-50 text-blue-600
                  dark:bg-blue-900/30 dark:text-blue-400
                  rounded-xl
                  flex items-center justify-center
                  mb-4
                "
              >
                {feature.icon}
              </div>

              <h3
                className="
                  text-base sm:text-lg
                  font-bold
                  text-gray-900 dark:text-gray-100
                  mb-2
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

export default PowerfullFeaturesSection;
