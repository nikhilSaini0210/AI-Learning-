import config from "../../config/index.js";
import Payment from "../../models/Payment.js";
import User from "../../models/User.js";
import whatsappService from "../../services/whatsapp.service.js";
import {
  sendPaymentReminderEmail,
  sendUpgradeEmail,
} from "../../utils/email.js";
import logger from "../../utils/logger.js";
import {
  BUCKET_MS,
  JOB,
  JOB_OPTIONS,
  MAX_REMINDER_HOURS,
  REMINDER_INTERVALS,
  REMINDER_WINDOW_HOURS,
  UPGRADE_BATCH_SIZE,
} from "./constants.js";
import { isJobActive, msToHours } from "./helper.js";
import { paymentQueue, userQueue } from "./queueInstances.js";

export const paymentScanWorker = async (_job) => {
  const label = `[worker:${JOB.PAYMENT_SCAN}]`;

  logger.info(`${label} Starting payment reminder scan...`);

  const now = new Date();
  const cutoff = new Date(now.getTime() - MAX_REMINDER_HOURS * 60 * 60 * 1000);

  const payments = await Payment.find({
    status: { $in: ["PENDING", "FAILED"] },
    createdAt: { $gte: cutoff, $lte: now },
    remindersSent: { $lt: REMINDER_INTERVALS.length },
  })
    .select("_id userId planType amount createdAt remindersSent")
    .lean();

  let enqueued = 0;

  for (const payment of payments) {
    const hoursSince = msToHours(now - new Date(payment.createdAt));

     const remindersSent = payment.remindersSent ?? 0;

    for (const reminder of REMINDER_INTERVALS) {
      const windowOpen = reminder.hours;
      const windowClose = reminder.hours + REMINDER_WINDOW_HOURS;
      const inWindow =
        hoursSince >= windowOpen &&
        hoursSince < windowClose &&
        remindersSent < reminder.attempt;

      if (!inWindow) continue;

      const bucket = Math.floor(Date.now() / BUCKET_MS.paymentSend);
      const jobId = `pmtsend:${payment._id}:${reminder.attempt}:${bucket}`;

      if (await isJobActive(paymentQueue, jobId)) {
        logger.debug(`${label} ${jobId} already active, skipping...`);
        continue;
      }

      await paymentQueue.add(
        JOB.PAYMENT_SEND,
        {
          paymentId: payment._id.toString(),
          userId: payment.userId.toString(),
          planType: payment.planType,
          amount: payment.amount,
          attemptNumber: reminder.attempt,
          hoursSince,
        },
        { ...JOB_OPTIONS.paymentSend, jobId },
      );

      enqueued++;
      logger.info(
        `${label} Enqueued ${jobId} (${hoursSince.toFixed(1)} h old, attempt ${reminder.attempt})`,
      );
    }
  }
  logger.info(`${label} Done — ${enqueued} job(s) enqueued`);
};

export const paymentSendWorker = async (job) => {
  const { paymentId, userId, planType, amount, attemptNumber, hoursSince } =
    job.data;
  const label = `[worker:${JOB.PAYMENT_SEND}] job=${job.id} payment=${paymentId} attempt=${attemptNumber}`;

  logger.info(`${label} Processing payment reminder...`);

  const payment = await Payment.findOneAndUpdate(
    {
      _id: paymentId,
      status: { $in: ["PENDING", "FAILED"] },
      remindersSent: { $lt: attemptNumber },
    },
    {
      $set: {
        remindersSent: attemptNumber,
        lastReminderSent: new Date(),
      },
    },
    { new: true },
  );

  if (!payment) {
    logger.info(
      `${label} Guard blocked — payment no longer eligible, skipping`,
    );
    return;
  }

  const user = await User.findById(userId).select(
    "email username mobile mobileCountryCode isMobileVerified isVerified",
  );
  if (!user) throw new Error(`User ${userId} not found`);

  const nextReminder = REMINDER_INTERVALS[attemptNumber];
  const hoursLeft = nextReminder
    ? Math.round(nextReminder.hours - hoursSince)
    : null;

  const retryUrl = `${config.frontendBaseUrl}/payment-failed/${paymentId}`;

  const payload = {
    userName: user.username,
    planType,
    amount,
    attemptNumber,
    retryUrl,
    hoursLeft,
  };

  if (user.email && user.isVerified) {
    await sendPaymentReminderEmail({ userEmail: user.email, ...payload });
    logger.info(`${label} Email → ${user.email}`);
  }

  if (user.mobile && user.mobileCountryCode && user.isMobileVerified) {
    const phone = `${user.mobileCountryCode}${user.mobile}`;
    await whatsappService.sendWhatsAppPaymentReminder({ phone, ...payload });
    logger.info(`${label} WhatsApp → ${phone}`);
  }

  logger.info(`${label} Completed`);
};

