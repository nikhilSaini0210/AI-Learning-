import { useCallback, useEffect, useRef, useState, type FC } from "react";
import type {
  AddBookmarkPayload,
  BookmarkFlashcard,
  Flashcard,
} from "../../types";
import Keyword from "./Keyword";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  X,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import Button from "../ui/Button";
import { useBookmark } from "../../hooks/useBookmark";

interface CardProps {
  children: React.ReactNode;
  onClose: () => void;
}

const CardShell: FC<CardProps> = ({ children, onClose }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    aria-modal="true"
    role="dialog"
  >
    <div
      className="absolute inset-0 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    />
    <div className="relative z-10 w-full max-w-2xl">
      <div
        className="
            rounded-2xl p-6 sm:p-8 md:p-12
            min-h-100 md:min-h-112.5
            flex flex-col items-center justify-center
            bg-white text-slate-800
            dark:bg-[#131313] dark:text-slate-200
            shadow-[0_20px_60px_rgba(0,0,0,0.25)]
            dark:shadow-[0_20px_60px_rgba(0,0,0,0.6)]
            relative
          "
      >
        <button
          onClick={onClose}
          className="
              absolute top-6 right-6 sm:top-8 sm:right-8
              p-1.5 rounded-full transition
              text-slate-500 hover:text-slate-800
              dark:text-slate-400 dark:hover:text-white
              hover:bg-slate-100 dark:hover:bg-slate-800
            "
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>
        {children}
      </div>
    </div>
  </div>
);

interface Props {
  flashcards: Flashcard[];
  isOpen: boolean;
  onClose: () => void;
  gotoEnd?: () => void;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

const FlashCardModal: FC<Props> = ({
  flashcards,
  isOpen,
  onClose,
  gotoEnd,
  isLoading = false,
  error = null,
  onRetry,
}) => {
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
      b.flashcard?.concept === currentCard?.concept,
  );

  const handleClose = useCallback((): void => {
    setCurrentIndex(0);
    onClose();
  }, [onClose]);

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
    if (gotoEnd) gotoEnd();
  }, [gotoEnd]);

  const handleKeyPress = useCallback(
    (e: KeyboardEvent): void => {
      if (!isOpen) return;
      if (e.key === "ArrowLeft") goToPrevious();
      if (e.key === "ArrowRight") goToNext();
      if (e.key === "Escape") handleClose();
    },
    [goToNext, goToPrevious, isOpen, handleClose],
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
    if (dragOffset > threshold) goToPrevious();
    else if (dragOffset < -threshold) goToNext();
    setDragOffset(0);
  };

  const handleMove = (clientX: number): void => {
    if (!isDragging) return;
    setDragOffset(clientX - startXRef.current);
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
        b.flashcard?.concept === currentCard?.concept,
    );
    if (!bookmark) return;
    await removeToBookmark(bookmark._id);
  };

  const checkDisabled = () => currentIndex === totalCards - 1 && !gotoEnd;

  useEffect(() => {
    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [handleKeyPress]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  if (isLoading) {
    return (
      <CardShell onClose={handleClose}>
        <div className="flex flex-col items-center gap-6 text-center w-full max-w-sm">
          <div className="relative w-14 h-14 shrink-0">
            <svg
              className="w-14 h-14 text-slate-100 dark:text-slate-800"
              viewBox="0 0 56 56"
              fill="none"
            >
              <circle
                cx="28"
                cy="28"
                r="24"
                stroke="currentColor"
                strokeWidth="4"
              />
            </svg>
            <svg
              className="absolute inset-0 w-14 h-14 text-slate-800 dark:text-slate-200 animate-spin"
              style={{ animationDuration: "0.75s" }}
              viewBox="0 0 56 56"
              fill="none"
            >
              <path
                d="M28 4a24 24 0 0 1 24 24"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="space-y-1.5">
            <p className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Loading flashcards…
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Hang tight, preparing your cards
            </p>
          </div>

          <div className="w-full space-y-3 pt-1">
            {[72, 88, 56, 64].map((w, i) => (
              <div
                key={i}
                className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 animate-pulse mx-auto"
                style={{
                  width: `${w}%`,
                  animationDelay: `${i * 120}ms`,
                }}
              />
            ))}
          </div>
        </div>
      </CardShell>
    );
  }

  if (error) {
    return (
      <CardShell onClose={handleClose}>
        <div className="flex flex-col items-center gap-5 text-center px-2">
          <div className="w-14 h-14 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center shrink-0">
            <AlertCircle className="w-7 h-7 text-red-500 dark:text-red-400" />
          </div>
          <div className="space-y-1.5">
            <p className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Something went wrong
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">
              {error}
            </p>
          </div>

          <div className="flex items-center gap-3 mt-1 flex-wrap justify-center">
            {onRetry && (
              <Button
                onClick={onRetry}
                className="
                  rounded-full bg-slate-900 text-white hover:bg-slate-800
                  dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100
                  border-0 ring-0 focus:ring-0 text-sm gap-2
                "
              >
                <RefreshCw className="w-4 h-4" />
                Try again
              </Button>
            )}
            <Button
              onClick={handleClose}
              className="
                rounded-full bg-transparent text-slate-600 hover:bg-slate-100
                dark:text-slate-300 dark:hover:bg-slate-800
                border border-slate-200 dark:border-slate-700
                ring-0 focus:ring-0 text-sm
              "
            >
              Dismiss
            </Button>
          </div>
        </div>
      </CardShell>
    );
  }

  if (!currentCard) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      aria-modal="true"
      role="dialog"
    >
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
      />

      <div className="relative z-10 w-full max-w-2xl">
        <div className="relative py-4">
          {isDragging && (
            <div className="absolute inset-0 flex items-center justify-between pointer-events-none px-4 z-10">
              <div
                className={`transition-opacity duration-200 ${
                  dragOffset > 50 ? "opacity-100" : "opacity-0"
                }`}
              >
                <ArrowLeft className="w-10 h-10 text-emerald-500 animate-pulse" />
              </div>
              <div
                className={`transition-opacity duration-200 ${
                  dragOffset < -50 ? "opacity-100" : "opacity-0"
                }`}
              >
                <ArrowRight className="w-10 h-10 text-emerald-500 animate-pulse" />
              </div>
            </div>
          )}

          <div
            ref={cardRef}
            className="cursor-grab active:cursor-grabbing select-none"
            onTouchStart={(e) => handleStart(e.touches[0].clientX)}
            onTouchMove={(e) => handleMove(e.touches[0].clientX)}
            onTouchEnd={handleEnd}
            onMouseDown={(e) => handleStart(e.clientX)}
            onMouseMove={(e) => handleMove(e.clientX)}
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
                dark:bg-[#131313] dark:text-slate-200
                shadow-[0_20px_60px_rgba(0,0,0,0.25)]
                dark:shadow-[0_20px_60px_rgba(0,0,0,0.6)]
                relative
              "
            >
              <button
                onClick={handleClose}
                className="
                  absolute top-6 right-6 sm:top-8 sm:right-8
                  p-1.5 rounded-full transition
                  text-slate-500 hover:text-slate-800
                  dark:text-slate-400 dark:hover:text-white
                  hover:bg-slate-100 dark:hover:bg-slate-800
                "
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6 sm:space-y-8">
                <div className="space-y-3 sm:space-y-4 w-full">
                  <div className="flex flex-wrap items-center gap-2 w-full sm:grid sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-4">
                    <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400 shrink-0">
                      {currentCard.subject}
                    </p>
                    <h2 className="w-full sm:w-auto order-last sm:order-0 text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-slate-900 dark:text-white text-center px-2 sm:justify-self-center">
                      {currentCard.heading}
                    </h2>
                    <div className="flex items-center gap-2 shrink-0 ml-auto sm:ml-0 sm:justify-self-end">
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
                        aria-label="Bookmark flashcard"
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

                <p className="text-base sm:text-lg md:text-xl leading-relaxed max-w-2xl text-slate-600 dark:text-slate-400">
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

                  <div className="flex flex-col items-center gap-1">
                    <p className="text-xs text-slate-500 dark:text-slate-400 sm:hidden">
                      Swipe left / right
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500">
                      {currentIndex + 1} / {totalCards}
                    </p>
                  </div>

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
                      {currentIndex === totalCards - 1 ? "Finish" : "Next"}
                      <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlashCardModal;
