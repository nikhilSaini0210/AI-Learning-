import { createContext, useCallback, useState, type FC } from "react";
import type {
  AddBookmarkPayload,
  Bookmark,
  BookmarkContextType,
  GetBookmarksParams,
  Message,
  Pagination,
  ProviderProps,
  SearchBookmarksParams,
} from "../types";
import { bookmarkService } from "../services/bookmarks.service";
import { ApiError } from "../utils/ApiError";

const BookmarkContext = createContext<BookmarkContextType | undefined>(
  undefined,
);

export const BookmarkProvider: FC<ProviderProps> = ({ children }) => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);
  const [bookmarkPagination, setBookmarkPagination] =
    useState<Pagination | null>(null);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [bookmark, setBookmark] = useState<Bookmark | null>(null);

  const resetAllBookmarkStates = useCallback(() => {
    setLoading(false);
    setMessage(null);
  }, []);

  const resetBookmarks = useCallback(() => {
    setBookmarks([]);
    resetAllBookmarkStates();
  }, [resetAllBookmarkStates]);

  const addToBookmark = async (
    payload: AddBookmarkPayload,
    loader: boolean = false,
  ) => {
    if (loader) {
      setLoading(true);
    }
    setMessage(null);
    try {
      const response = await bookmarkService.addToBookmark(payload);
      if (response.success) {
        await getAllBookmarks();
        setMessage({
          type: "success",
          text: response.message ?? "Bookmark added successfully",
        });
      }
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        setMessage({
          type: "error",
          text: error.message || "Failed to add bookmark",
        });
      } else {
        setMessage({ type: "error", text: "Failed to add bookmark" });
      }
    } finally {
      setLoading(false);
    }
  };

  const removeToBookmark = async (
    bookmarkId: string,
    loader: boolean = false,
  ) => {
    if (loader) {
      setLoading(true);
    }
    setMessage(null);
    try {
      setBookmarks((prev) =>
        prev.filter((bookmark) => bookmark._id !== bookmarkId),
      );
      const response = await bookmarkService.removeToBookmark(bookmarkId);
      if (response.success) {
        await getAllBookmarks();
        setMessage({
          type: "success",
          text: response.message ?? "Bookmark removed successfully",
        });
      }
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        setMessage({
          type: "error",
          text: error.message || "Failed to remove bookmark",
        });
      } else {
        setMessage({ type: "error", text: "Failed to remove bookmark" });
      }
    } finally {
      setLoading(false);
    }
  };

  const getAllBookmarks = useCallback(
    async (params?: GetBookmarksParams, loader: boolean = false) => {
      if (loader) {
        setLoading(true);
      }
      setMessage(null);
      try {
        const response = await bookmarkService.getAllBookmarks(params);
        if (response.success) {
          setBookmarks(response.data);
          setBookmarkPagination(response.pagination);
        }
      } catch (error: unknown) {
        if (error instanceof ApiError) {
          setMessage({
            type: "error",
            text: error.message || "Failed to get all bookmark",
          });
        } else {
          setMessage({ type: "error", text: "Failed to get all bookmark" });
        }
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const searchBookmarks = useCallback(
    async (params: SearchBookmarksParams, loader: boolean = false) => {
      if (loader) {
        setLoading(true);
      }
      setMessage(null);
      try {
        const response = await bookmarkService.searchBookmarks(params);
        if (response.success) {
          setBookmarks(response.data);
          setBookmarkPagination(response.pagination);
        }
      } catch (error: unknown) {
        if (error instanceof ApiError) {
          setMessage({
            type: "error",
            text: error.message || "Failed to search bookmarks",
          });
        } else {
          setMessage({ type: "error", text: "Failed to search bookmarks" });
        }
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const removeMultipleBookmark = async (
    payload: string[],
    loader: boolean = false,
  ) => {
    if (loader) {
      setLoading(true);
    }
    setMessage(null);
    try {
      const response = await bookmarkService.removeMultipleBookmark(payload);
      if (response.success) {
        await getAllBookmarks();
        setMessage({
          type: "success",
          text: response.message ?? "Bookmarks removed successfully",
        });
      }
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        setMessage({
          type: "error",
          text: error.message || "Failed to remove bookmarks",
        });
      } else {
        setMessage({ type: "error", text: "Failed to remove bookmarks" });
      }
    } finally {
      setLoading(false);
    }
  };

  const getBookmarkById = useCallback(
    async (bookmarkId: string, loader: boolean = false) => {
      if (loader) {
        setLoading(true);
      }
      setMessage(null);
      try {
        const response = await bookmarkService.getBookmarkById(bookmarkId);
        if (response.success) {
          setBookmark(response.data);
        }
      } catch (error: unknown) {
        if (error instanceof ApiError) {
          setMessage({
            type: "error",
            text: error.message || "Failed to get bookmark",
          });
        } else {
          setMessage({ type: "error", text: "Failed to get bookmark" });
        }
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const value: BookmarkContextType = {
    loading,
    message,
    bookmarks,
    bookmarkPagination,
    bookmark,
    resetBookmarks,
    resetAllBookmarkStates,
    addToBookmark,
    getAllBookmarks,
    removeToBookmark,
    searchBookmarks,
    removeMultipleBookmark,
    getBookmarkById,
  };

  return (
    <BookmarkContext.Provider value={value}>
      {children}
    </BookmarkContext.Provider>
  );
};

export default BookmarkContext;
