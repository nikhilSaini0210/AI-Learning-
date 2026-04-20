import subscriptionService from "../admin-services/subscription.service.js";

const createSubscription = async (req, res, next) => {
  try {
    const { userId, planType, startDate, customDuration, customExams } =
      req.body;

    const subscription = await subscriptionService.createSubscription({
      userId,
      planType,
      startDate,
      customDuration,
      customExams,
    });

    res.status(201).json({
      success: true,
      message: "Subscription created successfully",
      data: subscription,
    });
  } catch (error) {
    next(error);
  }
};

const getAllSubscriptions = async (req, res, next) => {
  const {
    page,
    limit,
    planType,
    isActive,
    expiryStatus,
    search,
    sortBy,
    sortOrder,
  } = req.query;

  try {
    const result = await subscriptionService.getAllSubscriptions({
      page,
      limit,
      planType,
      isActive,
      expiryStatus,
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

const getSubscriptionDetails = async (req, res, next) => {
  try {
    const { id } = req.params;

    const details = await subscriptionService.getSubscriptionDetails(id);

    res.status(200).json({
      success: true,
      data: details,
    });
  } catch (error) {
    next(error);
  }
};

const deactivateSubscription = async (req, res, next) => {
  try {
    const { id } = req.params;

    const subscription = await subscriptionService.deactivateSubscription(id);

    res.status(200).json({
      success: true,
      message: "Subscription deactivated",
      data: subscription,
    });
  } catch (error) {
    next(error);
  }
};

const reactivateSubscription = async (req, res, next) => {
  try {
    const { id } = req.params;

    const subscription = await subscriptionService.reactivateSubscription(id);

    res.status(200).json({
      success: true,
      message: "Subscription reactivated",
      data: subscription,
    });
  } catch (error) {
    next(error);
  }
};

const exportSubscriptions = async (req, res, next) => {
  try {
    const filters = req.body;

    const subscriptions =
      await subscriptionService.exportSubscriptions(filters);

    res.status(200).json({
      success: true,
      data: subscriptions,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  createSubscription,
  getAllSubscriptions,
  getSubscriptionDetails,
  deactivateSubscription,
  reactivateSubscription,
  exportSubscriptions,
};
