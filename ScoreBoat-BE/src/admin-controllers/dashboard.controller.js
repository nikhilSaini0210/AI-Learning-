import dashboardService from "../admin-services/dashboard.service.js";

const getAnalytics = async (req, res, next) => {
  try {
    // const { startDate, endDate } = req.query;
    const stats = await dashboardService.getAnalytics();
    res.status(200).json({
      success: true,
      message: "Stats fetched successfully",
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getAnalytics,
};
