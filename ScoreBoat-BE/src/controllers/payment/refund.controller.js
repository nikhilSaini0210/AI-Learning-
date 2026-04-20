import refundService from "../../services/Payment/refund.service.js";

const initiateFullRefund = async (req, res, next) => {
  try {
    const { paymentId, reason } = req.body;
    const adminId = req.user?.id || req.user._id;

    const result = await refundService.initiateFullRefund({
      paymentId,
      reason,
      adminId,
    });

    return res.status(200).json({
      success: true,
      message: "Refund initiated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const initiatePartialRefund = async (req, res, next) => {
  try {
    const { paymentId, amount, reason } = req.body;
    const adminId = req.user?.id || req.user._id;

    const result = await refundService.initiatePartialRefund({
      paymentId,
      amount,
      reason,
      adminId,
    });

    return res.status(200).json({
      success: true,
      message: "Partial refund initiated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getRefundStatus = async (req, res, next) => {
  try {
    const { paymentId } = req.params;

    const refund = await refundService.getRefundStatus(paymentId);

    return res.status(200).json({
      success: true,
      data: refund,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  initiateFullRefund,
  initiatePartialRefund,
  getRefundStatus,
};
