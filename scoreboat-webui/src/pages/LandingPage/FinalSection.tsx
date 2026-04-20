import { type FC } from "react";
import Badge from "./Badge";
import { ArrowRight, Sparkles } from "lucide-react";
import Button from "../../components/ui/Button";
import { useNavigate } from "react-router-dom";

const FinalSection: FC = () => {
  const navigate = useNavigate();
  return (
    <section
      className="
        py-12 sm:py-16 lg:py-20 
        px-4 sm:px-6 lg:px-8
        bg-linear-to-br from-blue-600 to-blue-800 
        dark:from-blue-700 dark:to-blue-950 
        text-white
      "
    >
      <div className="max-w-4xl mx-auto text-center">
        <Badge
          variant="blue"
          className="mb-4 sm:mb-6 py-2.5 px-5 bg-white/20 dark:bg-white/10 text-white dark:text-white"
        >
          <Sparkles className="w-4 h-4" />
          Join 10,000+ Students Already Preparing
        </Badge>

        <h2
          className="
            text-2xl sm:text-3xl md:text-4xl lg:text-5xl
            font-bold mb-4 sm:mb-6
          "
        >
          Ready to Know Where You Stand?
        </h2>

        <p
          className="
            text-sm sm:text-lg md:text-xl
            text-blue-100 dark:text-blue-200/80
            mb-6 sm:mb-8
            max-w-2xl mx-auto
          "
        >
          Start your free account today and take your first competitive mock
          test. See your rank against thousands of aspirants instantly.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
          <Button
            onClick={() => navigate("/register")}
            variant="primary"
            className="text-sm sm:text-lg px-6 sm:px-8 py-3 sm:py-4
            bg-white dark:bg-white dark:hover:bg-white hover:bg-white
              text-blue-700
            "
          >
            Start Free Test Now
            <ArrowRight className="w-5 h-5" />
          </Button>

          <Button
            variant="outline"
            className="
              text-sm sm:text-lg px-6 sm:px-8 py-3 sm:py-4 text-white dark:text-white
              border-white dark:border-white
              bg-transparent dark:bg-transparent dark:hover:bg-white/10 hover:bg-white/10
                  hover:border-white
                  dark:hover:border-white
            "
          >
            Watch Demo
          </Button>
        </div>

        <div
          className="
            grid grid-cols-3 gap-4 sm:gap-8
            mt-10 sm:mt-16 pt-10 sm:pt-16
            border-t border-white/20 dark:border-white/10
          "
        >
          <div>
            <div className="text-2xl sm:text-4xl font-bold mb-1">10K+</div>
            <div className="text-xs sm:text-base text-blue-200 dark:text-blue-300/80">
              Active Students
            </div>
          </div>

          <div>
            <div className="text-2xl sm:text-4xl font-bold mb-1">2M+</div>
            <div className="text-xs sm:text-base text-blue-200 dark:text-blue-300/80">
              Tests Completed
            </div>
          </div>

          <div>
            <div className="text-2xl sm:text-4xl font-bold mb-1">4.9/5</div>
            <div className="text-xs sm:text-base text-blue-200 dark:text-blue-300/80">
              Student Rating
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinalSection;
