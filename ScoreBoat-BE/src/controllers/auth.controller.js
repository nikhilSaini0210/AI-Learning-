import config from "../config/index.js";
import User from "../models/User.js";
import authService from "../services/auth.service.js";
import googleService from "../services/google.service.js";
import otpService from "../services/otp.service.js";
import promoService from "../services/promo.service.js";
import { verifyAccessToken } from "../services/token.service.js";
import {
  signAccessToken,
  generateRefreshToken,
  refreshTokenExpiryDate,
} from "../services/token.service.js";
import Session from "../models/Session.js";
import AppError from "../utils/AppError.js";
import { ERRORS } from "../utils/errorUtils.js";
import { hashToken } from "../utils/hash.js";
import CampaignLoginToken from "../models/CampaignLoginToken.js";

const COOKIE_NAME = config.cookies?.name || "refreshToken";
const COOKIE_PATH = config.cookies?.path || "/";

const setRefreshTokenCookie = (res, refreshToken, sessionId) => {
  if (!refreshToken) return;
  const secureFlag = !!(config.cookies.secure || config.env === "production");

  const refreshCookieOptions = {
    httpOnly: true,
    secure: secureFlag,
    sameSite: config.cookies.sameSite || "Lax",
    path: config.cookies.path,
    maxAge: (config.refresh.expiryDays ?? 7) * 24 * 60 * 60 * 1000,
  };

  // Add domain if configured (for cross-subdomain cookies)
  if (config.cookies.domain) {
    refreshCookieOptions.domain = config.cookies.domain;
  }

  const sessionCookieOptions = {
    httpOnly: false,
    secure: secureFlag,
    sameSite: refreshCookieOptions.sameSite,
    path: "/",
  };

  if (config.cookies.domain) {
    sessionCookieOptions.domain = config.cookies.domain;
  }

  res.cookie(COOKIE_NAME, refreshToken, refreshCookieOptions);
  res.cookie("sessionId", sessionId, sessionCookieOptions);
};

const clearRefreshTokenCookie = (res) => {
  res.clearCookie(COOKIE_NAME, { path: COOKIE_PATH });
  res.clearCookie("sessionId", { path: "/" });
};

const register = async (req, res, next) => {
  try {
    const { email, password, username, isAcceptPrivacy } = req.body;
    const deviceInfo =
      req.get("User-Agent") || req.body.deviceInfo || "Unknown device";
    const ip = req.ip;

    const result = await authService.register({
      email,
      password,
      username,
      isAcceptPrivacy,
      deviceInfo,
      ip,
    });

    setRefreshTokenCookie(res, result.refreshToken, result.sessionId);

    res.status(201).json({
      message:
        "User registered successfully. A verification email has been sent to your email address. Please verify your email to continue.",
      success: true,
      data: {
        refreshToken: result.refreshToken,
        accessToken: result.accessToken,
        expiresIn: result.expiresIn,
        sessionId: result.sessionId,
      },
    });
  } catch (error) {
    next(error);
  }
};

const googleLoginOrSignup = async (req, res, next) => {
  try {
    const { code, source = "web" } = req.body;
    const deviceInfo =
      req.get("User-Agent") || req.body.deviceInfo || "Unknown device";
    const ip = req.ip;

    if (!code) {
      throw new AppError(
        ERRORS.GOOGLE_AUTH_CODE_MISSING.message,
        ERRORS.GOOGLE_AUTH_CODE_MISSING.status,
        ERRORS.GOOGLE_AUTH_CODE_MISSING.code,
      );
    }

    const result = await googleService.googleLoginOrSignup({
      code,
      ip,
      deviceInfo,
      source,
    });

    setRefreshTokenCookie(res, result.refreshToken, result.sessionId);

    res.status(201).json({
      success: true,
      data: {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        expiresIn: result.expiresIn,
        sessionId: result.sessionId,
      },
      message: "Successfully authenticated with Google",
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const deviceInfo =
      req.get("User-Agent") || req.body.deviceInfo || "Unknown device";
    const ip = req.ip;

    const result = await authService.login({
      email,
      password,
      deviceInfo,
      ip,
    });

    setRefreshTokenCookie(res, result.refreshToken, result.sessionId);

    res.status(200).json({
      message: result.message || "User logged in successfully.",
      success: true,
      data: {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        expiresIn: result.expiresIn,
        sessionId: result.sessionId,
      },
    });
  } catch (error) {
    next(error);
  }
};

const loginWithOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      throw new AppError(
        ERRORS.EMAIL_REQUIRED.message,
        ERRORS.EMAIL_REQUIRED.status,
        ERRORS.EMAIL_REQUIRED.code,
      );
    }

    const normalizedEmail = (email || "").toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail }).lean();
    if (!user) {
      throw new AppError(
        ERRORS.USER_NOT_FOUND.message,
        ERRORS.USER_NOT_FOUND.status,
        ERRORS.USER_NOT_FOUND.code,
      );
    }

    const result = await otpService.loginWithOtp({
      userId: user._id.toString(),
      userEmail: user.email,
    });

    return res.status(200).json({
      success: true,
      message: "If an account exists, an OTP has been sent.",
      data: { ttlSeconds: result.ttlSeconds },
    });
  } catch (error) {
    next(error);
  }
};

const loginVerifyOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    const deviceInfo =
      req.get("User-Agent") || req.body.deviceInfo || "Unknown device";
    const ip = req.ip;

    if (!email || !otp) {
      throw new AppError(
        ERRORS.EMAIL_AND_OTP_REQUIRED.message,
        ERRORS.EMAIL_AND_OTP_REQUIRED.status,
        ERRORS.EMAIL_AND_OTP_REQUIRED.code,
      );
    }

    const result = await authService.loginWithOtpVerify({
      email,
      otp,
      deviceInfo,
      ip,
    });

    setRefreshTokenCookie(res, result.refreshToken, result.sessionId);

    return res.status(200).json({
      success: true,
      message: "OTP verify successfully.",
      data: {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        expiresIn: result.expiresIn,
        sessionId: result.sessionId,
      },
    });
  } catch (error) {
    next(error);
  }
};

const loginResendOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      throw new AppError(
        ERRORS.EMAIL_REQUIRED.message,
        ERRORS.EMAIL_REQUIRED.status,
        ERRORS.EMAIL_REQUIRED.code,
      );
    }

    const normalizedEmail = (email || "").toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail }).lean();
    if (!user) {
      return res.status(200).json({
        success: true,
        message: "If an account exists, an OTP has been sent.",
      });
    }

    const result = await otpService.resendOtp({
      userId: user._id.toString(),
      userEmail: user.email,
      type: "login",
    });

    return res.status(200).json({
      success: true,
      message: "OTP resent (if allowed).",
      data: { ttlSeconds: result.ttlSeconds },
    });
  } catch (error) {
    next(error);
  }
};

const refresh = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.[COOKIE_NAME] || req.body?.refreshToken;
    const sessionId =
      req.cookies?.sessionId || req.body?.sessionId || req.query.sessionId;

    if (!refreshToken || !sessionId) {
      throw new AppError(
        ERRORS.REFRESH_TOKEN_OR_SESSION_ID_REQUIRED.message,
        ERRORS.REFRESH_TOKEN_OR_SESSION_ID_REQUIRED.status,
        ERRORS.REFRESH_TOKEN_OR_SESSION_ID_REQUIRED.code,
      );
    }

    const deviceInfo =
      req.get("User-Agent") || req.body.deviceInfo || "Unknown device";
    const ip = req.ip;

    const result = await authService.refresh({
      refreshTokenRaw: refreshToken,
      sessionId,
      ip,
      deviceInfo,
    });

    setRefreshTokenCookie(res, result.refreshToken, result.sessionId);

    res.status(200).json({
      message: "Token refreshed successfully.",
      success: true,
      data: {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        expiresIn: result.expiresIn,
        sessionId: result.sessionId,
      },
    });
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    const sessionId = req.cookies?.sessionId || req.body?.sessionId;
    let accessJti = null;
    let accessToken = null;

    const authHeader = req.get("Authorization") || "";

    if (authHeader.startsWith("Bearer ")) {
      accessToken = authHeader.slice(7).trim();
      try {
        const payload = verifyAccessToken(accessToken);
        accessJti = payload.jti;
      } catch (error) {
        // Ignore errors - token may be invalid or expired
      }
    }

    await authService.logout({ sessionId, accessJti, accessToken });

    clearRefreshTokenCookie(res);

    res.status(200).json({
      message: "User logged out successfully.",
      success: true,
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.body;
    const deviceInfo =
      req.get("User-Agent") || req.body.deviceInfo || "Unknown device";
    const ip = req.ip;

    if (!token) {
      throw new AppError(
        ERRORS.VERIFICATION_TOKEN_REQUIRED.message,
        ERRORS.VERIFICATION_TOKEN_REQUIRED.status,
        ERRORS.VERIFICATION_TOKEN_REQUIRED.code,
      );
    }

    const result = await authService.verifyEmail({ token, deviceInfo, ip });

    setRefreshTokenCookie(res, result.refreshToken, result.sessionId);

    return res.status(200).json({
      success: true,
      message: "Your email has been verified successfully.",
      data: {
        user: result.user,
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        expiresIn: result.expiresIn,
        sessionId: result.sessionId,
      },
    });
  } catch (err) {
    next(err);
  }
};

