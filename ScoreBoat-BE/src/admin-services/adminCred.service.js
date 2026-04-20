import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import { hashPassword } from "../utils/hash.js";

const updateAdminProfile = async ({ adminId, username, password }) => {
  const admin = await User.findById(adminId);

  if (!admin) {
    throw new AppError("Admin not found", 404, "ADMIN_NOT_FOUND");
  }

  if (!admin.roles.includes("admin")) {
    throw new AppError("Access denied. Admin only.", 403, "FORBIDDEN");
  }

  if (username && username.trim() !== "") {
    const existing = await User.findOne({
      username,
      _id: { $ne: adminId },
    });

    if (existing) {
      throw new AppError("Username already taken", 400, "USERNAME_EXISTS");
    }

    admin.username = username;
  }

  if (password) {
    if (password.length < 8) {
      throw new AppError(
        "Password must be at least 8 characters",
        400,
        "WEAK_PASSWORD",
      );
    }

    const hashPass = await hashPassword(password);
    admin.passwordHash = hashPass;
    admin.passwordChangedAt = new Date();
  }

  await admin.save();

  return admin;
};

export default {
  updateAdminProfile,
};
