import ExamResult from "../models/ExamResult.js";
import Payment from "../models/Payment.js";
import Subscription from "../models/Subscription.js";
import User from "../models/User.js";

const getAnalytics = async () => {
  const [
    overviewStats,
    // revenueByMonth,
    // subscriptionsByMonth,
    // userGrowth,
    // paymentStats,
    // topCourses,
    // topExams,
    // subscriptionBreakdown,
    // userActivityStats,
  ] = await Promise.all([
    getOverviewStats(),
    // getRevenueByMonth(start, end),
    // getSubscriptionsByMonth(start, end),
    // getUserGrowth(start, end),
    // getPaymentStats(start, end),
    // getTopCourses(),
    // getTopExams(),
    // getSubscriptionBreakdown(),
    // getUserActivityStats(),
  ]);

  const data = {
    overview: overviewStats,
    // trends: {
    //   revenue: revenueByMonth,
    //   subscriptions: subscriptionsByMonth,
    //   users: userGrowth,
    // },
    // payments: paymentStats,
    // popular: {
    //   courses: topCourses,
    //   exams: topExams,
    // },
    // subscriptions: subscriptionBreakdown,
    // userActivity: userActivityStats,
  };

  return data;
};

export default {
  getAnalytics,
};

// HELPER FUNCTIONS ------------------>
function getMonthRange(offset = 0) {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const end = new Date(
    now.getFullYear(),
    now.getMonth() + offset + 1,
    0,
    23,
    59,
    59,
    999,
  );
  return { start, end };
}

//   const startAdmin = startDate
//     ? new Date(startDate + "T00:00:00.000Z")
//     : new Date(new Date().setHours(0, 0, 0, 0));

//   const endAdmin = endDate
//     ? new Date(endDate + "T23:59:59.999Z")
//     : new Date(new Date().setHours(23, 59, 59, 999));

