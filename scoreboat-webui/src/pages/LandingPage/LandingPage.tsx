import { useEffect, useMemo, useRef, useState, type FC } from "react";
import Button from "../../components/ui/Button";
import { Menu, X } from "lucide-react";
import ThemeToggle from "../../components/ui/ThemeToggle";
import HeroSection from "./HeroSection";
import BannerSection from "./BannerSection";
import StackUpSection from "./StackUpSection";
import TestimonialsSection from "./TestimonialsSection";
import PopularFlashcardSection from "./PopularFlashcardSection";
import PowerfullFeaturesSection from "./PowerfullFeaturesSection";
import ExamCategoriesSection from "./ExamCategoriesSection";
import CommunitySection from "./CommunitySection";
import PricingSection from "./PricingSection";
import FinalSection from "./FinalSection";
import FooterSection from "./FooterSection";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Loader from "../../components/Loader/Loader";

const LandingPage: FC = () => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const mainRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const navItems = useMemo(
    () => [
      { path: "#exams", label: "Exams" },
      { path: "#flashcards", label: "Flashcards" },
      { path: "#features", label: "Features" },
      { path: "#pricing", label: "Pricing" },
    ],
    []
  );

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate("/profile", { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <Loader />
      </div>
    );
  }

  if (isAuthenticated) {
    return null;
  }

  return (
    <div
      className="
      h-screen flex flex-col 
      bg-linear-to-br from-blue-50 via-white to-purple-50 
      dark:from-gray-900 dark:via-blue-950 dark:to-gray-900 
      transition-colors duration-200 overflow-hidden
    "
    >
      <nav
        className="
        bg-white/90 dark:bg-gray-900/90 backdrop-blur
        border-b border-gray-200 dark:border-gray-700
        sticky top-0 z-50
      "
      >
        <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 h-16">
          <div className="flex items-center justify-between h-full">
            <button
              onClick={() => {
                navigate("/");
                mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="flex items-center gap-2"
            >
              <img
                src="/scoreboat.png"
                alt="ScoreBoat"
                className="w-8 h-8 sm:w-9 sm:h-9 object-contain"
              />
              <h1
                className="
                text-xl sm:text-2xl font-bold tracking-tight
                bg-clip-text text-transparent
                bg-linear-to-r from-indigo-600 via-purple-500 to-pink-500
              "
              >
                ScoreBoat
              </h1>
            </button>
            <div className="hidden md:flex items-center gap-6">
              {navItems.map((item) => (
                <a
                  key={item.path}
                  href={item.path}
                  className="
                    text-gray-800 dark:text-gray-200
                    hover:text-transparent hover:bg-clip-text
                    hover:bg-linear-to-r hover:from-indigo-600 hover:to-pink-500
                    font-medium transition-colors
                  "
                >
                  {item.label}
                </a>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-6">
              <ThemeToggle />
              <button
                onClick={() => navigate("/login")}
                className="
                    text-gray-800 dark:text-gray-200
                    hover:text-transparent hover:bg-clip-text
                    hover:bg-linear-to-r hover:from-indigo-600 hover:to-pink-500
                    font-medium transition-colors
                  "
              >
                Log In
              </button>
              <Button
                onClick={() => navigate("/register")}
                variant="primary"
                className="text-sm"
              >
                Sign Up Free
              </Button>
            </div>

            <div className="md:hidden flex items-center gap-4">
              <ThemeToggle />
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="
                md:hidden p-2 rounded-lg
                hover:bg-gray-100 dark:hover:bg-gray-800
              "
              >
                {isMenuOpen ? (
                  <X className="w-6 h-6 text-gray-900 dark:text-white" />
                ) : (
                  <Menu className="w-6 h-6 text-gray-900 dark:text-white" />
                )}
              </button>
            </div>
          </div>
        </div>

        {isMenuOpen && (
          <div
            className="
                md:hidden 
                bg-white dark:bg-gray-900
                border-t border-gray-200 dark:border-gray-700
                animate-in slide-in-from-top duration-300
            "
          >
            <div className="px-6 py-6 space-y-5">
              {navItems.map((item) => (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={() => setIsMenuOpen(false)}
                  className="
                        block text-lg font-medium
                        text-gray-800 dark:text-gray-200
                        hover:text-blue-600
                    "
                >
                  {item.label}
                </a>
              ))}

              <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-4">
                <button
                  onClick={() => navigate("/login")}
                  className="block w-full text-left text-gray-700 dark:text-gray-300 hover:text-blue-600"
                >
                  Log In
                </button>

                <Button
                  onClick={() => navigate("/register")}
                  variant="primary"
                  className="w-full text-base py-3"
                >
                  Sign Up Free
                </Button>
              </div>
            </div>
          </div>
        )}
      </nav>

      <main
        ref={mainRef}
        className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-hide md:scrollbar-default"
      >
        <HeroSection />
        <BannerSection />
        <StackUpSection />
        <TestimonialsSection />
        <PopularFlashcardSection />
        <PowerfullFeaturesSection />
        <ExamCategoriesSection />
        <CommunitySection />
        <div className="px-4">
          <PricingSection />
        </div>
        <FinalSection />
        <FooterSection />
      </main>
    </div>
  );
};

export default LandingPage;
