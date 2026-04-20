import paymentService from "../admin-services/payment.service.js";

const getAllPayments = async (req, res, next) => {
  try {
    const {
      page,
      limit,
      status,
      planType,
      startDate,
      endDate,
      paidAt,
      search,
      sortBy,
      sortOrder,
    } = req.query;

    const result = await paymentService.getAllPayments({
      page,
      limit,
      status,
      planType,
      startDate,
      endDate,
      paidAt,
      search,
      sortBy,
      sortOrder,
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getPaymentDetails = async (req, res, next) => {
  try {
    const { id } = req.params;

    const details = await paymentService.getPaymentDetails(id);

    res.status(200).json({
      success: true,
      data: details,
    });
  } catch (error) {
    next(error);
  }
};

const getUserPaymentHistory = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const history = await paymentService.getUserPaymentHistory(userId);

    res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    next(error);
  }
};

const exportPayments = async (req, res, next) => {
  try {
    const filters = req.body;

    const payments = await paymentService.exportPayments(filters);

    res.status(200).json({
      success: true,
      data: payments,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getAllPayments,
  getPaymentDetails,
  getUserPaymentHistory,
  exportPayments,
};
