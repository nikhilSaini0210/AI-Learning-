import modeService from "../admin-services/mode.service.js";

const getAllModes = async (req, res, next) => {
  try {
    const { search, isActive, page = 1, limit = 20 } = req.query;
    const modes = await modeService.getAllModes({
      search,
      page: Number(page),
      limit: Number(limit),
      isActive:
        isActive === "true" ? true : isActive === "false" ? false : undefined,
    });
    res.status(200).json({
      success: true,
      message: "Modes fetched successfully",
      data: modes,
    });
  } catch (error) {
    next(error);
  }
};

const getModeById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const mode = await modeService.getModeById(id);
    res.status(200).json({
      success: true,
      message: "Mode fetched successfully",
      data: mode,
    });
  } catch (error) {
    next(error);
  }
};

const createMode = async (req, res, next) => {
  try {
    const { modeId, title, description, isActive } = req.body;
    const mode = await modeService.createMode({
      modeId,
      title,
      description,
      isActive,
    });
    res.status(201).json({
      success: true,
      message: "Mode created successfully",
      data: mode,
    });
  } catch (error) {
    next(error);
  }
};

const updateMode = async (req, res, next) => {
  try {
    const { id } = req.params;
    const mode = await modeService.updateMode(id, req.body);
    res.status(200).json({
      success: true,
      message: "Mode updated successfully",
      data: mode,
    });
  } catch (error) {
    next(error);
  }
};

const deleteMode = async (req, res, next) => {
  try {
    const { id } = req.params;
    await modeService.deleteMode(id);
    res.status(200).json({
      success: true,
      message: "Mode deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getAllModes,
  getModeById,
  createMode,
  updateMode,
  deleteMode,
};
