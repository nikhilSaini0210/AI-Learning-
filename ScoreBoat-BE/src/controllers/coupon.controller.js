import couponService from "../services/coupon.service.js";

const validateCoupon = async (req, res, next) => {
  try {
    const { code, planId } = req.body;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: "Coupon code is required",
      });
    }

    const result = await couponService.validateAndCalculateDiscount({
      code,
      userId: req.user.id ?? req.user._id,
      planId,
    });

    res.status(200).json({
      success: true,
      data: result,
      message: `Coupon applied! You save ₹${result.savings}.`,
    });
  } catch (error) {
    next(error);
  }
};

const getAvailableCoupons = async (req, res, next) => {
  try {
    const { planId } = req.query;

    const coupons = await couponService.getAvailableCouponsForUser(
      req.user.id,
      planId,
    );

    res.status(200).json({
      success: true,
      data: coupons,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  validateCoupon,
  getAvailableCoupons,
};
