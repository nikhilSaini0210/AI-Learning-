import mongoose from "mongoose";
import logger from "../utils/logger.js";
import config from "../config/index.js";
import Payment from "../models/Payment.js";

const backFillRemindersSent = async () => {
  try {
    await mongoose.connect(config.mongoURI);
    logger.info("Connected to MongoDB successfully!");

    const result = await Payment.updateMany(
      { remindersSent: { $exists: false } },
      { $set: { remindersSent: 0 } },
    );

    console.log(
      `✅ Backfilled remindersSent=0 on ${result.modifiedCount} payment(s)`,
    );

    await mongoose.connection.close();
    logger.info("Database connection closed!!");
  } catch (error) {
    logger.error("Error backfilling reminders sent:", error);
    process.exit(1);
  }
};

backFillRemindersSent();
