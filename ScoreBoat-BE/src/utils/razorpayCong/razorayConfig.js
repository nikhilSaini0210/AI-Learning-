import Razorpay from "razorpay";
import config from "../../config/index.js";

export const razorpay = new Razorpay({
  key_id: config.razorpayCred.apiKey,
  key_secret: config.razorpayCred.key_secret,
});

