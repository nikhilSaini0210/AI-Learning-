import bookmarksService from "../services/bookmarks.service.js";

const addBookmark = async (req, res, next) => {
  try {
    const userId = req.user?._id || req.user?.id;

    const { bookmarkType, question, flashcard } = req.body;

    const bookmark = await bookmarksService.addBookmark({
      userId,
      bookmarkType,
      question,
      flashcard,
    });

    res.status(201).json({
      success: true,
      message: "Bookmark added successfully",
      data: bookmark,
    });
  } catch (error) {
    next(error);
  }
};

const getAllBookmarks = async (req, res, next) => {
  try {
    const userId = req.user?._id || req.user?.id;

    const {
      bookmarkType,
      subject,
      difficulty,
      page,
      limit,
      sortBy,
      sortOrder,
      q,
    } = req.query;

    const result = await bookmarksService.getAllBookmarks({
      userId,
      bookmarkType,
      subject,
      difficulty,
      page,
      limit,
      sortBy,
      sortOrder,
      searchQuery: q,
    });

    res.status(200).json({
      success: true,
      message: "Bookmarks retrieved successfully",
      data: result.bookmarks,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

const getBookmarkById = async (req, res, next) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const { id: bookmarkId } = req.params;

    const bookmark = await bookmarksService.getBookmarkById({
      bookmarkId,
      userId,
    });

    res.status(200).json({
      success: true,
      message: "Bookmark retrieved successfully",
      data: bookmark,
    });
  } catch (error) {
    next(error);
  }
};

const deleteBookmark = async (req, res, next) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const { id: bookmarkId } = req.params;

    const bookmark = await bookmarksService.deleteBookmark({
      bookmarkId,
      userId,
    });

    res.status(200).json({
      success: true,
      message: "Bookmark deleted successfully",
      data: bookmark,
    });
  } catch (error) {
    next(error);
  }
};

const deleteMultipleBookmarks = async (req, res, next) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const { bookmarkIds } = req.body;

    const result = await bookmarksService.deleteMultipleBookmarks({
      bookmarkIds,
      userId,
    });

    res.status(200).json({
      success: true,
      message: result.message,
      data: {
        deletedCount: result.deletedCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

const searchBookmarks = async (req, res, next) => {
  try {
    const userId = req.user?._id || req.user?.id;

    const { q, bookmarkType, subject, difficulty, page, limit } = req.query;

    const result = await bookmarksService.searchBookmarks({
      userId,
      searchQuery: q,
      bookmarkType,
      subject,
      difficulty,
      page,
      limit,
    });

    res.status(200).json({
      success: true,
      message: "Search results retrieved successfully",
      data: result.bookmarks,
      pagination: result.pagination,
      searchQuery: result.searchQuery,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  addBookmark,
  getAllBookmarks,
  getBookmarkById,
  deleteBookmark,
  deleteMultipleBookmarks,
  searchBookmarks,
};
