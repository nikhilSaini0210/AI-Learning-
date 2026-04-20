import mongoose from "mongoose";
import Payment from "../models/Payment.js";
import AppError from "../utils/AppError.js";

const getAllPayments = async ({
  page = 1,
  limit = 20,
  status,
  planType,
  startDate,
  endDate,
  paidAt,
  search,
  sortBy = "createdAt",
  sortOrder = "desc",
}) => {
  const query = {};

  if (status) query.status = status;
  if (planType) query.planType = planType;

  if (startDate && endDate) {
    query.createdAt = {
      $gte: new Date(startDate),
      $lte: new Date(endDate),
    };
  }

  if (paidAt) {
    const start = new Date(`${paidAt}T00:00:00.000+05:30`);
    const end = new Date(`${paidAt}T23:59:59.999+05:30`);

    query.paidAt = {
      $gte: start,
      $lte: end,
    };
  }

  if (search) {
    query.$or = [
      { email: { $regex: search, $options: "i" } },
      { razorpayOrderId: { $regex: search, $options: "i" } },
      { razorpayPaymentId: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (page - 1) * limit;
  const sort = { [sortBy]: sortOrder === "desc" ? -1 : 1 };

  const [payments, total] = await Promise.all([
    Payment.find(query)
      .select("-webhookPayload -razorpaySignature -__v")
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .populate("userId", "username email")
      .lean(),
    Payment.countDocuments(query),
  ]);

  return {
    payments,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      pages: Math.ceil(total / limit),
    },
  };
};

const getPaymentDetails = async (paymentId) => {
  const payment = await Payment.findById(paymentId)
    .populate("userId", "username email")
    .lean();

  if (!payment) {
    throw new AppError("Payment not found", 404, "NOT_FOUND");
  }

  return {
    payment,
  };
};

const getUserPaymentHistory = async (userId) => {
  if (!userId) {
    throw new AppError("User not found", 404, "NOT_FOUND");
  }

  const payments = await Payment.find({ userId })
    .select("-webhookPayload -razorpaySignature -__v")
    .populate("userId", "username email")
    .sort({ createdAt: -1 })
    .lean();

  const stats = await Payment.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
        totalAmount: {
          $sum: { $toDouble: "$amount" },
        },
      },
    },
  ]);

  return {
    payments,
    stats,
  };
};

const exportPayments = async (filters) => {
  const query = {};

  if (filters.status) query.status = filters.status;
  if (filters.planType) query.planType = filters.planType;
  if (filters.startDate && filters.endDate) {
    query.createdAt = {
      $gte: new Date(filters.startDate),
      $lte: new Date(filters.endDate),
    };
  }

  const payments = await Payment.find(query)
    .select("-webhookPayload -razorpaySignature -__v")
    .populate("userId", "username email")
    .sort({ createdAt: -1 })
    .lean();

  return payments.map((p) => ({
    "Payment ID": p._id,
    "Order ID": p.razorpayOrderId,
    "Razorpay Payment ID": p.razorpayPaymentId || "N/A",
    "User Name": p.userId?.username || "N/A",
    Email: p.email,
    "Plan Type": p.planType,
    Amount: p.amount,
    Status: p.status,
    "Paid At": p.paidAt,
    "Payment Method": p.paymentMethod || "N/A",
    Date: new Date(p.createdAt).toLocaleString(),
    "Failure Reason": p.failureReason || "N/A",
  }));
};

export default {
  getAllPayments,
  getPaymentDetails,
  getUserPaymentHistory,
  exportPayments,
};
