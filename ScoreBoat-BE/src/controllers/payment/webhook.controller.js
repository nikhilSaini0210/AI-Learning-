import webhookService from "../../services/Payment/webhook.service.js";
import logger from "../../utils/logger.js";

const handleWebhook = async (req, res, next) => {
  try {
    const signature = req.headers["x-razorpay-signature"];
    const body = JSON.stringify(req.body);

    await webhookService.handleWebhook(body, signature);

    return res.status(200).json({ status: "ok" });
  } catch (error) {
    logger.error("Webhook error:", error);
    next(error);
  }
};

export default { handleWebhook };
