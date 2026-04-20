import ExamResult from "../models/ExamResult.js";
import Plan from "../models/plans.js";
import Subscription from "../models/Subscription.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import { ERRORS } from "../utils/errorUtils.js";
import cache, { CACHE_KEYS, CACHE_TTL } from "../utils/cacheService.js";

const paidPlan = async (userId, mode) => {
  const subscription = await Subscription.findOne({ userId, isActive: true });

  if (!subscription) {
    throw new AppError(
      ERRORS.SUBSCRIPTION_REQUIRED.message,
      ERRORS.SUBSCRIPTION_REQUIRED.status,
      ERRORS.SUBSCRIPTION_REQUIRED.code,
    );
  }

  const now = new Date();

  if (now > subscription.expiryDate) {
    const plan = await Plan.findOne({ code: "FREE", isActive: true });

    subscription.planType = "FREE";
    subscription.price = plan.price;
    subscription.flashCardsPerWeek = plan.flashCardsPerWeek;
    subscription.flashCardsRemainingThisWeek = plan.flashCardsPerWeek;
    subscription.flashCardsUsedThisWeek = 0;

    subscription.totalExams = plan.examsTotal;
    subscription.examsUsed = plan.examsTotal;
    subscription.examsRemaining = plan.examsTotal;

    subscription.totalMockTests = plan.mockTestsTotal;
    subscription.mockTestsUsed = plan.mockTestsTotal;
    subscription.mockTestsRemaining = plan.mockTestsTotal;

    subscription.questionFormats = plan.questionFormats;

    subscription.startDate = new Date();
    subscription.expiryDate = null;
    subscription.currentMonth = startDate.getMonth() + 1;
    subscription.currentYear = startDate.getFullYear();

    subscription.isActive = true;
    subscription.paymentId = null;
    await subscription.save();

    throw new AppError(
      ERRORS.SUBSCRIPTION_EXPIRED.message,
      ERRORS.SUBSCRIPTION_EXPIRED.status,
      ERRORS.SUBSCRIPTION_EXPIRED.code,
    );
  }

  if (mode === "take_exam") {
    if (subscription.examsRemaining <= 0) {
      throw new AppError(
        ERRORS.EXAM_QUOTA_EXCEEDED.message,
        ERRORS.EXAM_QUOTA_EXCEEDED.status,
        ERRORS.EXAM_QUOTA_EXCEEDED.code,
      );
    }

    if (subscription.examsRemainingThisMonth <= 0) {
      throw new AppError(
        ERRORS.MONTHLY_EXAM_LIMIT_EXCEEDED.message,
        ERRORS.MONTHLY_EXAM_LIMIT_EXCEEDED.status,
        ERRORS.MONTHLY_EXAM_LIMIT_EXCEEDED.code,
      );
    }

    subscription.examsUsed += 1;
    subscription.examsRemaining -= 1;
    subscription.examsUsedThisMonth += 1;
    subscription.examsRemainingThisMonth -= 1;
  } else {
    if (subscription.mockTestsRemaining <= 0) {
      throw new AppError(
        ERRORS.MOCK_QUOTA_EXCEEDED.message,
        ERRORS.MOCK_QUOTA_EXCEEDED.status,
        ERRORS.MOCK_QUOTA_EXCEEDED.code,
      );
    }

    if (subscription.mockTestsRemainingThisMonth <= 0) {
      throw new AppError(
        ERRORS.MONTHLY_MOCK_LIMIT_EXCEEDED.message,
        ERRORS.MONTHLY_MOCK_LIMIT_EXCEEDED.status,
        ERRORS.MONTHLY_MOCK_LIMIT_EXCEEDED.code,
      );
    }

    subscription.mockTestsUsed += 1;
    subscription.mockTestsRemaining -= 1;
    subscription.mockTestsUsedThisMonth += 1;
    subscription.mockTestsRemainingThisMonth -= 1;
  }

  await subscription.save();
};

const freePlan = async (userId, mode) => {
  const subscription = await Subscription.findOne({ userId, isActive: true });

  if (!subscription) {
    throw new AppError(
      ERRORS.SUBSCRIPTION_REQUIRED.message,
      ERRORS.SUBSCRIPTION_REQUIRED.status,
      ERRORS.SUBSCRIPTION_REQUIRED.code,
    );
  }

  if (mode === "take_exam") {
    if (subscription.examsRemaining <= 0) {
      throw new AppError(
        ERRORS.EXAM_QUOTA_EXCEEDED.message,
        ERRORS.EXAM_QUOTA_EXCEEDED.status,
        ERRORS.EXAM_QUOTA_EXCEEDED.code,
      );
    }

    subscription.examsUsed += 1;
    subscription.examsRemaining -= 1;
  } else {
    if (subscription.mockTestsRemaining <= 0) {
      throw new AppError(
        ERRORS.MOCK_QUOTA_EXCEEDED.message,
        ERRORS.MOCK_QUOTA_EXCEEDED.status,
        ERRORS.MOCK_QUOTA_EXCEEDED.code,
      );
    }

    subscription.mockTestsUsed += 1;
    subscription.mockTestsRemaining -= 1;
  }

  await subscription.save();
};

