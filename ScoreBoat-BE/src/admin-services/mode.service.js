import Mode from "../models/Mode.js";
import AppError from "../utils/AppError.js";

const getAllModes = async (filters = {}) => {
  const { search, isActive, page = 1, limit = 20 } = filters;

  const query = {};

  if (search) {
    query.$or = [
      { modeId: { $regex: search, $options: "i" } },
      { title: { $regex: search, $options: "i" } },
    ];
  }

  if (typeof isActive === "boolean") {
    query.isActive = isActive;
  }

  const skip = (page - 1) * limit;

  const [modes, total] = await Promise.all([
    Mode.find(query).sort({ createdAt: 1 }).skip(skip).limit(limit),

    Mode.countDocuments(query),
  ]);

  return {
    modes,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
};

const getModeById = async (id) => {
  const mode = await Mode.findById(id);
  if (!mode) {
    throw new AppError("Mode not found", 404, "MODE_NOT_FOUND");
  }
  return mode;
};

const createMode = async ({ modeId, title, description, isActive = true }) => {
  const existing = await Mode.findOne({ modeId });
  if (existing) {
    throw new AppError("Mode ID already exists", 400, "DUPLICATE_MODE_ID");
  }

  const result = await Mode.create({ modeId, title, description, isActive });
  return result;
};

const updateMode = async (id, data) => {
  const mode = await Mode.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
  if (!mode) {
    throw new AppError("Mode not found", 404, "MODE_NOT_FOUND");
  }
  return mode;
};

const deleteMode = async (id) => {
  const mode = await Mode.findByIdAndDelete(id);
  if (!mode) {
    throw new AppError("Mode not found", 404, "MODE_NOT_FOUND");
  }
};

export default {
  getAllModes,
  getModeById,
  createMode,
  updateMode,
  deleteMode,
};
