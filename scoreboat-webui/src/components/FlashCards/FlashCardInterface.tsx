import { useCallback, useEffect, useRef, useState, type FC } from "react";
import type {
  AddBookmarkPayload,
  BookmarkFlashcard,
  Flashcard,
} from "../../types";
import Keyword from "./Keyword";
import { ArrowLeft, ArrowRight, Bookmark, BookmarkCheck } from "lucide-react";
import Button from "../ui/Button";
import { useBookmark } from "../../hooks/useBookmark";

interface Props {
  flashcards: Flashcard[];
  gotoEnd?: () => void;
}

const FlashCardInterface: FC<Props> = ({ flashcards, gotoEnd }) => {
  const { addToBookmark, removeToBookmark, bookmarks } = useBookmark();
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragOffset, setDragOffset] = useState<number>(0);
  const cardRef = useRef<HTMLDivElement>(null);
  const startXRef = useRef<number>(0);

  const totalCards = flashcards.length;
  const currentCard = flashcards[currentIndex];

  const isBookmarked = bookmarks.some(
    (b) =>
      b.bookmarkType === "flashcard" &&
      b.flashcard?.concept === currentCard.concept
  );

  const goToNext = useCallback((): void => {
    if (currentIndex < totalCards - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else if (gotoEnd) {
      gotoEnd();
    }
  }, [currentIndex, gotoEnd, totalCards]);

  const goToPrevious = useCallback((): void => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  }, [currentIndex]);

  const gotoNextEnd = useCallback((): void => {
    if (gotoEnd) {
      gotoEnd();
    }
  }, [gotoEnd]);

  const handleKeyPress = useCallback(
    (e: KeyboardEvent): void => {
      if (e.key === "ArrowLeft") {
        goToPrevious();
      }
      if (e.key === "ArrowRight") {
        goToNext();
      }
    },
    [goToNext, goToPrevious]
  );

  const handleStart = (clientX: number): void => {
    setIsDragging(true);
    startXRef.current = clientX;
    setDragOffset(0);
  };

  const handleEnd = (): void => {
    if (!isDragging) return;
    setIsDragging(false);

    const threshold = 100;
    if (dragOffset > threshold) {
      goToPrevious();
    } else if (dragOffset < -threshold) {
      goToNext();
    }

    setDragOffset(0);
  };

  const handleMove = (clientX: number): void => {
    if (!isDragging) return;
    const diff = clientX - startXRef.current;
    setDragOffset(diff);
  };

  const onAddToBookmark = async (f: BookmarkFlashcard) => {
    const payload: AddBookmarkPayload = {
      bookmarkType: "flashcard",
      flashcard: f,
    };
    await addToBookmark(payload);
  };

  const onRemoveBookmark = async () => {
    const bookmark = bookmarks.find(
      (b) =>
        b.bookmarkType === "flashcard" &&
        b.flashcard?.concept === currentCard.concept
    );

    if (!bookmark) return;
    await removeToBookmark(bookmark._id);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>): void => {
    handleStart(e.touches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>): void => {
    handleMove(e.touches[0].clientX);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>): void => {
    handleStart(e.clientX);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>): void => {
    handleMove(e.clientX);
  };

  const checkDisabled = () => {
    return currentIndex === totalCards - 1 && !gotoEnd;
  };

  useEffect(() => {
    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [currentIndex, handleKeyPress]);

  return (
    <>
      <div className="relative py-4">
        <div
          ref={cardRef}
          className="cursor-grab active:cursor-grabbing select-none"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleEnd}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleEnd}
          onMouseLeave={handleEnd}
          style={{
            transform: `translateX(${dragOffset}px)`,
            transition: isDragging ? "none" : "transform 0.3s ease-out",
          }}
        >
          <div
            className="
              rounded-2xl p-6 sm:p-8 md:p-12 transition-all duration-300
              min-h-100 md:min-h-112.5
              flex flex-col justify-between

              bg-white text-slate-800
              dark:bg-[#131313]
              dark:text-slate-200
              shadow-[0_20px_60px_rgba(0,0,0,0.25)]
              dark:shadow-[0_20px_60px_rgba(0,0,0,0.6)]
            "
          >
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6 sm:space-y-8">
              <div className="space-y-3 sm:space-y-4 w-full">
                <div
                  className="
                    flex flex-wrap items-center gap-2 w-full
                    sm:grid sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-4
                  "
                >
                  <p className="text-xs sm:text-sm md:text-base font-medium text-slate-600 dark:text-slate-400 shrink-0">
                    {currentCard.subject}
                  </p>
                  <h2
                    className="
                    w-full sm:w-auto
                    order-last sm:order-0
                    text-lg sm:text-xl md:text-2xl lg:text-3xl
                    font-bold text-slate-900 dark:text-white
                    text-center px-2
                    sm:justify-self-center
                  "
                  >
                    {currentCard.heading}
                  </h2>
                  <div className="flex items-center gap-2 shrink-0 ml-auto sm:ml-0 sm:justify-self-end">
                    {/* <span
                      className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm font-semibold capitalize ${getDifficultyColor(
                        currentCard.difficulty
                      )}`}
                    >
                      {currentCard.difficulty}
                    </span> */}

                    <button
                      onClick={() =>
                        isBookmarked
                          ? onRemoveBookmark()
                          : onAddToBookmark(currentCard)
                      }
                      className={`p-1.5 rounded-full transition ${
                        isBookmarked
                          ? "text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400"
                          : "text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                      }`}
                      aria-label="Bookmark question"
                    >
                      {isBookmarked ? (
                        <BookmarkCheck className="w-4 h-4 sm:w-5 sm:h-5" />
                      ) : (
                        <Bookmark className="w-4 h-4 sm:w-5 sm:h-5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <p
                className={`text-base sm:text-lg md:text-xl leading-relaxed max-w-2xl text-slate-600 dark:text-slate-400`}
              >
                {currentCard.concept}
              </p>

              <div className="w-full">
                <p className="font-semibold mb-3 sm:mb-4 text-base sm:text-lg text-slate-700 dark:text-slate-300">
                  Keywords:
                </p>
                <div className="flex flex-wrap gap-1 sm:gap-2 justify-center">
                  {currentCard.keywords.map((keyword, idx) => (
                    <Keyword key={idx}>{keyword}</Keyword>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-2 sm:gap-4 w-full sm:mt-4">
                <div className="hidden sm:flex justify-start">
                  <Button
                    onClick={goToPrevious}
                    disabled={currentIndex === 0}
                    className="rounded-full bg-white dark:bg-slate-700 dark:text-white text-gray-600
                    hover:bg-white dark:hover:bg-slate-600 hover:scale-105 transition-all
                    duration-200 ease-out active:scale-95 border-0 ring-0 focus:ring-0
                    text-sm sm:text-base"
                  >
                    <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                    Previous
                  </Button>
                </div>
                <div className="flex justify-center sm:hidden">
                  <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
                    Swipe left / right
                  </p>
                </div>

                <div className="hidden sm:block"></div>
                <div className="hidden sm:flex justify-end">
                  <Button
                    onClick={
                      currentIndex === totalCards - 1 ? gotoNextEnd : goToNext
                    }
                    disabled={checkDisabled()}
                    className="rounded-full dark:bg-white dark:hover:bg-white dark:hover:text-gray-900
                    dark:text-gray-800 bg-gray-900 text-white hover:bg-gray-900 hover:scale-105
                    transition-all duration-200 ease-out active:scale-95 border-0 ring-0
                    focus:ring-0 text-sm sm:text-base"
                  >
                    Next
                    <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {isDragging && (
          <div className="absolute inset-0 flex items-center justify-between pointer-events-none px-4">
            <div
              className={`transition-opacity duration-200 ${
                dragOffset > 50 ? "opacity-100" : "opacity-0"
              }`}
            >
              <ArrowLeft className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-emerald-500 animate-pulse" />
            </div>
            <div
              className={`transition-opacity duration-200 ${
                dragOffset < -50 ? "opacity-100" : "opacity-0"
              }`}
            >
              <ArrowRight className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-emerald-500 animate-pulse" />
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default FlashCardInterface;
