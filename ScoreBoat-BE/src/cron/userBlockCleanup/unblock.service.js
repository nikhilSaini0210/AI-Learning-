import User from "../../models/User.js";
import { sendTemporaryUnblockEmail } from "../../utils/email.js";
import { generateTemporaryPassword, hashPassword } from "../../utils/hash.js";
import logger from "../../utils/logger.js";

export const unblockUser = async (userId, sendEmail = true) => {
  const tempPassword = generateTemporaryPassword(12);
  const hashedTempPassword = await hashPassword(tempPassword);

  const result = await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        temporaryBlockedUntil: null,
        blockReason: null,
        passwordHash: hashedTempPassword,
        passwordChangedAt: new Date(),
        tempPasswordExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
        mustChangePassword: true,
      },
    },
    { new: true, select: "username email temporaryBlockedUntil" },
  );

  if (!result) {
    logger.warn(`User ${userId} not found when processing unblock job`);
    return null;
  }

  if (result.temporaryBlockedUntil === null && sendEmail) {
    try {
      await sendTemporaryUnblockEmail({
        username: result.username,
        email: result.email,
        tempPassword: tempPassword,
      });
      logger.info(
        `Successfully unblocked user and sent email: ${userId} (${result.email})`,
      );
    } catch (emailError) {
      logger.error(
        `Failed to send unblock email to ${result.email}:`,
        emailError,
      );
    }
  }

  return result;
};
