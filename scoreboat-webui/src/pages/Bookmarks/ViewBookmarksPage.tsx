import { useEffect, useMemo, useState, type FC } from "react";
import { Filter } from "lucide-react";
import { useNavigate } from "react-router-dom";
import BookmarkHeader from "../../components/Bookmarks/BookmarkHeader";
import { useBookmark } from "../../hooks/useBookmark";
import SearchInput from "../../components/Search/SearchInput";
import Button from "../../components/ui/Button";
import ModeToogle from "../../components/Bookmarks/ModeToogle";
import FilterPanel from "../../components/Bookmarks/FilterPanel";
import type {
  Bookmark,
  BookmarkFilters,
  GetBookmarksParams,
  SearchBookmarksParams,
} from "../../types";
import MultiDelete from "../../components/Bookmarks/MultiDelete";
import EmptyBookmarks from "../../components/Bookmarks/EmptyBookmarks";
import GridBookmarks from "../../components/Bookmarks/GridBookmarks";
import ListBookmarks from "../../components/Bookmarks/ListBookmarks";
import { useAuth } from "../../hooks/useAuth";
import Loader from "../../components/Loader/Loader";
import { useDebounce } from "../../hooks/useDebounce";
import ConfirmationModal from "../../components/Modal/ConfirmationModal";
import PaginationControls from "../../components/Bookmarks/PaginationControls";
import { usePublic } from "../../hooks/usePublic";