async function getOverviewStats() {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  const { start: thisMonthStart, end: thisMonthEnd } = getMonthRange(0);
  const { start: lastMonthStart, end: lastMonthEnd } = getMonthRange(-1);

  const [
    // USERS
    totalUsers,
    verifiedUsers,
    todayUsers,

    thisMonthUsers,
    lastMonthUsers,

    thisMonthVerified,
    lastMonthVerified,

    // PAYMENTS
    totalPayments,

    successPayments,
    failedPayments,
    cancelledPayments,
    pendingPayments,

    totalRevenueAgg,

    thisMonthSuccess,
    lastMonthSuccess,

    thisMonthFailed,
    lastMonthFailed,

    thisMonthCancelled,
    lastMonthCancelled,

    thisMonthPending,
    lastMonthPending,

    thisMonthRevenue,
    lastMonthRevenue,

    // SUBSCRIPTIONS
    totalSubscriptions,
    activeSubscriptions,
    inActiveSubscriptions,
    expiredSubscriptions,

    proSubscriptions,
    trySubscriptions,

    thisMonthNew,
    lastMonthNew,

    thisMonthActive,
    lastMonthActive,

    thisMonthPro,
    lastMonthPro,

    thisMonthTry,
    lastMonthTry,

    // EXAM
    totalExamsAttempted,
    submittedExams,
    uniqueUsers,

    thisMonthAttempts,
    lastMonthAttempts,

    thisMonthSubmitted,
    lastMonthSubmitted,

    thisMonthAvgScore,
    lastMonthAvgScore,

    thisMonthExams,
    lastMonthExams,

    thisMonthSubjects,
    lastMonthSubjects,
  ] = await Promise.all([
    //USERS
    User.countDocuments(),
    User.countDocuments({ isVerified: true }),
    User.countDocuments({ createdAt: { $gte: todayStart, $lte: todayEnd } }),

    User.countDocuments({
      createdAt: { $gte: thisMonthStart, $lte: thisMonthEnd },
    }),
    User.countDocuments({
      createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd },
    }),

    User.countDocuments({
      isVerified: true,
      createdAt: { $gte: thisMonthStart, $lte: thisMonthEnd },
    }),
    User.countDocuments({
      isVerified: true,
      createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd },
    }),

    // PAYMENTS
    Payment.countDocuments(),

    Payment.countDocuments({ status: "SUCCESS" }),
    Payment.countDocuments({ status: "FAILED" }),
    Payment.countDocuments({ status: "CANCELLED" }),
    Payment.countDocuments({ status: "PENDING" }),

    Payment.aggregate([
      { $match: { status: "SUCCESS" } },
      { $group: { _id: null, total: { $sum: { $toDouble: "$amount" } } } },
    ]),

    Payment.countDocuments({
      status: "SUCCESS",
      paidAt: { $gte: thisMonthStart, $lte: thisMonthEnd },
    }),
    Payment.countDocuments({
      status: "SUCCESS",
      paidAt: { $gte: lastMonthStart, $lte: lastMonthEnd },
    }),

    Payment.countDocuments({
      status: "FAILED",
      createdAt: { $gte: thisMonthStart, $lte: thisMonthEnd },
    }),
    Payment.countDocuments({
      status: "FAILED",
      createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd },
    }),

    Payment.countDocuments({
      status: "CANCELLED",
      createdAt: { $gte: thisMonthStart, $lte: thisMonthEnd },
    }),
    Payment.countDocuments({
      status: "CANCELLED",
      createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd },
    }),

    Payment.countDocuments({
      status: "PENDING",
      createdAt: { $gte: thisMonthStart, $lte: thisMonthEnd },
    }),
    Payment.countDocuments({
      status: "PENDING",
      createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd },
    }),

    Payment.aggregate([
      {
        $match: {
          status: "SUCCESS",
          paidAt: { $gte: thisMonthStart, $lte: thisMonthEnd },
        },
      },
      { $group: { _id: null, total: { $sum: { $toDouble: "$amount" } } } },
    ]),

    Payment.aggregate([
      {
        $match: {
          status: "SUCCESS",
          paidAt: { $gte: lastMonthStart, $lte: lastMonthEnd },
        },
      },
      { $group: { _id: null, total: { $sum: { $toDouble: "$amount" } } } },
    ]),

    // SUBSCRIPTIONS
    Subscription.countDocuments(),

    Subscription.countDocuments({ isActive: true }),
    Subscription.countDocuments({ isActive: false }),

    Subscription.countDocuments({
      expiryDate: { $lt: new Date() },
    }),

    Subscription.countDocuments({ planType: "PRO" }),
    Subscription.countDocuments({ planType: "TRY" }),

    Subscription.countDocuments({
      createdAt: { $gte: thisMonthStart, $lte: thisMonthEnd },
    }),
    Subscription.countDocuments({
      createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd },
    }),

    Subscription.countDocuments({
      isActive: true,
      updatedAt: { $gte: thisMonthStart, $lte: thisMonthEnd },
    }),
    Subscription.countDocuments({
      isActive: true,
      updatedAt: { $gte: lastMonthStart, $lte: lastMonthEnd },
    }),

    Subscription.countDocuments({
      planType: "PRO",
      createdAt: { $gte: thisMonthStart, $lte: thisMonthEnd },
    }),
    Subscription.countDocuments({
      planType: "PRO",
      createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd },
    }),

    Subscription.countDocuments({
      planType: "TRY",
      createdAt: { $gte: thisMonthStart, $lte: thisMonthEnd },
    }),
    Subscription.countDocuments({
      planType: "TRY",
      createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd },
    }),

    //EXAM
    ExamResult.countDocuments(),
    ExamResult.countDocuments({ isSubmitted: true }),
    ExamResult.distinct("user").then((u) => u.length),

    // Attempts
    ExamResult.countDocuments({
      createdAt: { $gte: thisMonthStart, $lte: thisMonthEnd },
    }),
    ExamResult.countDocuments({
      createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd },
    }),

    // Submitted
    ExamResult.countDocuments({
      isSubmitted: true,
      createdAt: { $gte: thisMonthStart, $lte: thisMonthEnd },
    }),
    ExamResult.countDocuments({
      isSubmitted: true,
      createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd },
    }),

    // Avg Score
    ExamResult.aggregate([
      {
        $match: {
          isSubmitted: true,
          createdAt: { $gte: thisMonthStart, $lte: thisMonthEnd },
        },
      },
      { $group: { _id: null, avg: { $avg: "$scorePercentage" } } },
    ]),
    ExamResult.aggregate([
      {
        $match: {
          isSubmitted: true,
          createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd },
        },
      },
      { $group: { _id: null, avg: { $avg: "$scorePercentage" } } },
    ]),

    // Exam-wise
    ExamResult.aggregate([
      { $match: { createdAt: { $gte: thisMonthStart, $lte: thisMonthEnd } } },
      { $group: { _id: "$exam", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    ExamResult.aggregate([
      { $match: { createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd } } },
      { $group: { _id: "$exam", count: { $sum: 1 } } },
    ]),

    // Subject-wise
    ExamResult.aggregate([
      { $match: { createdAt: { $gte: thisMonthStart, $lte: thisMonthEnd } } },
      { $group: { _id: "$subject", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    ExamResult.aggregate([
      { $match: { createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd } } },
      { $group: { _id: "$subject", count: { $sum: 1 } } },
    ]),
  ]);

  const thisMonthRevenueValue = thisMonthRevenue[0]?.total || 0;
  const lastMonthRevenueValue = lastMonthRevenue[0]?.total || 0;

  const totalRevenue = totalRevenueAgg[0]?.total || 0;

  const calcGrowth = (current, previous) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return (((current - previous) / previous) * 100).toFixed(2);
  };

  const thisMonthAvg = thisMonthAvgScore[0]?.avg || 0;
  const lastMonthAvg = lastMonthAvgScore[0]?.avg || 0;

  const toMap = (arr) =>
    arr.reduce((acc, cur) => {
      acc[cur._id] = cur.count;
      return acc;
    }, {});

  const thisSubjects = toMap(thisMonthSubjects);
  const lastSubjects = toMap(lastMonthSubjects);

  const thisExams = toMap(thisMonthExams);
  const lastExams = toMap(lastMonthExams);

  const subjectTrend = Object.keys(thisSubjects).map((subject) => {
    const current = thisSubjects[subject] || 0;
    const previous = lastSubjects[subject] || 0;

    return {
      subject,
      thisMonth: current,
      lastMonth: previous,
      growthPercent: calcGrowth(current, previous),
    };
  });

  const examTrend = Object.keys(thisExams).map((exam) => {
    const current = thisExams[exam] || 0;
    const previous = lastExams[exam] || 0;

    return {
      exam,
      thisMonth: current,
      lastMonth: previous,
      growthPercent: calcGrowth(current, previous),
    };
  });

  return {
    totalUsers,
    verifiedUsers,
    newUsersToday: todayUsers,

    totalPayments,
    successPayments,
    failedPayments,
    cancelledPayments,
    pendingPayments,
    totalRevenue,

    totalSubscriptions,
    activeSubscriptions,
    inActiveSubscriptions,
    expiredSubscriptions,
    proSubscriptions,
    trySubscriptions,

    totalExamsAttempted,
    submittedExams,
    uniqueUsers,
    avgScore: thisMonthAvg.toFixed(2),

    monthlyTrend: {
      users: {
        thisMonth: thisMonthUsers,
        lastMonth: lastMonthUsers,
        growthPercent: calcGrowth(thisMonthUsers, lastMonthUsers),
      },
      verifiedUsers: {
        thisMonth: thisMonthVerified,
        lastMonth: lastMonthVerified,
        growthPercent: calcGrowth(thisMonthVerified, lastMonthVerified),
      },
      successPayments: {
        thisMonth: thisMonthSuccess,
        lastMonth: lastMonthSuccess,
        growthPercent: calcGrowth(thisMonthSuccess, lastMonthSuccess),
      },
      failedPayments: {
        thisMonth: thisMonthFailed,
        lastMonth: lastMonthFailed,
        growthPercent: calcGrowth(thisMonthFailed, lastMonthFailed),
      },
      cancelledPayments: {
        thisMonth: thisMonthCancelled,
        lastMonth: lastMonthCancelled,
        growthPercent: calcGrowth(thisMonthCancelled, lastMonthCancelled),
      },
      pendingPayments: {
        thisMonth: thisMonthPending,
        lastMonth: lastMonthPending,
        growthPercent: calcGrowth(thisMonthPending, lastMonthPending),
      },
      revenue: {
        thisMonth: thisMonthRevenueValue,
        lastMonth: lastMonthRevenueValue,
        growthPercent: calcGrowth(thisMonthRevenueValue, lastMonthRevenueValue),
      },
      newSubscriptions: {
        thisMonth: thisMonthNew,
        lastMonth: lastMonthNew,
        growthPercent: calcGrowth(thisMonthNew, lastMonthNew),
      },
      activeSubscriptions: {
        thisMonth: thisMonthActive,
        lastMonth: lastMonthActive,
        growthPercent: calcGrowth(thisMonthActive, lastMonthActive),
      },
      proPlans: {
        thisMonth: thisMonthPro,
        lastMonth: lastMonthPro,
        growthPercent: calcGrowth(thisMonthPro, lastMonthPro),
      },
      tryPlans: {
        thisMonth: thisMonthTry,
        lastMonth: lastMonthTry,
        growthPercent: calcGrowth(thisMonthTry, lastMonthTry),
      },
      attemptedExam: {
        thisMonth: thisMonthAttempts,
        lastMonth: lastMonthAttempts,
        growthPercent: calcGrowth(thisMonthAttempts, lastMonthAttempts),
      },
      submittedExam: {
        thisMonth: thisMonthSubmitted,
        lastMonth: lastMonthSubmitted,
        growthPercent: calcGrowth(thisMonthSubmitted, lastMonthSubmitted),
      },
      avgScore: {
        thisMonth: thisMonthAvg.toFixed(2),
        lastMonth: lastMonthAvg.toFixed(2),
        growthPercent: calcGrowth(thisMonthAvg, lastMonthAvg),
      },
      subjects: subjectTrend,
      exams: examTrend,
    },
  };
}
