import config from "../config/index.js";
import logger from "./logger.js";
import {
  emailOtpVerification,
  loginOtp,
  resetPasswordOtp,
} from "./templates/otpTemplate.js";
import SibApiV3Sdk from "sib-api-v3-sdk";
import blockTemplates from "./templates/blockTemplates.js";
import { userCredentials } from "./templates/userCredentialsTemplate.js";
import { emailVerification } from "./templates/emailTemplate.js";
import paymentTemplates from "./templates/paymentTemplates.js";
import { campaignEmailTemplate } from "./templates/campaignEmailTemplate.js";

const client = SibApiV3Sdk.ApiClient.instance;
client.authentications["api-key"].apiKey = config.email.brevoApiKey;

const emailApi = new SibApiV3Sdk.TransactionalEmailsApi();

const supportEmailed = config.email.senderEmail;

const sendEmail = async (mailOptions) => {
  try {
    const data = await emailApi.sendTransacEmail(mailOptions);
    logger.info("✅ Email sent", data);
    return data;
  } catch (error) {
    logger.error("❌ Error sending email:", error);
    return null;
  }
};

// Exported helper for promo magic links
export const sendPromoMagicLink = async ({
  to,
  token,
  campaign,
  expiryMinutes,
  supportEmail,
}) => {
  const link = `${config.frontendBaseUrl}/promo/magic-login?token=${encodeURIComponent(token)}`;
  const subject = campaign
    ? `Your access to Scoreboat — ${campaign}`
    : "Your Scoreboat access link";
  const html = `<p>Hello,</p><p>Click the link below to access Scoreboat:</p><p><a href="${link}">${link}</a></p><p>This link expires in ${expiryMinutes} minutes.</p><p>If you did not expect this email, ignore it or contact ${supportEmail || config.email.senderEmail}.</p>`;

  const mailOptions = {
    sender: {
      email: config.email.senderEmail,
      name: config.email.senderName,
    },
    to: [{ email: to }],
    subject,
    htmlContent: html,
    textContent: `${link}\nExpires in ${expiryMinutes} minutes.`,
  };

  return await sendEmail(mailOptions);
};

// <==================== ACCOUNT-RELATED EMAILS =====================>

export const sendVerificationEmail = async (to, token) => {
  const verifyPageUrl = `${
    config.frontendBaseUrl
  }/email-verified?token=${encodeURIComponent(token)}`;

  const support = config.email.senderEmail || "admin@scoreboat.com";

  const template = emailVerification({ verifyPageUrl, supportEmail: support });

  const mailOptions = {
    sender: {
      email: config.email.senderEmail,
      name: config.email.senderName,
    },
    to: [{ email: to }],
    subject: template.subject,
    htmlContent: template.html,
    textContent: template.text,
  };

  await sendEmail(mailOptions);
};

export const sendOtpMail = async ({ to, otp, expiryMinutes, supportEmail }) => {
  const template = resetPasswordOtp({ otp, expiryMinutes, supportEmail });
  const mailOptions = {
    sender: {
      email: config.email.senderEmail,
      name: config.email.senderName,
    },
    to: [{ email: to }],
    subject: template.subject,
    htmlContent: template.html,
    textContent: template.text,
  };

  await sendEmail(mailOptions);
};

export const sendLoginOtpMail = async ({
  to,
  otp,
  expiryMinutes,
  supportEmail,
}) => {
  const template = loginOtp({ otp, expiryMinutes, supportEmail });
  const mailOptions = {
    sender: {
      email: config.email.senderEmail,
      name: config.email.senderName,
    },
    to: [{ email: to }],
    subject: template.subject,
    htmlContent: template.html,
    textContent: template.text,
  };

  await sendEmail(mailOptions);
};

export const sendUserCredentials = async ({ to, username, pass }) => {
  const template = userCredentials(username, to, pass);

  const mailOptions = {
    sender: {
      email: config.email.senderEmail,
      name: config.email.senderName,
    },
    to: [{ email: to }],
    subject: template.subject,
    htmlContent: template.html,
    textContent: template.text,
  };

  await sendEmail(mailOptions);
};

// <==================== BLOCK/UNBLOCK EMAILS =====================>

export const sendTemporaryUnblockEmail = async ({
  username,
  email,
  tempPassword,
}) => {
  try {
    const template = blockTemplates.temporaryUnblock(
      username,
      email,
      tempPassword,
    );
    const mailOptions = {
      sender: {
        email: config.email.senderEmail,
        name: config.email.senderName,
      },
      to: [{ email }],
      subject: template.subject,
      htmlContent: template.html,
      textContent: template.text,
    };
    await sendEmail(mailOptions);
    logger.info(`Temporary unblock email sent to ${email}`);
  } catch (error) {
    logger.error(`Failed to send temporary unblock email to ${email}:`, error);
    throw error;
  }
};

