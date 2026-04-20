import axios from "axios";
import config from "../config/index.js";

const getMessageTemplate = (otp) => {
  return `Welcome to Engineers Want! Use OTP ${otp} to verify your mobile number. This OTP is valid for 10-20 minutes
Text2`;
};

export const formatIndianMobile = (mobile) => {
  if (!mobile) return "";

  let num = String(mobile).trim();

  num = num.replace(/\D/g, "");

  if (num.startsWith("0")) {
    num = num.slice(1);
  }

  if (num.startsWith("91") && num.length === 12) {
    return num;
  }

  if (num.startsWith("91")) {
    num = num.slice(-10);
  }

  if (num.length !== 10) {
    throw new Error("Invalid mobile number");
  }

  return `91${num}`;
};

const sendSMS = async ({ mobile, otp }) => {
  try {
    const response = await axios.get(
      "https://allsmssolution.in/sms-panel/api/http/index.php",
      {
        params: {
          username: config.sms_cred.SMS_USERNAME,
          apikey: config.sms_cred.SMS_API_KEY,
          apirequest: config.sms_cred.SMS_API_REQUEST,
          sender: config.sms_cred.SMS_SENDER,
          mobile: formatIndianMobile(mobile),
          message: getMessageTemplate(otp),
          route: config.sms_cred.SMS_ROUTE,
          TemplateID: config.sms_cred.SMS_TEMPLATE_ID,
          format: config.sms_cred.SMS_FORMAT,
        },
      },
    );

    return response.data;
  } catch (error) {
    console.log("SMS sending failed:", error);
    throw error;
  }
};

export default { sendSMS };
