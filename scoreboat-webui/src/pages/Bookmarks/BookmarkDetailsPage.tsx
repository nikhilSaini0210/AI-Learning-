import { useEffect, useMemo, useState } from "react";
import BackButton from "../../components/ui/BackButton";
import BadgeAndAction from "../../components/BookmarkDetails/BadgeAndAction";
import MetaInformation from "../../components/BookmarkDetails/MetaInformation";
import Keywords from "../../components/BookmarkDetails/Keywords";
import FlashCardContent from "../../components/BookmarkDetails/FlashCardContent";
import QuestionContent from "../../components/BookmarkDetails/QuestionContent";
import BookmarkTabs from "../../components/BookmarkDetails/BookmarkTabs";
// import BookmarkNotes from "../../components/BookmarkDetails/BookmarkNotes";
import Details from "../../components/BookmarkDetails/Details";
import QuickInfo from "../../components/BookmarkDetails/QuickInfo";
import { useLocation, useNavigate } from "react-router-dom";
import { useBookmark } from "../../hooks/useBookmark";
import Loader from "../../components/Loader/Loader";
import type { BookmarkFlashcard, BookmarkQuestion } from "../../types";
import ConfirmationModal from "../../components/Modal/ConfirmationModal";

const BookmarkDetailsPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { bookmarkId } = (location.state as { bookmarkId: string }) || {};
  const { getBookmarkById, loading, bookmark, removeToBookmark } =
    useBookmark();

  const [isBookmarked, setIsBookmarked] = useState<boolean>(true);
  // const [notes, setNotes] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"content" | "notes" | "details">(
    "content"
  );
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showAnswer, setShowAnswer] = useState<boolean>(false);
  const [isOpenModal, setIsOpenModal] = useState<boolean>(false);

  const { isFlashcard, isQuestion, flashcardData, questionData } =
    useMemo(() => {
      const type = bookmark?.bookmarkType;

      return {
        isFlashcard: type === "flashcard",
        isQuestion: type === "question",
        flashcardData:
          type === "flashcard"
            ? (bookmark?.flashcard as BookmarkFlashcard)
            : null,
        questionData:
          type === "question" ? (bookmark?.question as BookmarkQuestion) : null,
      };
    }, [bookmark]);



  // const handleSaveNotes = () => {
  //   alert("Notes saved successfully!");
  // };

  const handleDeleteBookmark = async () => {
    if (bookmark) {
      await removeToBookmark(bookmark._id, true);
      navigate(-1);
    }
    setIsOpenModal(false);
  };

  const handleDelete = () => {
    setIsOpenModal(true);
  };

  const handleAnswerSelect = (index: number) => {
    setSelectedAnswer(index);
  };

  const checkAnswer = () => {
    setShowAnswer(true);
  };

  useEffect(() => {
    if (bookmarkId) {
      getBookmarkById(bookmarkId, true);
    }
  }, [bookmarkId, getBookmarkById]);

  return (
    <>
      <div className="min-h-screen">
        <div className="mx-auto max-w-6xl py-6">
          {loading || !bookmark ? (
            <Loader />
          ) : (
            <>
              <BackButton title="Back to Bookmarks" />
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 sm:p-8 shadow-xl opacity-0 animate-fade-in delay-100">
                    <BadgeAndAction
                      bookmark={bookmark}
                      isFlashcard={isFlashcard}
                      isBookmarked={isBookmarked}
                      setIsBookmarked={setIsBookmarked}
                      handleDelete={handleDelete}
                    />

                    <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                      {isFlashcard
                        ? flashcardData?.heading
                        : "Practice Question"}
                    </h1>

                    <MetaInformation
                      isFlashcard={isFlashcard}
                      flashcardData={flashcardData}
                      questionData={questionData}
                    />

                    <Keywords
                      isFlashcard={isFlashcard}
                      flashcardData={flashcardData}
                      questionData={questionData}
                    />

                    {isFlashcard && flashcardData && (
                      <FlashCardContent flashcardData={flashcardData} />
                    )}

                    {isQuestion && questionData && (
                      <QuestionContent
                        questionData={questionData}
                        selectedAnswer={selectedAnswer}
                        showAnswer={showAnswer}
                        handleAnswerSelect={handleAnswerSelect}
                        checkAnswer={checkAnswer}
                        setShowAnswer={setShowAnswer}
                        setSelectedAnswer={setSelectedAnswer}
                      />
                    )}
                  </div>

                  <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl opacity-0 animate-fade-in delay-200">
                    <BookmarkTabs
                      activeTab={activeTab}
                      setActiveTab={setActiveTab}
                    />

                    <div className="p-6 sm:p-8">
                      {/* {activeTab === "notes" && (
                        <BookmarkNotes
                          bookmark={bookmark}
                          notes={notes}
                          setNotes={setNotes}
                          handleSaveNotes={handleSaveNotes}
                        />
                      )} */}

                      {activeTab === "details" && (
                        <Details
                          isFlashcard={isFlashcard}
                          flashcardData={flashcardData}
                          questionData={questionData}
                          bookmark={bookmark}
                        />
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <QuickInfo
                    isFlashcard={isFlashcard}
                    flashcardData={flashcardData}
                    questionData={questionData}
                  />

                  {/* <QuickActions setActiveTab={setActiveTab} /> */}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      <ConfirmationModal
        isOpen={isOpenModal}
        onClose={() => setIsOpenModal(false)}
        onConfirm={handleDeleteBookmark}
        title={"Delete Bookmark"}
        subtitle={
          "Are you sure you want to delete this bookmark? This action cannot be undone."
        }
        icon="danger"
        confirmText="Delete"
        cancelText="Cancel"
        confirmVariant="danger"
        loading={loading}
      />
    </>
  );
};

export default BookmarkDetailsPage;