const ViewBookmarksPage: FC = () => {
  const navigate = useNavigate();
  const { userInfo } = useAuth();
  const {
    bookmarkPagination,
    bookmarks,
    getAllBookmarks,
    loading,
    searchBookmarks,
    removeToBookmark,
    removeMultipleBookmark,
  } = useBookmark();
  const { getActiveSubjects, publicSubjects, publicLoading } = usePublic();
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedBookmarks, setSelectedBookmarks] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [filters, setFilters] = useState<BookmarkFilters>({
    type: "all",
    difficulty: "all",
    sortOrder: "desc",
    subject: "all",
    page: 1,
    limit: 9,
  });
  const [modalOpen, setModalOpen] = useState({
    isOpen: false,
    type: "" as "multi" | "single" | "",
  });

  const debouncedSearch = useDebounce(searchQuery, 1000);

  const handleDeleteAction = (type: "single" | "multi", id?: string) => {
    if (type === "single" && id) {
      setSelectedId(id);
      setModalOpen({ isOpen: true, type: "single" });
    } else if (type === "multi") {
      setModalOpen({ isOpen: true, type: "multi" });
    } else {
      return;
    }
  };

  const handleDeleteBookmark = async () => {
    if (selectedId) {
      await removeToBookmark(selectedId, true);
    }
    setModalOpen({ isOpen: false, type: "" });
    setSelectedId("");
  };

  const handleBulkDelete = async () => {
    if (selectedBookmarks.length === 0) return;

    await removeMultipleBookmark(selectedBookmarks, true);
    setModalOpen({ isOpen: false, type: "" });
    setSelectedBookmarks([]);
  };

  const toggleSelectBookmark = (bookmark: Bookmark) => {
    if (selectedBookmarks.includes(bookmark._id)) {
      setSelectedBookmarks(
        selectedBookmarks.filter((bId) => bId !== bookmark._id),
      );
    } else {
      setSelectedBookmarks([...selectedBookmarks, bookmark._id]);
    }
  };

  const handleOpenBookmark = (id: string) => {
    navigate("/bookmark-details", {
      state: {
        bookmarkId: id,
      },
    });
  };

  const bookmarkParams = useMemo(() => {
    const params: GetBookmarksParams = {};

    if (filters.type !== "all") {
      params.bookmarkType = filters.type;
    }

    if (filters.difficulty !== "all") {
      params.difficulty = filters.difficulty;
    }

    if (filters.subject !== "all") {
      params.subject = filters.subject;
    }

    if (filters.sortOrder) {
      params.sortOrder = filters.sortOrder;
    }

    if (filters.page) {
      params.page = filters.page;
    }

    if (filters.limit) {
      params.limit = filters.limit;
    }

    return Object.keys(params).length > 0 ? params : undefined;
  }, [
    filters.type,
    filters.difficulty,
    filters.subject,
    filters.sortOrder,
    filters.page,
    filters.limit,
  ]);

  const searchBookmarkParams = useMemo<
    SearchBookmarksParams | undefined
  >(() => {
    if (!debouncedSearch.trim()) return undefined;

    return {
      q: debouncedSearch.trim(),
      page: filters.page,
      limit: filters.limit,
    };
  }, [debouncedSearch, filters.page, filters.limit]);

  useEffect(() => {
    if (!searchBookmarkParams) return;

    searchBookmarks(searchBookmarkParams, true);
  }, [searchBookmarkParams, searchBookmarks]);

  useEffect(() => {
    if (userInfo) {
      getActiveSubjects({
        examId: userInfo?.user?.exam.examId,
        courseId: userInfo?.user?.course.courseId,
      });
    }
  }, [getActiveSubjects, userInfo]);

  useEffect(() => {
    if (debouncedSearch.trim()) return;

    getAllBookmarks(bookmarkParams, true);
  }, [bookmarkParams, debouncedSearch, getAllBookmarks]);

  return (
    <>
      <div className="min-h-screen">
        <div className="mx-auto max-w-7xl py-4 sm:py-2">
          <BookmarkHeader bookmarksCount={bookmarkPagination?.total ?? 0} />
          <div className="mb-6 space-y-4 opacity-0 animate-fade-in delay-100">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <div className="w-full flex-1">
                <SearchInput
                  placeholder="Search bookmarks, tags, or descriptions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onClear={() => setSearchQuery("")}
                />
              </div>
              <div className="flex w-full gap-3 sm:w-auto">
                <Button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`flex-1 sm:flex-none h-[52px] px-5 rounded-xl font-medium transition-all duration-300 flex items-center justify-center gap-2 ring-0 focus:ring-0 ${
                    showFilters
                      ? "bg-indigo-600 text-white"
                      : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:border-indigo-400"
                  }`}
                >
                  <Filter className="w-5 h-5" />
                  <span className="text-sm font-medium">Filters</span>
                </Button>
                <ModeToogle viewMode={viewMode} setViewMode={setViewMode} />
              </div>
            </div>

            {showFilters && (
              <FilterPanel
                filters={filters}
                setFilters={setFilters}
                subjects={publicSubjects.map((sub) => sub.title)}
              />
            )}
            {selectedBookmarks.length > 0 && (
              <MultiDelete
                selectedBookmarks={selectedBookmarks}
                setSelectedBookmarks={setSelectedBookmarks}
                handleBulkDelete={() => handleDeleteAction("multi")}
              />
            )}
          </div>
          {loading || publicLoading ? (
            <Loader />
          ) : bookmarks.length === 0 ? (
            <EmptyBookmarks searchQuery={searchQuery} />
          ) : (
            <>
              {viewMode === "grid" ? (
                <GridBookmarks
                  bookmarks={bookmarks}
                  selectedBookmarks={selectedBookmarks}
                  toggleSelectBookmark={toggleSelectBookmark}
                  handleDeleteBookmark={(id) =>
                    handleDeleteAction("single", id)
                  }
                  handleOpenBookmark={handleOpenBookmark}
                />
              ) : (
                <ListBookmarks
                  bookmarks={bookmarks}
                  selectedBookmarks={selectedBookmarks}
                  toggleSelectBookmark={toggleSelectBookmark}
                  handleDeleteBookmark={(id) =>
                    handleDeleteAction("single", id)
                  }
                  handleOpenBookmark={handleOpenBookmark}
                />
              )}

              {bookmarkPagination && bookmarkPagination.pages > 1 && (
                <div className="flex justify-end mt-6">
                  <PaginationControls
                    currentPage={filters.page}
                    totalPages={bookmarkPagination.pages}
                    onPageChange={(page) =>
                      setFilters((prev) => ({ ...prev, page }))
                    }
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <ConfirmationModal
        isOpen={modalOpen.isOpen}
        onClose={() => {
          setModalOpen({ isOpen: false, type: "" });
          setSelectedId("");
          setSelectedBookmarks([]);
        }}
        onConfirm={
          modalOpen.type === "single" ? handleDeleteBookmark : handleBulkDelete
        }
        title={
          modalOpen.type === "single" ? "Delete Bookmark" : "Delete Bookmarks"
        }
        subtitle={
          modalOpen.type === "single"
            ? "Are you sure you want to delete this bookmark? This action cannot be undone."
            : `Are you sure you want to delete these ${selectedBookmarks.length} bookmarks? This action cannot be undone.`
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

export default ViewBookmarksPage;
