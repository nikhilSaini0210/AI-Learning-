import User from "../models/User.js";
import AppError from "../utils/AppError.js";

const requireAdmin = (req, res, next) => {
  if (!req.user?.roles?.includes("admin")) {
    throw new AppError("Admin access required", 403, "FORBIDDEN");
  }
  next();
};

const checkVerifiedUser = async (req, res, next) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return next(new AppError("User ID is required", 400, "NOT_FOUND"));
    }

    const user = await User.findById(userId).select("isVerified");

    if (!user) {
      return next(new AppError("User not found", 404, "NOT_FOUND"));
    }

    if (!user.isVerified) {
      return next(
        new AppError("User email is not verified", 403, "EMAIL_NOT_VERIFIED"),
      );
    }

    next();
  } catch (error) {
    next(error);
  }
};

export { requireAdmin, checkVerifiedUser };