const startExam = async ({
  userId,
  exam,
  subject,
  topic,
  totalQuestions,
  mode = "take_exam",
}) => {
  if (!userId || !exam || !subject || !topic || !totalQuestions) {
    throw new AppError(
      ERRORS.INVALID_REQUEST.message,
      ERRORS.INVALID_REQUEST.status,
      ERRORS.INVALID_REQUEST.code,
    );
  }

  const user = await User.findById(userId).select("-passwordHash -__v").lean();

  if (!user) {
    throw new AppError(
      ERRORS.USER_NOT_FOUND.message,
      ERRORS.USER_NOT_FOUND.status,
      ERRORS.USER_NOT_FOUND.code,
    );
  }

  const activeSubscription = await Subscription.findOne({
    userId,
    isActive: true,
  });

  if (!activeSubscription) {
    throw new AppError(
      ERRORS.SUBSCRIPTION_REQUIRED.message,
      ERRORS.SUBSCRIPTION_REQUIRED.status,
      ERRORS.SUBSCRIPTION_REQUIRED.code,
    );
  }

  if (activeSubscription.planType === "FREE") {
    await freePlan(userId, mode);
  } else {
    await paidPlan(userId, mode);
  }

  if (mode === "take_exam") {
    const examResultData = {
      user: userId,
      exam,
      mode,
      subject,
      topic,
      totalQuestions,
      questions: [],
      startTime: new Date(),
      examDate: new Date(),
      attemptedQuestions: 0,
      correct: 0,
      incorrect: 0,
      scorePercentage: 0,
      isSubmitted: false,
    };

    const examResult = await ExamResult.create(examResultData);
    return examResult;
  }
  return null;
};

const updateAttempt = async ({
  examId,
  userId,
  question,
  userAnswer,
  userTimeTaken,
}) => {
  if (!examId || !userId) {
    throw new AppError(
      ERRORS.INVALID_REQUEST.message,
      ERRORS.INVALID_REQUEST.status,
      ERRORS.INVALID_REQUEST.code,
    );
  }

  if (!question) {
    throw new AppError(
      ERRORS.INVALID_REQUEST.message,
      ERRORS.INVALID_REQUEST.status,
      ERRORS.INVALID_REQUEST.code,
    );
  }

  const existingResult = await ExamResult.findOne({
    _id: examId,
    user: userId,
    isSubmitted: false,
  });

  if (!existingResult) {
    throw new AppError(
      ERRORS.EXAM_RESULT_NOT_FOUND.message,
      ERRORS.EXAM_RESULT_NOT_FOUND.status,
      ERRORS.EXAM_RESULT_NOT_FOUND.code,
    );
  }

  if (existingResult.questions.length >= existingResult.totalQuestions) {
    throw new AppError(
      ERRORS.EXAM_MAX_QUESTIONS_REACHED.message,
      ERRORS.EXAM_MAX_QUESTIONS_REACHED.status,
      ERRORS.EXAM_MAX_QUESTIONS_REACHED.code,
    );
  }

  existingResult.questions.push({
    question: question.question,
    options: question.options,
    correctAnswer: question.correctAnswer,
    userAnswer: userAnswer,
    userTimeTaken: userTimeTaken,
    explanation: question.explanation || "",
    difficulty: question.difficulty,
    isCorrect: userAnswer === question.correctAnswer,
    keywords: question.keywords || [],
  });

  const examResult = await existingResult.save();

  return {
    _id: examResult._id,
    attemptedQuestions: examResult.attemptedQuestions,
    exam: examResult.exam,
    subject: examResult.subject,
    topic: examResult.topic,
    totalQuestions: examResult.totalQuestions,
    examDate: examResult.examDate,
    startTime: examResult.startTime,
    timeTaken: examResult.timeTaken,
    userTimeTakenPerQuestion: userTimeTaken,
    correct: examResult.correct,
    incorrect: examResult.incorrect,
    scorePercentage: examResult.scorePercentage,
    isSubmitted: examResult.isSubmitted,
    updatedAt: examResult.updatedAt,
    createdAt: examResult.createdAt,
    user: {
      _id: examResult.user,
    },
  };
};

