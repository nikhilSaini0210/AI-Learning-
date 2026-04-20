import React from "react";
import ProfileCard from "./ProfileCard";
import SectionHeader from "./SectionHeader";
import { Bookmark as BK, ChevronRight } from "lucide-react";
import type { Bookmark, Pagination } from "../../types";
import { useNavigate } from "react-router-dom";

interface Props {
  bookmarkPagination: Pagination | null;
  bookmarks: Bookmark[];
  handleActionCard: (b: string) => void;
}

const BookmarksSection: React.FC<Props> = ({
  bookmarkPagination,
  bookmarks,
  handleActionCard,
}) => {
  const navigate = useNavigate();

  const handleOpenBookmark = (id: string) => {
    navigate("/bookmark-details", {
      state: {
        bookmarkId: id,
      },
    });
  };

  return (
    <ProfileCard delay="delay-1000">
      <div className="p-6 sm:p-8">
        <SectionHeader
          icon={BK}
          title="Recent Bookmarks"
          subtitle={`${bookmarkPagination?.total ?? 0} saved items`}
        />

        <div className="space-y-3">
          {bookmarks.slice(0, 3).map((bookmark, index) => (
            <div
              key={bookmark._id}
              className="p-4 bg-linear-to-r from-gray-50 to-white dark:from-gray-700 
                           dark:to-gray-800 rounded-lg border border-gray-200 
                           dark:border-gray-600 transition-all duration-300 
                           hover:shadow-md hover:scale-[1.01] cursor-pointer
                           opacity-0 animate-fade-in group"
              style={{ animationDelay: `${1100 + index * 100}ms` }}
              onClick={() => handleOpenBookmark(bookmark._id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <BK
                    className="w-5 h-5 text-indigo-600 dark:text-indigo-400 
                                           shrink-0 transition-transform duration-300
                                           group-hover:scale-125 group-hover:-rotate-12"
                  />
                  <span
                    className="font-medium text-gray-900 dark:text-white truncate
                                     transition-colors duration-200 
                                     group-hover:text-indigo-600 dark:group-hover:text-indigo-400"
                  >
                    {bookmark.bookmarkType === "flashcard"
                      ? bookmark.flashcard.heading
                      : bookmark.question.question}
                  </span>
                </div>
                <ChevronRight
                  className="w-5 h-5 text-gray-400 shrink-0 ml-2
                                             transition-transform duration-300 
                                             group-hover:translate-x-1"
                />
              </div>
            </div>
          ))}
        </div>

        <button
          className="w-full mt-4 py-3 text-center text-indigo-600 dark:text-indigo-400 
                       font-medium hover:bg-indigo-50 dark:hover:bg-indigo-900/20 
                       rounded-lg transition-all duration-300 hover:scale-[1.02]
                       active:scale-[0.98]"
          onClick={() => handleActionCard("bookmarks")}
        >
          View All Bookmarks →
        </button>
      </div>
    </ProfileCard>
  );
};

export default BookmarksSection;
