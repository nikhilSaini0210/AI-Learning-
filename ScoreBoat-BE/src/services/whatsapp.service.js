import axios from "axios";
import config from "../config/index.js";
import {
  getCampaignWhatsAppMessage,
  getInvoiceWhatsAppMessage,
  getPaymentFailureWhatsAppMessage,
  getPaymentReminderWhatsAppMessage,
  getPaymentSuccessWhatsAppMessage,
  getUpgradeWhatsAppMessage,
  otpMessage,
} from "../utils/templates/whatsAppTemplates.js";

const supportEmailed = config.email.senderEmail;

const chatwayClient = axios.create({
  baseURL: "https://int.chatway.in/api",
  timeout: 10000,
});

const normalizeMobile = (mobile) => {
  if (!mobile) {
    throw new Error("Mobile number required");
  }

  let cleaned = String(mobile).trim();

  cleaned = cleaned.replace(/[^\d+]/g, "");

  if (cleaned.startsWith("+")) {
    cleaned = cleaned.slice(1);
  }

  if (cleaned.startsWith("0")) {
    cleaned = cleaned.slice(1);
  }

  if (!cleaned.startsWith("91")) {
    cleaned = `91${cleaned}`;
  }

  if (!/^91\d{10}$/.test(cleaned)) {
    throw new Error("Invalid Indian mobile number format");
  }

  return cleaned;
};

const sendWhatsAppMessage = async ({ mobile, message }) => {
  try {
    const response = await chatwayClient.get("/send-msg", {
      params: {
        username: config.chatwayCred.USERNAME,
        token: config.chatwayCred.CHATWAY_TOKEN,
        number: mobile,
        message,
      },
    });

    return {
      success: true,
      provider: "chatway",
      data: response.data,
    };
  } catch (error) {
    return {
      success: false,
      provider: "chatway",
      error:
        error?.response?.data?.message ||
        error.message ||
        "Unknown WhatsApp error",
      status: error?.response?.status,
    };
  }
};

const sendWhatsAppMedia = async ({
  mobile,
  caption = "",
  fileUrl,
  fileName = "file",
}) => {
  try {
    if (!fileUrl) {
      throw new Error("fileUrl is required");
    }

    const response = await chatwayClient.get("/send-file", {
      params: {
        username: config.chatwayCred.USERNAME,
        token: config.chatwayCred.CHATWAY_TOKEN,
        number: mobile,
        message: caption,
        file_url: fileUrl,
        file_name: fileName,
      },
    });

    return {
      success: true,
      provider: "chatway",
      data: response.data,
    };
  } catch (error) {
    console.error("Chatway WhatsApp Media Error:", error);
    console.error("Chatway Media Error:", {
      status: error?.response?.status,
      data: error?.response?.data,
      message: error.message,
    });

    return {
      success: false,
      provider: "chatway",
      error:
        error?.response?.data?.message || error.message || "Media send failed",
      status: error?.response?.status,
    };
  }
};

const sendWhatsAppOTP = ({ mobile, otp, expirySeconds }) => {
  const expiryMin = Math.ceil(expirySeconds / 60);
  const normalizedMobile = normalizeMobile(mobile);
  return sendWhatsAppMessage({
    mobile: normalizedMobile,
    message: otpMessage({
      otp,
      expiryMinutes: expiryMin,
      supportEmail: supportEmailed,
    }),
  });
};

const sendWhatsAppInvoice = async ({
  phone,
  userName,
  invoiceNumber,
  planType,
  amount,
  paidAt,
  invoiceUrl,
}) => {
  return sendWhatsAppMedia({
    mobile: normalizeMobile(phone),
    caption: getInvoiceWhatsAppMessage({
      userName,
      invoiceNumber,
      planType,
      amount,
      paidAt,
      invoiceUrl,
      supportEmail: supportEmailed,
    }),
    fileUrl: invoiceUrl,
    fileName: `invoice_${invoiceNumber}.pdf`,
  });
};

const sendWhatsAppPaymentSuccess = async ({
  userName,
  phone,
  planType,
  amount,
  paidAt,
}) => {
  return sendWhatsAppMessage({
    mobile: normalizeMobile(phone),
    message: getPaymentSuccessWhatsAppMessage({
      userName,
      planType,
      amount,
      paidAt,
      supportEmail: supportEmailed,
    }),
  });
};

const sendWhatsAppPaymentFailure = async ({
  userName,
  phone,
  planType,
  amount,
  failureReason,
  retryUrl,
}) => {
  return sendWhatsAppMessage({
    mobile: normalizeMobile(phone),
    message: getPaymentFailureWhatsAppMessage({
      userName,
      planType,
      amount,
      failureReason,
      retryUrl,
      supportEmail: supportEmailed,
    }),
  });
};

const sendWhatsAppPaymentReminder = async ({
  phone,
  userName,
  planType,
  amount,
  hoursLeft,
  attemptNumber,
  retryUrl,
}) => {
  return sendWhatsAppMessage({
    mobile: normalizeMobile(phone),
    message: getPaymentReminderWhatsAppMessage({
      userName,
      planType,
      amount,
      attemptNumber,
      retryUrl,
      hoursLeft,
      supportEmail: supportEmailed,
    }),
  });
};

const sendWhatsAppUpgradeReminder = async ({
  phone,
  userName,
  currentPlan,
  newPlan,
  benefits,
  upgradeUrl,
}) => {
  return sendWhatsAppMessage({
    mobile: normalizeMobile(phone),
    message: getUpgradeWhatsAppMessage({
      userName,
      currentPlan,
      newPlan,
      benefits,
      upgradeUrl,
      supportEmail: supportEmailed,
    }),
  });
};

const sendWhatsAppMobileCampaign = async ({
  userName,
  magicLoginUrl,
  phone,
}) => {
  return sendWhatsAppMessage({
    mobile: normalizeMobile(phone),
    message: getCampaignWhatsAppMessage({
      userName,
      magicLoginUrl,
      supportEmail: supportEmailed,
    }),
  });
};

export default {
  sendWhatsAppOTP,
  sendWhatsAppInvoice,
  sendWhatsAppPaymentSuccess,
  sendWhatsAppPaymentFailure,
  sendWhatsAppPaymentReminder,
  sendWhatsAppUpgradeReminder,
  sendWhatsAppMobileCampaign,
};