const submitExam = async ({
  examId,
  userId,
  question,
  userAnswer,
  userTimeTaken,
}) => {
  if (!examId || !userId) {
    throw new AppError(
      ERRORS.INVALID_REQUEST.message,
      ERRORS.INVALID_REQUEST.status,
      ERRORS.INVALID_REQUEST.code,
    );
  }

  if (!question) {
    throw new AppError(
      ERRORS.INVALID_REQUEST.message,
      ERRORS.INVALID_REQUEST.status,
      ERRORS.INVALID_REQUEST.code,
    );
  }

  const existingResult = await ExamResult.findOne({
    _id: examId,
    user: userId,
    isSubmitted: false,
  });

  if (!existingResult) {
    throw new AppError(
      ERRORS.EXAM_RESULT_NOT_FOUND.message,
      ERRORS.EXAM_RESULT_NOT_FOUND.status,
      ERRORS.EXAM_RESULT_NOT_FOUND.code,
    );
  }

  if (existingResult.questions.length >= existingResult.totalQuestions) {
    throw new AppError(
      ERRORS.EXAM_MAX_QUESTIONS_REACHED.message,
      ERRORS.EXAM_MAX_QUESTIONS_REACHED.status,
      ERRORS.EXAM_MAX_QUESTIONS_REACHED.code,
    );
  }

  existingResult.questions.push({
    question: question.question,
    options: question.options,
    correctAnswer: question.correctAnswer,
    userAnswer: userAnswer,
    userTimeTaken: userTimeTaken,
    explanation: question.explanation || "",
    difficulty: question.difficulty,
    isCorrect: userAnswer === question.correctAnswer,
    keywords: question.keywords || [],
  });

  existingResult.endTime = new Date();
  existingResult.isSubmitted = true;

  await existingResult.save();

  // Invalidate leaderboard cache for this exam
  await cache.del(CACHE_KEYS.leaderboard(existingResult.exam));

  await existingResult.populate({
    path: "user",
    select: "username email",
  });

  return {
    _id: existingResult._id,
    attemptedQuestions: existingResult.attemptedQuestions,
    exam: existingResult.exam,
    subject: existingResult.subject,
    topic: existingResult.topic,
    totalQuestions: existingResult.totalQuestions,
    examDate: existingResult.examDate,
    startTime: existingResult.startTime,
    endTime: existingResult.endTime,
    timeTaken: existingResult.timeTaken,
    userTimeTakenPerQuestion: userTimeTaken,
    correct: existingResult.correct,
    incorrect: existingResult.incorrect,
    scorePercentage: existingResult.scorePercentage,
    isSubmitted: existingResult.isSubmitted,
    updatedAt: existingResult.updatedAt,
    createdAt: existingResult.createdAt,
    user: {
      _id: existingResult.user._id,
      username: existingResult.user.username,
      email: existingResult.user.email,
    },
  };
};

const getRecentExamResults = async ({ userId, limit = 5 }) => {
  if (!userId) {
    throw new AppError(
      ERRORS.INVALID_REQUEST.message,
      ERRORS.INVALID_REQUEST.status,
      ERRORS.INVALID_REQUEST.code,
    );
  }

  const recentResults = await ExamResult.find({
    user: userId,
    isSubmitted: true,
  })
    .sort({ examDate: -1, createdAt: -1 })
    .limit(parseInt(limit))
    .select(
      "exam subject topic scorePercentage correct incorrect attemptedQuestions totalQuestions timeTaken examDate",
    )
    .lean();

  return recentResults || [];
};

const getLeaderboard = async ({ userId, exam, subject, topic }) => {
  if (!userId || !exam) {
    throw new AppError(
      ERRORS.INVALID_REQUEST.message,
      ERRORS.INVALID_REQUEST.status,
      ERRORS.INVALID_REQUEST.code,
    );
  }

  const user = await User.findById(userId)
    .select("isVerified isMobileVerified")
    .lean();

  // Try cache for the leaderboard data (keyed by exam)
  const cacheKey = CACHE_KEYS.leaderboard(exam);
  const cachedLeaderboard = await cache.get(cacheKey);

  let result;

  if (!user.isVerified && !user.isMobileVerified) {
    result = await getLeaderboardForUnverifiedUser({
      userId,
      exam,
      subject,
      topic,
    });
  } else if (cachedLeaderboard && !subject && !topic) {
    // Use cached leaderboard only for unfiltered queries
    const leaderboardData = cachedLeaderboard;
    const topTen = leaderboardData.slice(0, 10);
    const userIndex = leaderboardData.findIndex(
      (r) => r.user._id.toString() === userId.toString(),
    );
    let currentUserData = null;
    if (userIndex !== -1) {
      currentUserData = { rank: userIndex + 1, ...leaderboardData[userIndex] };
    }
    const userInTopTen = userIndex !== -1 && userIndex < 10;
    result = {
      topTen: topTen.map((r, i) => ({ rank: i + 1, ...r })),
      currentUser: !userInTopTen && currentUserData ? currentUserData : null,
      totalParticipants: leaderboardData.length,
    };
  } else {
    result = await getLeaderboardForVerifiedUser({
      userId,
      exam,
      subject,
      topic,
    });
  }

  return {
    topTen: result.topTen,
    currentUser: result.currentUser,
    totalParticipants: result.totalParticipants,
  };
};

