import { OAuth2Client } from "google-auth-library";
import config from "../config/index.js";
import AppError from "../utils/AppError.js";
import User from "../models/User.js";
import {
  generateRefreshToken,
  refreshTokenExpiryDate,
  signAccessToken,
} from "./token.service.js";
import Session from "../models/Session.js";
import logger from "../utils/logger.js";
import authService from "./auth.service.js";
import { formatDateUTC } from "../utils/time.js";
import { ERRORS } from "../utils/errorUtils.js";

const googleClient = new OAuth2Client(
  config.googleCred.clientId,
  config.googleCred.clientSecret,
);

const assertUserNotBlocked = (user) => {
  if (!user.isBlocked) return;

  if (user.permanentBlockedAt) {
    throw new AppError(
      ERRORS.ACCOUNT_PERMANENTLY_BLOCKED.message,
      ERRORS.ACCOUNT_PERMANENTLY_BLOCKED.status,
      ERRORS.ACCOUNT_PERMANENTLY_BLOCKED.code,
    );
  }

  throw new AppError(
    `${ERRORS.ACCOUNT_TEMPORARILY_BLOCKED.message} ${formatDateUTC(
      user.temporaryBlockedUntil,
    )}`,
    ERRORS.ACCOUNT_TEMPORARILY_BLOCKED.status,
    ERRORS.ACCOUNT_TEMPORARILY_BLOCKED.code,
  );
};

const googleLoginOrSignup = async ({
  code,
  ip,
  deviceInfo,
  source,
}) => {
  const redirectUri = source === "mobile" ? "" : "postmessage";

  const { tokens } = await googleClient.getToken({
    code,
    redirect_uri: redirectUri,
  });

  if (!tokens.id_token) {
    throw new AppError(
      ERRORS.GOOGLE_ID_TOKEN_MISSING.message,
      ERRORS.GOOGLE_ID_TOKEN_MISSING.status,
      ERRORS.GOOGLE_ID_TOKEN_MISSING.code,
    );
  }

  const ticket = await googleClient.verifyIdToken({
    idToken: tokens.id_token,
    audience: config.googleCred.clientId,
  });

  const payload = ticket.getPayload();

  if (!payload || !payload.email) {
    throw new AppError(
      ERRORS.GOOGLE_INVALID_CREDENTIAL.message,
      ERRORS.GOOGLE_INVALID_CREDENTIAL.status,
      ERRORS.GOOGLE_INVALID_CREDENTIAL.code,
    );
  }

  if (!payload.email_verified) {
    throw new AppError(
      ERRORS.GOOGLE_EMAIL_NOT_VERIFIED.message,
      ERRORS.GOOGLE_EMAIL_NOT_VERIFIED.status,
      ERRORS.GOOGLE_EMAIL_NOT_VERIFIED.code,
    );
  }

  const { sub: googleId, email, name, given_name, family_name } = payload;

  const normalizedEmail = email.toLowerCase().trim();

  let user = await User.findOne({
    $or: [{ googleId }, { email: normalizedEmail }],
  });

  if (user) {
    assertUserNotBlocked(user);

    if (user.tempPasswordExpiresAt && user.tempPasswordExpiresAt < new Date()) {
      throw new AppError(
        ERRORS.TEMP_PASSWORD_EXPIRED.message,
        ERRORS.TEMP_PASSWORD_EXPIRED.status,
        ERRORS.TEMP_PASSWORD_EXPIRED.code,
      );
    }

    if (user.mustChangePassword) {
      throw new AppError(
        ERRORS.TEMP_PASSWORD_CHANGE_REQUIRED.message,
        ERRORS.TEMP_PASSWORD_CHANGE_REQUIRED.status,
        ERRORS.TEMP_PASSWORD_CHANGE_REQUIRED.code,
      );
    }

    if (!user.googleId) {
      user.googleId = googleId;
      user.provider = "google";
      user.isVerified = true;
      user.verifiedAt = new Date();
      user.isAcceptPrivacy = true;
      await user.save();
    }
  } else {
    user = await User.create({
      googleId,
      provider: "google",
      email: normalizedEmail,
      username: name || given_name || family_name || normalizedEmail,
      isVerified: true,
      verifiedAt: new Date(),
      isAcceptPrivacy: true,
    });
  }

  const { token: accessToken, jti } = signAccessToken({
    sub: user._id.toString(),
    roles: user.roles,
  });

  const { token: refreshTokenRaw, tokenHash } = await generateRefreshToken();

  const session = await Session.create({
    user: user._id,
    refreshTokenHash: tokenHash,
    deviceInfo,
    jti,
    ip,
    expiresAt: refreshTokenExpiryDate(),
  });

  logger.info(`User ${user._id} logged in, session ${session._id}`);

  await authService.addLastLogin(user._id);

  return {
    accessToken,
    refreshToken: refreshTokenRaw,
    expiresIn: config.jwt.expiry,
    sessionId: session._id.toString(),
  };
};

export default {
  googleLoginOrSignup,
};
