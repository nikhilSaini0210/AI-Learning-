import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import config from "../config/index.js";
import logger from "../utils/logger.js";
import { hashToken, randomToken } from "../utils/hash.js";
import { redisClient } from "../utils/redisClient.js";

const signAccessToken = (payload = {}) => {
  const jti = uuidv4();
  const token = jwt.sign({ ...payload, jti }, config.jwt.secret, {
    expiresIn: config.jwt.expiry,
  });
  return { token, jti };
};

const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, config.jwt.secret);
  } catch (error) {
    logger.error("Access token verification failed: %o", error);
    return null;
  }
};

const getTokenReaminingTTLSecondsFromJwt = (token) => {
  try {
    const decoded = jwt.decode(token, { complete: true }) || {};
    const payload = decoded.payload || {};

    if (!payload.exp) {
      return null;
    }

    const now = Math.floor(Date.now() / 1000);
    const remaining = payload.exp - now;
    return remaining > 0 ? remaining : 0;
  } catch (error) {
    logger.error("Failed to decode JWT for TTL calculation: %o", error);
    return null;
  }
};

const blockAccessToken = async (jti, ttlSeconds) => {
  const key = `bl:jti:${jti}`;
  if (!ttlSeconds || ttlSeconds <= 0) {
    ttlSeconds = 60;
  }
  await redisClient.set(key, "revoked", "EX", ttlSeconds);
};

const isAccessTokenBlocked = async (jti) => {
  const key = `bl:jti:${jti}`;
  const exists = await redisClient.exists(key);
  return exists === 1;
};

const generateRefreshToken = async (sessionId = null) => {
  const token = randomToken();
  const tokenHash = hashToken(token);
  return { token, tokenHash, sessionId };
};

const refreshTokenExpiryDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + (config.refresh.expiryDays || 7));
  return d;
};

export {
  signAccessToken,
  verifyAccessToken,
  getTokenReaminingTTLSecondsFromJwt,
  blockAccessToken,
  isAccessTokenBlocked,
  generateRefreshToken,
  refreshTokenExpiryDate,
  redisClient,
};