const getLeaderboardForVerifiedUser = async ({
  userId,
  exam,
  subject,
  topic,
}) => {
  const matchStage = { isSubmitted: true, exam };
  if (topic) matchStage.topic = topic;
  if (subject) matchStage.subject = subject;

  const leaderboardData = await ExamResult.aggregate([
    { $match: matchStage },
    { $sort: { scorePercentage: -1, timeTaken: 1 } },
    {
      $group: {
        _id: "$user",
        bestResult: { $first: "$$ROOT" },
      },
    },
    { $replaceRoot: { newRoot: "$bestResult" } },
    { $sort: { scorePercentage: -1, timeTaken: 1 } },
    {
      $lookup: {
        from: "users",
        localField: "user",
        foreignField: "_id",
        as: "user",
      },
    },
    { $unwind: "$user" },
    {
      $project: {
        user: {
          _id: "$user._id",
          username: "$user.username",
          email: "$user.email",
        },
        exam: 1,
        subject: 1,
        topic: 1,
        scorePercentage: 1,
        timeTaken: 1,
        correct: 1,
        incorrect: 1,
        attemptedQuestions: 1,
        totalQuestions: 1,
        examDate: 1,
      },
    },
  ]);

  // Cache unfiltered leaderboard data for this exam
  if (!subject && !topic) {
    await cache.set(
      CACHE_KEYS.leaderboard(exam),
      leaderboardData,
      CACHE_TTL.LEADERBOARD,
    );
  }

  const topTen = leaderboardData.slice(0, 10);

  const userIndex = leaderboardData.findIndex(
    (result) => result.user._id.toString() === userId.toString(),
  );

  let currentUserData = null;
  if (userIndex !== -1) {
    currentUserData = {
      rank: userIndex + 1,
      ...leaderboardData[userIndex],
    };
  }

  const userInTopTen = userIndex !== -1 && userIndex < 10;

  return {
    topTen: topTen.map((result, index) => ({
      rank: index + 1,
      ...result,
    })),
    currentUser: !userInTopTen && currentUserData ? currentUserData : null,
    totalParticipants: leaderboardData.length,
  };
};

const getLeaderboardForUnverifiedUser = async ({
  userId,
  exam,
  subject,
  topic,
}) => {
  const matchStage = {
    isSubmitted: true,
    exam,
    user: { $ne: userId },
  };

  if (topic) matchStage.topic = topic;
  if (subject) matchStage.subject = subject;

  const leaderboardData = await ExamResult.aggregate([
    { $match: matchStage },

    { $sort: { scorePercentage: -1, timeTaken: 1 } },

    {
      $group: {
        _id: "$user",
        bestResult: { $first: "$$ROOT" },
      },
    },

    { $replaceRoot: { newRoot: "$bestResult" } },

    { $sort: { scorePercentage: -1, timeTaken: 1 } },

    {
      $lookup: {
        from: "users",
        localField: "user",
        foreignField: "_id",
        as: "user",
      },
    },
    { $unwind: "$user" },

    {
      $project: {
        user: {
          _id: "$user._id",
          username: "$user.username",
          email: "$user.email",
        },
        exam: 1,
        subject: 1,
        topic: 1,
        scorePercentage: 1,
        timeTaken: 1,
        correct: 1,
        incorrect: 1,
        attemptedQuestions: 1,
        totalQuestions: 1,
        examDate: 1,
      },
    },
  ]);

  const topTen = leaderboardData.slice(0, 10);

  return {
    topTen: topTen.map((result, index) => ({
      rank: index + 1,
      ...result,
    })),
    currentUser: null,
    totalParticipants: leaderboardData.length,
  };
};

const getExamResultById = async ({ examId, userId }) => {
  if (!examId || !userId) {
    throw new AppError(
      ERRORS.INVALID_REQUEST.message,
      ERRORS.INVALID_REQUEST.status,
      ERRORS.INVALID_REQUEST.code,
    );
  }

  const examResult = await ExamResult.findOne({
    _id: examId,
    user: userId,
  })
    .populate("user", "username email")
    .lean();

  if (!examResult) {
    throw new AppError(
      ERRORS.RESULT_NOT_FOUND.message,
      ERRORS.RESULT_NOT_FOUND.status,
      ERRORS.RESULT_NOT_FOUND.code,
    );
  }

  return examResult;
};

export default {
  startExam,
  updateAttempt,
  submitExam,
  getRecentExamResults,
  getLeaderboard,
  getExamResultById,
};
