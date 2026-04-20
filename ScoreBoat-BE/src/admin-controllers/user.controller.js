import usersService from "../admin-services/users.service.js";
import AppError from "../utils/AppError.js";

const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search, exam, course, verified, promotional, campaignId } = req.query;
    const result = await usersService.getAllUsers({
      page: parseInt(page),
      limit: parseInt(limit),
      search,
      exam,
      course,
      verified,
      promotional,
      campaignId,
    });
    res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const createUser = async (req, res, next) => {
  try {
    const { email, username } = req.body;

    if (!email || !username) {
      throw new AppError(
        "Email and Username are required",
        400,
        "VALIDATION_ERROR",
      );
    }

    const result = await usersService.createUser({
      email,
      username,
    });

    res.status(201).json({
      message: "User created successfully.",
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await usersService.getUserById(id);
    res.status(200).json({
      success: true,
      message: "User fetched successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await usersService.updateUser(id, req.body);
    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    await usersService.deleteUser(id);
    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

const blockUserTemporarily = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { days, reason } = req.body;
    const adminId = req.user.id || req.user._id;

    const result = await usersService.blockUserTemporarily({
      userId,
      adminId,
      days,
      reason,
    });

    res.status(200).json({
      success: true,
      message: `User temporarily blocked for ${days} days successfully`,
      data: {
        userId: result._id,
        username: result.username,
        email: result.email,
        temporaryBlockedUntil: result.temporaryBlockedUntil,
        blockedBy: adminId,
      },
    });
  } catch (error) {
    next(error);
  }
};

const unblockUserTemporarily = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const result = await usersService.unblockUserTemporarily(userId);

    res.status(200).json({
      success: true,
      message: "User unblocked successfully",
      data: {
        userId: result._id,
        username: result.username,
        email: result.email,
      },
    });
  } catch (error) {
    next(error);
  }
};

const blockUserPermanently = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const adminId = req.user.id || req.user._id;
    const { reason } = req.body;

    const result = await usersService.blockUserPermanently({
      userId,
      adminId,
      reason,
    });
    res.status(200).json({
      success: true,
      message: "User permanently blocked successfully",
      data: {
        userId: result._id,
        username: result.username,
        email: result.email,
        permanentBlockedAt: result.permanentBlockedAt,
        blockedBy: adminId,
      },
    });
  } catch (error) {
    next(error);
  }
};

const unblockUserPermanently = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const result = await usersService.unblockUserPermanently(userId);

    res.status(200).json({
      success: true,
      message: "User unblocked successfully",
      data: {
        userId: result._id,
        username: result.username,
        email: result.email,
      },
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getAllUsers,
  createUser,
  getUserById,
  updateUser,
  deleteUser,
  blockUserTemporarily,
  unblockUserTemporarily,
  blockUserPermanently,
  unblockUserPermanently,
};
