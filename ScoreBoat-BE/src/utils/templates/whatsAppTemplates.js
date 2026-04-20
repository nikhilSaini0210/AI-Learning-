export const otpMessage = ({ otp, expiryMinutes, supportEmail }) => {
  return [
    `🔐 *ScoreBoat Verification Code*`,
    ``,
    `Your OTP is: *${otp}*`,
    ``,
    `⏱ Valid for *${expiryMinutes} minute${expiryMinutes !== 1 ? "s" : ""}*.`,
    ``,
    `⚠️ Never share this code with anyone.`,
    `ScoreBoat will never ask for your OTP.`,
    ``,
    `If you didn't request this, you can safely ignore this message.`,
    ``,
    `Need help? ${supportEmail}`,
    ``,
    `— *ScoreBoat Team*`,
  ].join("\n");
};

export const getInvoiceWhatsAppMessage = ({
  userName,
  invoiceNumber,
  planType,
  amount,
  paidAt,
  invoiceUrl,
  supportEmail,
}) => {
  const support = supportEmail || "admin@scoreboat.com";

  const formattedDate = new Date(paidAt).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return `📄 *ScoreBoat Invoice*

Hi *${userName}* 👋,

Thank you for your payment. Your invoice details are below:

🧾 *Invoice Number:* #${invoiceNumber}
📅 *Date:* ${formattedDate}
📦 *Plan:* ${planType} Subscription
💰 *Total Paid:* ₹${amount}

${
  invoiceUrl
    ? `📥 *Download PDF Invoice:*
${invoiceUrl}

`
    : ""
}If you have any questions, contact us:
✉️ ${support}

— *ScoreBoat Team*`;
};

export const getPaymentSuccessWhatsAppMessage = ({
  userName,
  planType,
  amount,
  paidAt,
  supportEmail,
}) => {
  const support = supportEmail || "admin@scoreboat.com";

  const formattedDate = new Date(paidAt).toLocaleString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return `✅ *Payment Successful!*

Hi *${userName}* 👋

Your payment has been received and your subscription is now active 🎉

📦 *Plan:* ${planType}
💰 *Amount Paid:* ₹${amount}
🕒 *Date:* ${formattedDate}

You can now enjoy all benefits of your *${planType}* plan 🚀

Need help? ✉️ ${support}

— *ScoreBoat Team*`;
};

export const getPaymentFailureWhatsAppMessage = ({
  userName,
  planType,
  amount,
  failureReason,
  retryUrl,
  supportEmail,
}) => {
  const support = supportEmail || "admin@scoreboat.com";

  return [
    `⚠️ *Payment Failed*`,
    ``,
    `Hi *${userName}* 👋,`,
    ``,
    `We couldn't process your payment for the *${planType}* plan.`,
    ``,
    `💰 *Amount:* ₹${amount}`,
    `❗ *Reason:* ${failureReason || "Payment could not be processed"}`,
    ``,
    retryUrl ? `🔄 *Retry Payment:*\n${retryUrl}\n` : "",
    `If the issue continues, please contact support:`,
    `✉️ ${support}`,
    ``,
    `— *ScoreBoat Team*`,
  ]
    .filter(Boolean)
    .join("\n");
};

export const getPaymentReminderWhatsAppMessage = ({
  userName,
  planType,
  amount,
  attemptNumber,
  retryUrl,
  hoursLeft,
  supportEmail,
}) => {
  const support = supportEmail || "admin@scoreboat.com";

  return [
    `⏰ *Payment Reminder*`,
    ``,
    `Hi *${userName}* 👋,`,
    ``,
    `You haven't completed your payment for the *${planType}* plan.`,
    ``,
    `💰 *Amount:* ₹${amount}`,
    hoursLeft
      ? `⚠️ *Expires in ${hoursLeft} hour${hoursLeft !== 1 ? "s" : ""}*`
      : "",
    ``,
    `🔄 *Complete Payment:*`,
    retryUrl,
    ``,
    `This is reminder #${attemptNumber}.`,
    ``,
    `Need help? ✉️ ${support}`,
    ``,
    `— *ScoreBoat Team*`,
  ]
    .filter(Boolean)
    .join("\n");
};

export const getUpgradeWhatsAppMessage = ({
  userName,
  currentPlan,
  newPlan,
  benefits,
  upgradeUrl,
  supportEmail,
}) => {
  const support = supportEmail || "admin@scoreboat.com";

  const benefitsText = benefits?.length
    ? benefits.map((b) => `✅ ${b}`).join("\n")
    : [
        "✅ Unlimited access to all features",
        "✅ Priority customer support",
        "✅ Advanced analytics & insights",
        "✅ Early access to new features",
      ].join("\n");

  return [
    `🚀 *Ready to Level Up?*`,
    ``,
    `Hi *${userName}* 👋,`,
    ``,
    `You're currently on the *${currentPlan}* plan.`,
    `Upgrade to *${newPlan}* and unlock premium features:`,
    ``,
    benefitsText,
    ``,
    `🔥 *Limited Time Offer*`,
    upgradeUrl ? `⬆️ *Upgrade Now:*\n${upgradeUrl}` : "",
    ``,
    `Join thousands of learners already using premium tools to improve performance 🚀`,
    ``,
    `Need help? ✉️ ${support}`,
    ``,
    `— *ScoreBoat Team*`,
  ]
    .filter(Boolean)
    .join("\n");
};

export const getCampaignWhatsAppMessage = ({
  userName,
  magicLoginUrl,
  supportEmail,
}) => {
  const support = supportEmail || "admin@scoreboat.com";

  return `🚀 *Your ScoreBoat Account is Ready!*  

Hi *${userName}* 👋,

Welcome to *ScoreBoat* — India's exam prep platform 🇮🇳

📱 *Mobile-optimized learning*
Study anytime, anywhere with:
• 📚 10,000+ practice questions  
• 🎯 Full mock tests (real exam pattern)  
• ⚡ AI-powered flashcards  

⏳ *Your access is LIVE right now!*  
Top scorers start on Day 1 — don’t fall behind.

👉 *Start Preparing Now:*  
${magicLoginUrl}

⚡ One tap login. No password needed.  
🔐 Link valid for 30 days.

📌 *What to do next:*  
1. Open the link & login instantly  
2. Set your password  
3. Take your first mock test  

Need help? Contact us:  
✉️ ${support}

— *ScoreBoat Team*`;
};
