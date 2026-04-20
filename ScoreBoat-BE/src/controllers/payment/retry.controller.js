import retryService from "../../services/Payment/retry.service.js";

const retryPayment = async (req, res, next) => {
  try {
    const { paymentId } = req.body;

    const result = await retryService.retryPayment({ paymentId });

    return res.status(200).json({
      success: true,
      message: "Retry order created",
      data: {
        orderId: result.order.id,
        amount: result.order.amount,
        currency: result.order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        paymentId: result.payment._id,
        retryAttempt: result.payment.attempts,
        planName: result.payment.planType,
        email: result.payment.email,
        contact: result.payment.mobile,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getRetryHistory = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user._id;

    const history = await retryService.getRetryHistory(userId);

    return res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  retryPayment,
  getRetryHistory,
};