export const cancelOldPaymentsWorker = async (job) => {
  const label = `[worker:${JOB.CANCEL_OLD}] job=${job.id}`;
  logger.info(`${label} Starting`);

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const result = await Payment.updateMany(
    {
      status: { $in: ["PENDING", "FAILED"] },
      createdAt: { $lte: sevenDaysAgo },
    },
    {
      $set: {
        status: "CANCELLED",
        failureReason: "Payment expired — not completed within 7 days",
      },
    },
  );

  logger.info(`${label} Cancelled ${result.modifiedCount} payment(s)`);
};

export const upgradeScanWorker = async (_job) => {
  const label = `[worker:${JOB.UPGRADE_SCAN}]`;
  logger.info(`${label} Starting scan`);

  const users = await User.find({
    planType: { $in: ["FREE", "TRY"] },
    lastUpgradeEmailSent: { $exists: false },
    $or: [{ isVerified: true }, { isMobileVerified: true }],
  })
    .select(
      "_id email username mobile mobileCountryCode isMobileVerified isVerified planType",
    )
    .limit(UPGRADE_BATCH_SIZE)
    .lean();

  logger.info(`${label} Found ${users.length} user(s) eligible`);

  let enqueued = 0;

  for (const user of users) {
    const bucket = Math.floor(Date.now() / BUCKET_MS.upgradeSend);
    const jobId = `upgradesend:${user._id}:${bucket}`;

    if (await isJobActive(userQueue, jobId)) {
      logger.debug(`${label} ${jobId} already active, skipping`);
      continue;
    }

    await userQueue.add(
      JOB.UPGRADE_SEND,
      {
        userId: user._id.toString(),
        email: user.email ?? null,
        username: user.username,
        mobile: user.mobile ?? null,
        mobileCountryCode: user.mobileCountryCode ?? null,
        isMobileVerified: user.isMobileVerified ?? false,
        isVerified: user.isVerified ?? false,
        planType: user.planType,
      },
      { ...JOB_OPTIONS.upgradeSend, jobId },
    );

    enqueued++;
    logger.info(`${label} Enqueued ${jobId}`);
  }

  logger.info(`${label} Done — ${enqueued} job(s) enqueued`);
};

export const upgradeSendWorker = async (job) => {
  const {
    userId,
    email,
    username,
    mobile,
    mobileCountryCode,
    isMobileVerified,
    isVerified,
    planType,
  } = job.data;
  const label = `[worker:${JOB.UPGRADE_SEND}] job=${job.id} user=${userId}`;

  logger.info(`${label} Starting`);

  const user = await User.findById(userId).select(
    "planType isVerified isMobileVerified lastUpgradeEmailSent",
  );

  if (!user) {
    logger.warn(`${label} User not found, skipping`);
    return;
  }
  if (!["FREE", "TRY"].includes(user.planType)) {
    logger.info(`${label} User already on plan ${user.planType}, skipping`);
    return;
  }
  if (user.lastUpgradeEmailSent) {
    logger.info(
      `${label} Already sent on ${user.lastUpgradeEmailSent}, skipping`,
    );
    return;
  }

  if (!user.isVerified && !user.isMobileVerified) {
    logger.info(`${label} No verified channel remaining, skipping`);
    return;
  }

  const upgradePayload = {
    userName: username,
    currentPlan: planType ?? "FREE",
    newPlan: planType === "FREE" ? "TRY OR PRO" : "PRO",
    benefits: [
      "Unlimited practice exams",
      "Advanced analytics and performance tracking",
      "Priority customer support",
      "Ad-free experience",
      "Downloadable study materials",
    ],
    upgradeUrl: `${config.frontendBaseUrl}/upgrade`,
  };

  if (email && user.isVerified) {
    await sendUpgradeEmail({ userEmail: email, ...upgradePayload });
    logger.info(`${label} Email → ${email}`);
  }

  if (mobile && mobileCountryCode && user.isMobileVerified) {
    const phone = `${mobileCountryCode}${mobile}`;
    await whatsappService.sendWhatsAppUpgradeReminder({
      phone,
      ...upgradePayload,
    });
    logger.info(`${label} WhatsApp → ${phone}`);
  }

  await User.updateOne(
    { _id: userId, lastUpgradeEmailSent: { $exists: false } },
    { $set: { lastUpgradeEmailSent: new Date() } },
  );

  logger.info(`${label} Completed`);
};
