import Bookmarks from "../models/Bookmarks.js";
import AppError from "../utils/AppError.js";
import { ERRORS } from "../utils/errorUtils.js";

const addBookmark = async ({ userId, bookmarkType, question, flashcard }) => {
  if (!userId || !bookmarkType) {
    throw new AppError(
      ERRORS.INVALID_REQUEST.message,
      ERRORS.INVALID_REQUEST.status,
      ERRORS.INVALID_REQUEST.code,
    );
  }

  if (!["question", "flashcard"].includes(bookmarkType)) {
    throw new AppError(
      ERRORS.INVALID_BOOKMARK_TYPE.message,
      ERRORS.INVALID_BOOKMARK_TYPE.status,
      ERRORS.INVALID_BOOKMARK_TYPE.code,
    );
  }

  if (bookmarkType === "question" && !question) {
    throw new AppError(
      ERRORS.QUESTION_BOOKMARK_INVALID.message,
      ERRORS.QUESTION_BOOKMARK_INVALID.status,
      ERRORS.QUESTION_BOOKMARK_INVALID.code,
    );
  }

  if (bookmarkType === "flashcard" && !flashcard) {
    throw new AppError(
      ERRORS.FLASHCARD_BOOKMARK_INVALID.message,
      ERRORS.FLASHCARD_BOOKMARK_INVALID.status,
      ERRORS.FLASHCARD_BOOKMARK_INVALID.code,
    );
  }

  const existingQuery = { user: userId, bookmarkType };

  if (bookmarkType === "question") {
    existingQuery["question.question"] = question.question;
  } else {
    existingQuery["flashcard.heading"] = flashcard.heading;
  }

  const existingBookmark = await Bookmarks.findOne(existingQuery).lean();

  if (existingBookmark) {
    throw new AppError(
      ERRORS.BOOKMARK_ALREADY_EXISTS.message,
      ERRORS.BOOKMARK_ALREADY_EXISTS.status,
      ERRORS.BOOKMARK_ALREADY_EXISTS.code,
    );
  }

  // Create new bookmark
  const bookmarkData = {
    user: userId,
    bookmarkType,
  };

  if (bookmarkType === "question") {
    bookmarkData.question = question;
  } else {
    bookmarkData.flashcard = flashcard;
  }

  const bookmark = await Bookmarks.create(bookmarkData);
  return bookmark;
};

