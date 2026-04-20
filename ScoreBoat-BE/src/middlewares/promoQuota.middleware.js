import User from "../models/User.js";
import AppError from "../utils/AppError.js";

// Middleware to enforce promo exam quota. Assumes `req.user` is populated by auth middleware.
const requirePromoQuota = async (req, res, next) => {
  try {
    const user = req.user;
    if (!user) return next(new AppError("Authentication required", 401, "AUTH_REQUIRED"));

    if (!user.isPromotionalUser) return next();

    const now = new Date();

    const updated = await User.findOneAndUpdate(
      {
        _id: user._id,
        isPromotionalUser: true,
        promoExpiresAt: { $gt: now },
        $expr: { $lt: ["$promoExamUsed", "$promoExamQuota"] },
      },
      { $inc: { promoExamUsed: 1 } },
      { new: true },
    ).lean();

    if (!updated) {
      return next(new AppError("Promotional quota exhausted or expired", 403, "PROMO_QUOTA_EXHAUSTED"));
    }

    // attach updated promo counters to request
    req.user.promoExamUsed = updated.promoExamUsed;
    req.user.promoExamQuota = updated.promoExamQuota;

    return next();
  } catch (err) {
    return next(err);
  }
};

export default requirePromoQuota;