export const sendPermanentUnblockEmail = async ({
  username,
  email,
  tempPassword,
}) => {
  try {
    const template = blockTemplates.permanentUnblock(
      username,
      email,
      tempPassword,
    );
    const mailOptions = {
      sender: {
        email: config.email.senderEmail,
        name: config.email.senderName,
      },
      to: [{ email }],
      subject: template.subject,
      htmlContent: template.html,
      textContent: template.text,
    };
    await sendEmail(mailOptions);
    logger.info(`Permanent unblock email sent to ${email}`);
  } catch (error) {
    logger.error(`Failed to send permanent unblock email to ${email}:`, error);
    throw error;
  }
};

//<==================== PAYMENT-RELATED EMAILS =====================>

export const sendPaymentSuccessEmail = async ({
  userEmail,
  userName,
  planType,
  amount,
  invoiceUrl,
  paidAt,
}) => {
  try {
    const template = paymentTemplates.getPaymentSuccessEmail({
      userName,
      planType,
      amount,
      invoiceUrl,
      paidAt,
      supportEmail: supportEmailed,
    });

    const mailOptions = {
      sender: {
        email: config.email.senderEmail,
        name: config.email.senderName,
      },
      to: [{ email: userEmail }],
      subject: template.subject,
      htmlContent: template.html,
      textContent: template.text,
    };

    await sendEmail(mailOptions);
  } catch (error) {
    throw error;
  }
};

export const sendPaymentFailureEmail = async ({
  userEmail,
  userName,
  planType,
  amount,
  failureReason,
  retryUrl,
}) => {
  try {
    const template = paymentTemplates.getPaymentFailureEmail({
      userName,
      planType,
      amount,
      failureReason,
      retryUrl,
      supportEmail: supportEmailed,
    });

    const mailOptions = {
      sender: {
        email: config.email.senderEmail,
        name: config.email.senderName,
      },
      to: [{ email: userEmail }],
      subject: template.subject,
      htmlContent: template.html,
      textContent: template.text,
    };

    await sendEmail(mailOptions);
  } catch (error) {
    throw error;
  }
};

export const sendPaymentReminderEmail = async ({
  userEmail,
  userName,
  planType,
  amount,
  attemptNumber,
  retryUrl,
  hoursLeft,
}) => {
  try {
    const template = paymentTemplates.getPaymentReminderEmail({
      userName,
      planType,
      amount,
      attemptNumber,
      retryUrl,
      hoursLeft,
      supportEmail: supportEmailed,
    });

    const mailOptions = {
      sender: {
        email: config.email.senderEmail,
        name: config.email.senderName,
      },
      to: [{ email: userEmail }],
      subject: template.subject,
      htmlContent: template.html,
      textContent: template.text,
    };

    await sendEmail(mailOptions);
  } catch (error) {
    throw error;
  }
};

export const sendUpgradeEmail = async ({
  userEmail,
  userName,
  currentPlan,
  newPlan,
  benefits,
  upgradeUrl,
}) => {
  try {
    const template = paymentTemplates.getUpgradeEmail({
      userName,
      currentPlan,
      newPlan,
      benefits,
      upgradeUrl,
      supportEmail: supportEmailed,
    });

    const mailOptions = {
      sender: {
        email: config.email.senderEmail,
        name: config.email.senderName,
      },
      to: [{ email: userEmail }],
      subject: template.subject,
      htmlContent: template.html,
      textContent: template.text,
    };

    await sendEmail(mailOptions);
  } catch (error) {
    throw error;
  }
};

export const sendInvoiceEmail = async ({
  userEmail,
  userName,
  invoiceNumber,
  planType,
  amount,
  paidAt,
  invoiceUrl,
}) => {
  try {
    const template = paymentTemplates.getInvoiceEmail({
      userName,
      invoiceNumber,
      planType,
      amount,
      paidAt,
      invoiceUrl,
      supportEmail: supportEmailed,
    });

    const mailOptions = {
      sender: {
        email: config.email.senderEmail,
        name: config.email.senderName,
      },
      to: [{ email: userEmail }],
      subject: template.subject,
      htmlContent: template.html,
      textContent: template.text,
    };

    await sendEmail(mailOptions);
  } catch (error) {
    throw error;
  }
};

// <==================== OTP VERIFICATION EMAILS =====================>

export const sendEmailOtpVerification = async ({
  userEmail,
  expiryMinutes,
  otp,
}) => {
  try {
    const template = emailOtpVerification({
      expiryMinutes,
      otp,
      supportEmail: supportEmailed,
    });

    const mailOptions = {
      sender: {
        email: config.email.senderEmail,
        name: config.email.senderName,
      },
      to: [{ email: userEmail }],
      subject: template.subject,
      htmlContent: template.html,
      textContent: template.text,
    };

    await sendEmail(mailOptions);
  } catch (error) {
    throw error;
  }
};

// <================ SEND EMAIL CAMPAIGN ===========================>

export const sendCampaignMagicLinkEmail = async ({
  userEmail,
  magicLoginUrl,
}) => {
  try {
    const template = campaignEmailTemplate({
      magicLoginUrl,
      supportEmail: supportEmailed,
    });

    const mailOptions = {
      sender: {
        email: config.email.senderEmail,
        name: config.email.senderName,
      },
      to: [{ email: userEmail }],
      subject: template.subject,
      htmlContent: template.html,
      textContent: template.text,
    };

    await sendEmail(mailOptions);
  } catch (error) {
    throw error;
  }
};