const getAllBookmarks = async ({
  userId,
  bookmarkType,
  searchQuery,
  subject,
  difficulty,
  page = 1,
  limit,
  sortBy = "createdAt",
  sortOrder = "desc",
}) => {
  if (!userId) {
    throw new AppError(
      ERRORS.INVALID_REQUEST.message,
      ERRORS.INVALID_REQUEST.status,
      ERRORS.INVALID_REQUEST.code,
    );
  }

  const query = { user: userId };

  if (bookmarkType) {
    if (!["question", "flashcard"].includes(bookmarkType)) {
      throw new AppError(
        ERRORS.INVALID_BOOKMARK_TYPE.message,
        ERRORS.INVALID_BOOKMARK_TYPE.status,
        ERRORS.INVALID_BOOKMARK_TYPE.code,
      );
    }
    query.bookmarkType = bookmarkType;
  }

  if (subject) {
    query.$or = [
      { "question.subject": subject },
      { "flashcard.subject": subject },
    ];
  }

  if (difficulty) {
    query.$or = query.$or || [];
    if (query.$or.length === 0) {
      query.$or = [
        { "question.difficulty": difficulty },
        { "flashcard.difficulty": difficulty },
      ];
    } else {
      query.$and = [
        { $or: query.$or },
        {
          $or: [
            { "question.difficulty": difficulty },
            { "flashcard.difficulty": difficulty },
          ],
        },
      ];
      delete query.$or;
    }
  }

  if (searchQuery && searchQuery.trim()) {
    const searchRegex = new RegExp(searchQuery.trim(), "i");

    const searchConditions = [
      { bookmarkType: searchRegex },

      { "question.question": searchRegex },
      { "question.options": searchRegex },
      { "question.explanation": searchRegex },
      { "question.keywords": { $in: [searchRegex] } },
      { "question.subject": searchRegex },
      { "question.difficulty": searchRegex },

      { "flashcard.topic": searchRegex },
      { "flashcard.heading": searchRegex },
      { "flashcard.concept": searchRegex },
      { "flashcard.keywords": { $in: [searchRegex] } },
      { "flashcard.subject": searchRegex },
      { "flashcard.difficulty": searchRegex },
    ];

    if (query.$and) {
      query.$and.push({ $or: searchConditions });
    } else if (query.$or) {
      query.$and = [{ $or: query.$or }, { $or: searchConditions }];
      delete query.$or;
    } else {
      query.$or = searchConditions;
    }
  }

  const sort = {};
  sort[sortBy] = sortOrder === "asc" ? 1 : -1;

  const skip = (page - 1) * limit;

  const [bookmarks, total] = await Promise.all([
    Bookmarks.find(query).sort(sort).skip(skip).limit(parseInt(limit)).lean(),
    Bookmarks.countDocuments(query),
  ]);

  return {
    bookmarks,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

const getBookmarkById = async ({ bookmarkId, userId }) => {
  if (!bookmarkId || !userId) {
    throw new AppError(
      ERRORS.INVALID_REQUEST.message,
      ERRORS.INVALID_REQUEST.status,
      ERRORS.INVALID_REQUEST.code,
    );
  }

  const bookmark = await Bookmarks.findOne({
    _id: bookmarkId,
    user: userId,
  }).lean();

  if (!bookmark) {
    throw new AppError(
      ERRORS.BOOKMARK_NOT_FOUND.message,
      ERRORS.BOOKMARK_NOT_FOUND.status,
      ERRORS.BOOKMARK_NOT_FOUND.code,
    );
  }

  return bookmark;
};

const deleteBookmark = async ({ bookmarkId, userId }) => {
  if (!bookmarkId || !userId) {
    throw new AppError(
      ERRORS.INVALID_REQUEST.message,
      ERRORS.INVALID_REQUEST.status,
      ERRORS.INVALID_REQUEST.code,
    );
  }

  const bookmark = await Bookmarks.findOneAndDelete({
    _id: bookmarkId,
    user: userId,
  });

  if (!bookmark) {
    throw new AppError(
      ERRORS.BOOKMARK_NOT_FOUND.message,
      ERRORS.BOOKMARK_NOT_FOUND.status,
      ERRORS.BOOKMARK_NOT_FOUND.code,
    );
  }

  return bookmark;
};

const deleteMultipleBookmarks = async ({ bookmarkIds, userId }) => {
  if (!bookmarkIds || !Array.isArray(bookmarkIds) || bookmarkIds.length === 0) {
    throw new AppError(
      ERRORS.INVALID_REQUEST.message,
      ERRORS.INVALID_REQUEST.status,
      ERRORS.INVALID_REQUEST.code,
    );
  }

  if (!userId) {
    throw new AppError(
      ERRORS.INVALID_REQUEST.message,
      ERRORS.INVALID_REQUEST.status,
      ERRORS.INVALID_REQUEST.code,
    );
  }

  const result = await Bookmarks.deleteMany({
    _id: { $in: bookmarkIds },
    user: userId,
  });

  if (result.deletedCount === 0) {
    throw new AppError(
      ERRORS.BOOKMARK_NOT_FOUND.message,
      ERRORS.BOOKMARK_NOT_FOUND.status,
      ERRORS.BOOKMARK_NOT_FOUND.code,
    );
  }

  return {
    deletedCount: result.deletedCount,
    message: `${result.deletedCount} bookmark(s) deleted successfully`,
  };
};

const searchBookmarks = async ({
  userId,
  searchQuery,
  bookmarkType,
  subject,
  difficulty,
  page = 1,
  limit = 9,
}) => {
  if (!userId) {
    throw new AppError(
      ERRORS.INVALID_REQUEST.message,
      ERRORS.INVALID_REQUEST.status,
      ERRORS.INVALID_REQUEST.code,
    );
  }

  if (!searchQuery || searchQuery.trim().length === 0) {
    throw new AppError(
      ERRORS.INVALID_REQUEST.message,
      ERRORS.INVALID_REQUEST.status,
      ERRORS.INVALID_REQUEST.code,
    );
  }

  const query = { user: userId };

  if (bookmarkType) {
    if (!["question", "flashcard"].includes(bookmarkType)) {
      throw new AppError(
        ERRORS.INVALID_BOOKMARK_TYPE.message,
        ERRORS.INVALID_BOOKMARK_TYPE.status,
        ERRORS.INVALID_BOOKMARK_TYPE.code,
      );
    }
    query.bookmarkType = bookmarkType;
  }

  if (subject) {
    query.$or = [
      { "question.subject": subject },
      { "flashcard.subject": subject },
    ];
  }

  if (difficulty) {
    const difficultyFilter = {
      $or: [
        { "question.difficulty": difficulty },
        { "flashcard.difficulty": difficulty },
      ],
    };

    if (query.$or) {
      query.$and = [{ $or: query.$or }, difficultyFilter];
      delete query.$or;
    } else {
      query.$or = difficultyFilter.$or;
    }
  }

  const searchRegex = new RegExp(searchQuery.trim(), "i");

  const searchConditions = [
    { bookmarkType: searchRegex },

    { "question.question": searchRegex },
    { "question.options": searchRegex },
    { "question.explanation": searchRegex },
    { "question.keywords": { $in: [searchRegex] } },
    { "question.subject": searchRegex },
    { "question.difficulty": searchRegex },

    { "flashcard.topic": searchRegex },
    { "flashcard.heading": searchRegex },
    { "flashcard.concept": searchRegex },
    { "flashcard.keywords": { $in: [searchRegex] } },
    { "flashcard.subject": searchRegex },
    { "flashcard.difficulty": searchRegex },
  ];

  if (query.$and) {
    query.$and.push({ $or: searchConditions });
  } else if (query.$or) {
    query.$and = [{ $or: query.$or }, { $or: searchConditions }];
    delete query.$or;
  } else {
    query.$or = searchConditions;
  }

  const skip = (page - 1) * limit;

  const [bookmarks, total] = await Promise.all([
    Bookmarks.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean(),
    Bookmarks.countDocuments(query),
  ]);

  return {
    bookmarks,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit),
    },
    searchQuery,
  };
};

export default {
  addBookmark,
  getAllBookmarks,
  getBookmarkById,
  deleteBookmark,
  deleteMultipleBookmarks,
  searchBookmarks,
};