const resendVerificationEmail = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      throw new AppError(
        ERRORS.EMAIL_REQUIRED.message,
        ERRORS.EMAIL_REQUIRED.status,
        ERRORS.EMAIL_REQUIRED.code,
      );
    }

    const result = await authService.resendVerificationEmail({ email });

    return res.status(200).json({
      success: true,
      data: {
        message: result.message,
      },
    });
  } catch (error) {
    next(error);
  }
};

const forgotPasswordOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      throw new AppError(
        ERRORS.EMAIL_REQUIRED.message,
        ERRORS.EMAIL_REQUIRED.status,
        ERRORS.EMAIL_REQUIRED.code,
      );
    }

    const normalizedEmail = (email || "").toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail }).lean();
    if (!user) {
      throw new AppError(
        ERRORS.USER_NOT_FOUND.message,
        ERRORS.USER_NOT_FOUND.status,
        ERRORS.USER_NOT_FOUND.code,
      );
    }

    if (!user.isVerified) {
      throw new AppError(
        ERRORS.EMAIL_VERIFICATION_REQUIRED.message,
        ERRORS.EMAIL_VERIFICATION_REQUIRED.status,
        ERRORS.EMAIL_VERIFICATION_REQUIRED.code,
      );
    }

    const result = await otpService.createAndSendOtp({
      userId: user._id.toString(),
      userEmail: user.email,
    });

    return res.status(200).json({
      success: true,
      message: "If an account exists, an OTP has been sent.",
      data: { ttlSeconds: result.ttlSeconds },
    });
  } catch (error) {
    next(error);
  }
};

const verifyOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      throw new AppError(
        ERRORS.EMAIL_AND_OTP_REQUIRED.message,
        ERRORS.EMAIL_AND_OTP_REQUIRED.status,
        ERRORS.EMAIL_AND_OTP_REQUIRED.code,
      );
    }

    const normalizedEmail = (email || "").toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail }).lean();

    if (!user) {
      throw new AppError(
        ERRORS.OTP_REQUIRED.message,
        ERRORS.OTP_REQUIRED.status,
        ERRORS.OTP_REQUIRED.code,
      );
    }

    const result = await otpService.verifyOtp({
      userId: user._id.toString(),
      userEmail: user.email,
      otp,
      type: "resetpass",
    });

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

const resendOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      throw new AppError(
        ERRORS.EMAIL_REQUIRED.message,
        ERRORS.EMAIL_REQUIRED.status,
        ERRORS.EMAIL_REQUIRED.code,
      );
    }

    const normalizedEmail = (email || "").toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail }).lean();
    if (!user) {
      return res.status(200).json({
        success: true,
        message: "If an account exists, an OTP has been sent.",
      });
    }

    const result = await otpService.resendOtp({
      userId: user._id.toString(),
      userEmail: user.email,
      type: "resetpass",
    });

    return res.status(200).json({
      success: true,
      message: "OTP resent (if allowed).",
      data: { ttlSeconds: result.ttlSeconds },
    });
  } catch (error) {
    next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { email, newPassword } = req.body;
    if (!email || !newPassword) {
      throw new AppError(
        ERRORS.EMAIL_AND_NEW_PASSWORD_REQUIRED.message,
        ERRORS.EMAIL_AND_NEW_PASSWORD_REQUIRED.status,
        ERRORS.EMAIL_AND_NEW_PASSWORD_REQUIRED.code,
      );
    }

    const normalizedEmail = (email || "").toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail }).lean();

    if (!user) {
      throw new AppError(
        ERRORS.USER_NOT_FOUND.message,
        ERRORS.USER_NOT_FOUND.status,
        ERRORS.USER_NOT_FOUND.code,
      );
    }

    const result = await otpService.resetPassword({
      userId: user._id.toString(),
      newPassword,
    });

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

