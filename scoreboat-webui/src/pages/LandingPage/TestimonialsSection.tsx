import { type FC } from "react";
import Card from "./Card";
import { Star, TrendingUp } from "lucide-react";

const TestimonialsSection: FC = () => {
  const testimonials = [
    {
      rating: 5,
      text: "The competitive rankings motivated me every day. Knowing where I stood against thousands helped me focus on my weak areas.",
      improvement: "65th → 92nd percentile",
      name: "Arjun Mehta",
      exam: "JEE Advanced",
    },
    {
      rating: 5,
      text: "AI-powered tests are game-changing! They adapt to my level and the detailed analytics showed me exactly what to improve.",
      improvement: "72nd → 96th percentile",
      name: "Sneha Reddy",
      exam: "NEET",
    },
    {
      rating: 5,
      text: "Went from struggling to confident in 4 months. The leaderboard feature made preparation competitive and fun!",
      improvement: "58th → 88th percentile",
      name: "Karan Singh",
      exam: "CAT",
    },
  ];

  return (
    <section
      className="
        py-12 sm:py-16 lg:py-20
        px-4 sm:px-6 lg:px-8 
        bg-linear-to-br from-blue-50 via-blue-50 to-purple-50 
        dark:from-gray-900 dark:via-blue-950 dark:to-gray-900
      "
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8 sm:mb-12 lg:mb-16">
          <h2
            className="
              text-xl sm:text-3xl md:text-4xl lg:text-5xl
              font-bold
              text-gray-900 dark:text-gray-100
              mb-3 sm:mb-4
            "
          >
            Real Results from Real Students
          </h2>

          <p className="text-sm sm:text-lg text-gray-600 dark:text-gray-300">
            See how students improved their rankings with ScoreBoat
          </p>
        </div>

        <div
          className="
            grid grid-cols-1
            sm:grid-cols-2
            md:grid-cols-3
            gap-5 sm:gap-8
          "
        >
          {testimonials.map((testimonial, idx) => (
            <Card key={idx} className="px-5 py-6 sm:px-6 sm:py-8">
              <div className="flex gap-1 mb-3">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 sm:w-5 sm:h-5 fill-yellow-400 text-yellow-400"
                  />
                ))}
              </div>

              <p className="text-sm sm:text-base text-gray-700 dark:text-gray-300 mb-5 italic leading-relaxed">
                "{testimonial.text}"
              </p>

              <div
                className="
                  p-3 rounded-lg border mb-5
                  bg-green-50 border-green-200
                  dark:bg-green-900/30 dark:border-green-700/50
                "
              >
                <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
                  <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span className="text-sm sm:text-base font-semibold">
                    {testimonial.improvement}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div
                  className="
                    w-10 h-10 sm:w-12 sm:h-12
                    bg-blue-600 dark:bg-blue-500
                    rounded-full
                    flex items-center justify-center
                    text-white font-bold text-sm sm:text-base
                  "
                >
                  {testimonial.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </div>

                <div>
                  <div className="font-semibold text-sm sm:text-base text-gray-900 dark:text-gray-100">
                    {testimonial.name}
                  </div>
                  <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                    {testimonial.exam}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
