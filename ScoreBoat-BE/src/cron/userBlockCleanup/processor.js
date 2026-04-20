import logger from "../../utils/logger.js";
import { unblockUser } from "./unblock.service.js";

const processBlockedUsers = async (job) => {
  const { userId } = job.data;

  try {
    logger.info(`Processing unblock job for ${userId}`);
    const user = await unblockUser(userId);

    if (!user) {
      logger.warn(
        `User ${userId} still has temporaryBlockedUntil set after update attempt`,
      );
      return { success: false, reason: "User was re-blocked" };
    }

    logger.info(`Successfully processed unblock job for ${userId}`);
    return {
      success: true,
      userId,
      email: user.email,
      emailSent: true,
      unblockedAt: new Date().toISOString(),
    };
  } catch (error) {
    logger.error(`Error processing unblock job for user ${userId}:`, error);
    throw error;
  }
};

export default processBlockedUsers;