const registerWithMobile = async (req, res, next) => {
  try {
    const { mobile, mobileCountryCode, username, isAcceptPrivacy } = req.body;

    const result = await authService.registerWithMobile({
      mobile,
      mobileCountryCode,
      isAcceptPrivacy,
      username,
    });

    res.status(201).json({
      success: true,
      data: {
        user: result.user,
      },
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

const requestMobileLoginOtp = async (req, res, next) => {
  try {
    const { mobile, mobileCountryCode } = req.body;

    const result = await authService.requestMobileLoginOtp({
      mobile,
      mobileCountryCode,
    });

    res.status(200).json({
      success: true,
      data: {
        expirySeconds: result.expirySeconds,
      },
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

const verifyMobileLoginOtp = async (req, res, next) => {
  try {
    const { mobile, mobileCountryCode, otp } = req.body;
    const deviceInfo =
      req.get("User-Agent") || req.body.deviceInfo || "Unknown device";
    const ip = req.ip || req.connection.remoteAddress;

    if (!mobile?.trim() || !otp?.trim() || !mobileCountryCode?.trim()) {
      throw new AppError(
        ERRORS.MOBILE_COUNTRY_CODE_AND_OTP_REQUIRED.message,
        ERRORS.MOBILE_COUNTRY_CODE_AND_OTP_REQUIRED.status,
        ERRORS.MOBILE_COUNTRY_CODE_AND_OTP_REQUIRED.code,
      );
    }

    const result = await authService.verifyMobileLoginOtp({
      mobile,
      mobileCountryCode,
      otp,
      deviceInfo,
      ip,
    });

    setRefreshTokenCookie(res, result.refreshToken, result.sessionId);

    res.status(200).json({
      message: result.message || "User logged in successfully.",
      success: true,
      data: {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        expiresIn: result.expiresIn,
        sessionId: result.sessionId,
      },
    });
  } catch (error) {
    next(error);
  }
};

const resendMobileLoginOtp = async (req, res) => {
  const { mobile, mobileCountryCode } = req.body;

  const result = await authService.requestMobileLoginOtp({
    mobile,
    mobileCountryCode,
  });

  res.status(200).json({
    success: true,
    data: {
      expirySeconds: result.expirySeconds,
    },
    message: "OTP resent successfully",
  });
};

export default {
  register,
  login,
  logout,
  refresh,
  verifyEmail,
  resendVerificationEmail,
  forgotPasswordOtp,
  verifyOtp,
  resendOtp,
  resetPassword,
  loginWithOtp,
  loginVerifyOtp,
  loginResendOtp,
  googleLoginOrSignup,
  registerWithMobile,
  requestMobileLoginOtp,
  verifyMobileLoginOtp,
  resendMobileLoginOtp,
  requestPromoMagicLink: async (req, res, next) => {
    try {
      const { email, campaign } = req.body;
      if (!email) {
        return res
          .status(400)
          .json({ success: false, message: "Email required" });
      }

      const normalizedEmail = (email || "").toLowerCase().trim();
      const user = await User.findOne({ email: normalizedEmail });

      if (!user || !user.isPromotionalUser) {
        // Don't reveal existence
        return res.status(200).json({
          success: true,
          message: "If an account exists, a magic link has been sent.",
        });
      }

      const result = await promoService.sendMagicLinkForUser({
        userId: user._id,
        campaign,
      });

      return res.status(200).json({
        success: true,
        message: "Magic link sent (if allowed).",
        data: result,
      });
    } catch (err) {
      next(err);
    }
  },
  promoMagicLogin: async (req, res, next) => {
    try {
      const { token } = req.body;
      if (!token) {
        return res
          .status(400)
          .json({ success: false, message: "Token required" });
      }

      const { user } = await promoService.verifyPromoToken({ token });

      // create session + tokens similar to other flows
      const { token: accessToken, jti } = signAccessToken({
        sub: user._id.toString(),
        roles: user.roles,
      });

      const { token: refreshTokenRaw, tokenHash } =
        await generateRefreshToken();

      const session = await Session.create({
        user: user._id,
        refreshTokenHash: tokenHash,
        deviceInfo: req.get("User-Agent") || "promo",
        jti,
        ip: req.ip,
        expiresAt: refreshTokenExpiryDate(),
      });

      await authService.addLastLogin(user._id);

      setRefreshTokenCookie(res, refreshTokenRaw, session._id.toString());

      return res.status(200).json({
        success: true,
        message: "Logged in.",
        data: {
          accessToken,
          refreshToken: refreshTokenRaw,
          expiresIn: config.jwt.expiry,
          sessionId: session._id.toString(),
        },
      });
    } catch (err) {
      next(err);
    }
  },

  campaignMagicLogin: async (req, res, next) => {
    try {
      const { token } = req.body;
      if (!token) {
        return res
          .status(400)
          .json({ success: false, message: "Token required" });
      }

      const tokenHash = hashToken(token);

      // Atomically claim token — returns PRE-UPDATE doc so we can check expiry
      const tokenDoc = await CampaignLoginToken.findOneAndUpdate(
        { tokenHash, usedAt: null },
        { $set: { usedAt: new Date() } },
        { new: false },
      );

      if (!tokenDoc) {
        return res.status(400).json({
          success: false,
          error: {
            message:
              "This login link is invalid or has already been used. Please log in with your email and password.",
            code: "INVALID_TOKEN",
          },
        });
      }

      if (tokenDoc.expiresAt < new Date()) {
        return res.status(400).json({
          success: false,
          error: {
            message: "This login link has expired. Please contact support.",
            code: "TOKEN_EXPIRED",
          },
        });
      }

      const user = await User.findById(tokenDoc.userId).select(
        "roles isVerified isMobileVerified planType permanentBlockedAt temporaryBlockedUntil mustChangePassword email username",
      );

      if (!user) {
        return res
          .status(404)
          .json({ success: false, message: "User not found" });
      }

      if (user.permanentBlockedAt) {
        return res.status(403).json({
          success: false,
          error: {
            message: "Your account has been suspended. Please contact support.",
            code: "ACCOUNT_SUSPENDED",
          },
        });
      }

      if (
        user.temporaryBlockedUntil &&
        user.temporaryBlockedUntil > new Date()
      ) {
        return res.status(403).json({
          success: false,
          error: {
            message:
              "Your account is temporarily suspended. Please contact support.",
            code: "ACCOUNT_TEMPORARILY_SUSPENDED",
          },
        });
      }

      const { token: accessToken, jti } = signAccessToken({
        sub: user._id.toString(),
        roles: user.roles,
      });

      const { token: refreshTokenRaw, tokenHash: refreshHash } =
        await generateRefreshToken();

      const session = await Session.create({
        user: user._id,
        refreshTokenHash: refreshHash,
        deviceInfo: req.get("User-Agent") || "campaign",
        jti,
        ip: req.ip,
        expiresAt: refreshTokenExpiryDate(),
      });

      await authService.addLastLogin(user._id);

      setRefreshTokenCookie(res, refreshTokenRaw, session._id.toString());

      return res.status(200).json({
        success: true,
        message: "Logged in.",
        data: {
          accessToken,
          refreshToken: refreshTokenRaw,
          expiresIn: config.jwt.expiry,
          sessionId: session._id.toString(),
          mustChangePassword: user.mustChangePassword ?? false,
        },
      });
    } catch (err) {
      next(err);
    }
  },
};
