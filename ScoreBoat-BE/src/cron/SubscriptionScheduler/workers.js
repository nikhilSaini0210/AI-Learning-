import Plan from "../../models/plans.js";
import Subscription from "../../models/Subscription.js";
import User from "../../models/User.js";
import logger from "../../utils/logger.js";

export const subssubscriptionExpireWorker = async (job) => {
  const { subscriptionId, userId } = job.data;
  const label = `[worker:${SUB_JOB.EXPIRE}] job=${job.id} sub=${subscriptionId}`;

  logger.info(`${label} Starting`);

  const subscription = await Subscription.findById(subscriptionId);
  if (!subscription) {
    logger.warn(`${label} Subscription not found, skipping`);
    return;
  }

  if (!subscription.expiryDate || subscription.expiryDate > new Date()) {
    logger.info(`${label} Subscription still active (renewed?), skipping`);
    return;
  }
  if (subscription.planType === "FREE") {
    logger.info(`${label} Already on FREE plan, skipping`);
    return;
  }

  // Downgrade to FREE
  const freePlan = await Plan.findOne({ code: "FREE", isActive: true });
  if (!freePlan) throw new Error("FREE plan not found in DB");

  const now = new Date();

  subscription.planType = "FREE";
  subscription.price = freePlan.price;

  subscription.flashCardsPerWeek = freePlan.flashCardsPerWeek;
  subscription.flashCardsUsedThisWeek = 0;

  subscription.totalExams = freePlan.totalExams;
  subscription.examsUsed = 0;
  subscription.examsPerMonth = 0;
  subscription.examsUsedThisMonth = 0;

  subscription.totalMockTests = freePlan.totalMockTests;
  subscription.mockTestsUsed = 0;
  subscription.mockTestsPerMonth = 0;
  subscription.mockTestsUsedThisMonth = 0;

  subscription.questionFormats = freePlan.questionFormats;

  subscription.startDate = now;
  subscription.expiryDate = null;
  subscription.currentMonth = now.getMonth() + 1;
  subscription.currentYear = now.getFullYear();

  subscription.isActive = true;
  subscription.paymentId = null;

  await subscription.save();

  await User.updateOne({ _id: userId }, { $set: { planType: "FREE" } });

  logger.info(`${label} Downgraded user ${userId} to FREE`);
};

export const mothlyResetWorker = async (job) => {
  const label = `[worker:${SUB_JOB.MONTHLY_RESET}] job=${job.id}`;
  logger.info(`${label} Starting monthly counter reset`);

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const result = await Subscription.updateMany(
    {
      isActive: true,
      expiryDate: { $gt: now },
      $or: [
        { currentMonth: { $ne: currentMonth } },
        { currentYear: { $ne: currentYear } },
      ],
    },
    {
      $set: {
        currentMonth,
        currentYear,
        examsUsedThisMonth: 0,
        mockTestsUsedThisMonth: 0,
      },
    },
  );

  await Subscription.updateMany(
    {
      isActive: true,
      expiryDate: { $gt: now },
      currentMonth,
      currentYear,
    },
    [
      {
        $set: {
          examsRemainingThisMonth: "$examsPerMonth",
          mockTestsRemainingThisMonth: "$mockTestsPerMonth",
        },
      },
    ],
  );

  logger.info(
    `${label} Reset ${result.modifiedCount} subscription(s) for ${currentMonth}/${currentYear}`,
  );
};

export const weeklyResetWorker = async (job) => {
  const label = `[worker:${SUB_JOB.WEEKLY_RESET}] job=${job.id}`;
  logger.info(`${label} Starting weekly flashcard reset`);

  const result = await Subscription.updateMany(
    { isActive: true },
    {
      $set: { flashCardsUsedThisWeek: 0 },
    },
  );

  await Subscription.updateMany({ isActive: true }, [
    {
      $set: {
        flashCardsRemainingThisWeek: "$flashCardsPerWeek",
      },
    },
  ]);

  logger.info(
    `${label} Reset flashcard counters for ${result.modifiedCount} subscription(s)`,
  );
};
