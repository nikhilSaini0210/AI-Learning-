import { BookOpen, ChevronLeft, ChevronRight, Star, Users } from "lucide-react";
import { type FC, useState, useEffect } from "react";
import Card from "./Card";
import Badge from "./Badge";

const PopularFlashcardSection: FC = () => {
  const flashcardSets = [
    {
      exam: "JEE",
      title: "JEE Physics - Mechanics",
      terms: 250,
      students: 8934,
      rating: 4.8,
      author: "Dr. Rajesh Kumar",
      initials: "DRK",
    },
    {
      exam: "NEET",
      title: "NEET Biology - Human Physiology",
      terms: 420,
      students: 12456,
      rating: 4.9,
      author: "Prof. Anita Singh",
      initials: "PAS",
    },
    {
      exam: "CAT",
      title: "CAT Quantitative Aptitude",
      terms: 180,
      students: 6782,
      rating: 4.7,
      author: "Vikram Malhotra",
      initials: "VM",
    },
    {
      exam: "GATE",
      title: "GATE CS - Data Structures",
      terms: 310,
      students: 9234,
      rating: 4.9,
      author: "Dr. Priya Sharma",
      initials: "DPS",
    },
    {
      exam: "UPSC",
      title: "UPSC Geography - World & India",
      terms: 560,
      students: 15234,
      rating: 4.8,
      author: "Rakesh Verma",
      initials: "RV",
    },
    {
      exam: "JEE",
      title: "JEE Chemistry - Organic Reactions",
      terms: 290,
      students: 7845,
      rating: 4.8,
      author: "Prof. Sunita Joshi",
      initials: "PSJ",
    },
  ];

  const [index, setIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  const CARD_WIDTH = 410;
  const VISIBLE_DESKTOP = 3;
  const VISIBLE_MOBILE = 1;

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      setIndex(0);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const maxIndex = isMobile
    ? flashcardSets.length - VISIBLE_MOBILE
    : flashcardSets.length - VISIBLE_DESKTOP;

  return (
    <section
      id="flashcards"
      className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Popular Flashcard Sets
            </h2>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300">
              Created by expert teachers and top-performing students
            </p>
          </div>
          <div className="hidden md:flex gap-2">
            <button
              onClick={() => setIndex((prev) => Math.max(prev - 1, 0))}
              disabled={index === 0}
              className={`p-2 rounded-lg border ${
                index === 0
                  ? "opacity-40 cursor-not-allowed"
                  : "hover:bg-gray-50 dark:hover:bg-white/10"
              } border-gray-300 dark:border-white/50`}
            >
              <ChevronLeft className="w-5 h-5 text-gray-900 dark:text-white" />
            </button>

            <button
              onClick={() => setIndex((prev) => Math.min(prev + 1, maxIndex))}
              disabled={index === maxIndex}
              className={`p-2 rounded-lg border ${
                index === maxIndex
                  ? "opacity-40 cursor-not-allowed"
                  : "hover:bg-gray-50 dark:hover:bg-white/10"
              } border-gray-300 dark:border-white/50`}
            >
              <ChevronRight className="w-5 h-5 text-gray-900 dark:text-white" />
            </button>
          </div>
        </div>
        <div className="overflow-hidden">
          <div
            className="flex gap-6 transition-transform duration-500 ease-in-out"
            style={{ transform: `translateX(-${index * CARD_WIDTH}px)` }}
          >
            {flashcardSets.map((set, idx) => (
              <div key={idx} className="min-w-[380px] sm:min-w-[410px]">
                <Card className="px-5 py-6 sm:px-6 sm:py-8">
                  <div className="flex items-center justify-between mb-4">
                    <Badge
                      variant={
                        idx === 0 ? "purple" : idx === 1 ? "orange" : "blue"
                      }
                    >
                      {set.exam}
                    </Badge>

                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                        {set.rating}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">
                    {set.title}
                  </h3>

                  <div className="flex items-center gap-4 text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-6">
                    <span className="flex items-center gap-1">
                      <BookOpen className="w-4 h-4" />
                      {set.terms} terms
                    </span>

                    <span className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      {set.students.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 pt-4 border-t border-gray-200 dark:border-gray-700/80">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 bg-blue-600 dark:bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-xs sm:text-sm">
                      {set.initials}
                    </div>

                    <div className="text-xs sm:text-sm text-gray-700 dark:text-gray-300">
                      {set.author}
                    </div>
                  </div>
                </Card>
              </div>
            ))}
          </div>
        </div>
        <div className="flex justify-center gap-3 md:hidden mt-8">
          <button
            onClick={() => setIndex((prev) => Math.max(prev - 1, 0))}
            disabled={index === 0}
            className={`p-2 rounded-lg border ${
              index === 0
                ? "opacity-40 cursor-not-allowed"
                : "hover:bg-gray-50 dark:hover:bg-white/10"
            } border-gray-300 dark:border-white/50`}
          >
            <ChevronLeft className="w-5 h-5 dark:text-white text-gray-900" />
          </button>

          <button
            onClick={() => setIndex((prev) => Math.min(prev + 1, maxIndex))}
            disabled={index === maxIndex}
            className={`p-2 rounded-lg border ${
              index === maxIndex
                ? "opacity-40 cursor-not-allowed"
                : "hover:bg-gray-50 dark:hover:bg-white/10"
            } border-gray-300 dark:border-white/50`}
          >
            <ChevronRight className="w-5 h-5 dark:text-white text-gray-900" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default PopularFlashcardSection;
