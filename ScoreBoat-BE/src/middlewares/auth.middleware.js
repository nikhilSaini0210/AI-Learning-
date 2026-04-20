import User from "../models/User.js";
import {
  isAccessTokenBlocked,
  verifyAccessToken,
} from "../services/token.service.js";
import AppError from "../utils/AppError.js";
import { ERRORS } from "../utils/errorUtils.js";
import { formatDateUTC } from "../utils/time.js";
import cache, { CACHE_KEYS, CACHE_TTL } from "../utils/cacheService.js";

const AUTH_SELECT =
  "roles isVerified isMobileVerified planType permanentBlockedAt temporaryBlockedUntil email mobile";

const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.get("Authorization") || "";
    if (!authHeader.startsWith("Bearer ")) {
      throw new AppError(
        ERRORS.UNAUTHORIZED.message,
        ERRORS.UNAUTHORIZED.status,
        ERRORS.UNAUTHORIZED.code,
      );
    }
    const token = authHeader.slice(7).trim();
    const payload = verifyAccessToken(token);

    if (!payload) {
      throw new AppError(
        ERRORS.INVALID_TOKEN.message,
        ERRORS.INVALID_TOKEN.status,
        ERRORS.INVALID_TOKEN.code,
      );
    }

    const isRevoked = await isAccessTokenBlocked(payload.jti);

    if (isRevoked) {
      throw new AppError(
        ERRORS.TOKEN_REVOKED.message,
        ERRORS.TOKEN_REVOKED.status,
        ERRORS.TOKEN_REVOKED.code,
      );
    }

    const userId = payload.sub;
    let userData = await cache.get(CACHE_KEYS.user(userId));

    if (!userData) {
      const user = await User.findById(userId).select(AUTH_SELECT).lean();

      if (!user) {
        throw new AppError(
          ERRORS.USER_NOT_FOUND.message,
          ERRORS.USER_NOT_FOUND.status,
          ERRORS.USER_NOT_FOUND.code,
        );
      }

      userData = {
        roles: user.roles,
        isVerified: user.isVerified,
        isMobileVerified: user.isMobileVerified,
        planType: user.planType,
        permanentBlockedAt: user.permanentBlockedAt,
        temporaryBlockedUntil: user.temporaryBlockedUntil,
        email: user.email || null,
        mobile: user.mobile || null,
      };

      await cache.set(CACHE_KEYS.user(userId), userData, CACHE_TTL.USER);
    }

    // Check block status
    if (userData.permanentBlockedAt) {
      throw new AppError(
        ERRORS.USER_NOT_FOUND.message,
        ERRORS.USER_NOT_FOUND.status,
        ERRORS.USER_NOT_FOUND.code,
      );
    }

    if (userData.temporaryBlockedUntil) {
      const blockedUntil = new Date(userData.temporaryBlockedUntil);
      if (new Date() < blockedUntil) {
        throw new AppError(
          `${ERRORS.ACCOUNT_TEMPORARILY_BLOCKED.message} ${formatDateUTC(blockedUntil)}`,
          ERRORS.ACCOUNT_TEMPORARILY_BLOCKED.status,
          ERRORS.ACCOUNT_TEMPORARILY_BLOCKED.code,
          { blockedUntil: formatDateUTC(blockedUntil) },
        );
      }
      // Block expired — clear it in DB and cache asynchronously
      User.updateOne(
        { _id: userId, temporaryBlockedUntil: { $lte: new Date() } },
        { $set: { temporaryBlockedUntil: null } },
      ).exec();
      cache.del(CACHE_KEYS.user(userId));
    }

    req.user = {
      id: userId,
      roles: userData.roles || [],
      isVerified: userData.isVerified,
      isMobileVerified: userData.isMobileVerified,
      planType: userData.planType,
      email: userData.email || null,
      mobile: userData.mobile || null,
    };
    next();
  } catch (err) {
    if (!err.status)
      err = new AppError(
        err.message || ERRORS.UNAUTHORIZED.message,
        ERRORS.UNAUTHORIZED.status,
        ERRORS.UNAUTHORIZED.code,
      );
    next(err);
  }
};

export const requireVerifiedUser = (req, res, next) => {
  if (!req.user.isVerified && !req.user.isMobileVerified) {
    return next(
      new AppError(
        ERRORS.ACCOUNT_NOT_VERIFIED.message,
        ERRORS.ACCOUNT_NOT_VERIFIED.status,
        ERRORS.ACCOUNT_NOT_VERIFIED.code,
      ),
    );
  }
  next();
};

export { requireAuth };
