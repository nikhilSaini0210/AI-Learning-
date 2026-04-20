const getPaymentSuccessEmail = ({
  userName,
  planType,
  amount,
  invoiceUrl,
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

  return {
    subject: "✅ Payment Successful - Subscription Activated",
    html: `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<style>
  body{font-family:Arial,sans-serif;background:#f4f6f8;padding:20px;color:#333;}
  .container{max-width:600px;margin:auto;background:#fff;border-radius:8px;border:1px solid #e5e7eb;overflow:hidden;}
  .header{background:linear-gradient(90deg,#16a34a,#22c55e);color:#fff;padding:20px;text-align:center;}
  .content{padding:30px;}
  .box{background:#f9fafb;padding:16px;border-radius:6px;margin:20px 0;}
  .button{display:inline-block;padding:12px 24px;background:#16a34a;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:600;}
  .footer{background:#f3f4f6;padding:15px;text-align:center;font-size:12px;color:#6b7280;}
</style>
</head>

<body>
<div class="container">

<div class="header">
  <h2>🎉 Payment Successful</h2>
</div>

<div class="content">
  <p>Hi <strong>${userName}</strong>,</p>

  <p>Your payment was successful and your subscription is now active.</p>

  <div class="box">
    <p><strong>Plan:</strong> ${planType}</p>
    <p><strong>Amount Paid:</strong> ₹${amount}</p>
    <p><strong>Payment Date:</strong> ${formattedDate}</p>
  </div>

  ${
    invoiceUrl
      ? `<center>
          <a href="${invoiceUrl}" class="button" target="_blank" style="display:inline-block;
                  padding:12px 24px;
                  background:#16a34a;
                  color:#ffffff !important;
                  text-decoration:none;
                  border-radius:6px;
                  font-weight:600;">
            Download Invoice
          </a>
        </center>`
      : ""
  }

  <p>You can now enjoy all benefits of your <strong>${planType}</strong> plan.</p>

  <p>Need help? Contact us at <a href="mailto:${support}">${support}</a></p>

  <p>Regards,<br/><strong>ScoreBoat Team</strong></p>
</div>

<div class="footer">
  <p>This is an automated email. Please do not reply.</p>
  <p>© 2026 ScoreBoat</p>
</div>

</div>
</body>
</html>
`,
    text: `
PAYMENT SUCCESSFUL

Hi ${userName},

Your payment was successful.

Plan: ${planType}
Amount: ₹${amount}
Date: ${formattedDate}

Need help? ${support}

© 2026 ScoreBoat
`,
  };
};

const getPaymentFailureEmail = ({
  userName,
  planType,
  amount,
  failureReason,
  retryUrl,
  supportEmail,
}) => {
  const support = supportEmail || "admin@scoreboat.com";

  return {
    subject: "❌ Payment Failed - Action Required",
    html: `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<style>
  body{font-family:Arial,sans-serif;background:#f4f6f8;padding:20px;}
  .container{max-width:600px;margin:auto;background:#fff;border-radius:8px;border:1px solid #e5e7eb;}
  .header{background:linear-gradient(90deg,#ef4444,#dc2626);color:#fff;padding:20px;text-align:center;}
  .content{padding:30px;}
  .warning{background:#fff3cd;border-left:4px solid #f59e0b;padding:15px;margin:20px 0;}
  .button{display:inline-block;padding:12px 24px;background:#ef4444;color:#fff;text-decoration:none;border-radius:6px;font-weight:600;}
  .footer{background:#f3f4f6;padding:15px;text-align:center;font-size:12px;color:#6b7280;}
</style>
</head>

<body>
<div class="container">

<div class="header">
<h2>⚠️ Payment Failed</h2>
</div>

<div class="content">
<p>Hi <strong>${userName}</strong>,</p>

<p>We couldn't process your payment for the <strong>${planType}</strong> plan.</p>

<div class="warning">
<p><strong>Reason:</strong> ${failureReason || "Payment could not be processed"}</p>
<p><strong>Amount:</strong> ₹${amount}</p>
</div>

${
  retryUrl
    ? `<center><a href="${retryUrl}" class="button"
        style="display:inline-block;
            padding:12px 24px;
            background:#ef4444;
            color:#ffffff !important;
            text-decoration:none;
            border-radius:6px;
            font-weight:600;"
    >Retry Payment</a></center>`
    : ""
}

<p>If the issue continues, contact us at
<a href="mailto:${support}">${support}</a></p>

<p>Regards,<br/><strong>ScoreBoat Team</strong></p>
</div>

<div class="footer">
<p>This is an automated email. Please do not reply.</p>
<p>© 2026 ScoreBoat</p>
</div>

</div>
</body>
</html>
`,
    text: `
PAYMENT FAILED

Hi ${userName},

Your payment for ${planType} failed.

Reason: ${failureReason}
Amount: ₹${amount}

Retry payment:
${retryUrl || ""}

Support: ${support}
`,
  };
};

const getPaymentReminderEmail = ({
  userName,
  planType,
  amount,
  attemptNumber,
  retryUrl,
  hoursLeft,
  supportEmail,
}) => {
  const support = supportEmail || "admin@scoreboat.com";

  return {
    subject: `⏰ Complete Your ${planType} Payment`,
    html: `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<style>
body{font-family:Arial;background:#f4f6f8;padding:20px;}
.container{max-width:600px;margin:auto;background:#fff;border-radius:8px;border:1px solid #e5e7eb;}
.header{background:linear-gradient(90deg,#f59e0b,#fb923c);color:#fff;padding:20px;text-align:center;}
.content{padding:30px;}
.box{background:#fff7ed;padding:15px;border-left:4px solid #f59e0b;margin:20px 0;}
.button{display:inline-block;padding:12px 24px;background:#f59e0b;color:#fff;text-decoration:none;border-radius:6px;font-weight:600;}
.footer{background:#f3f4f6;padding:15px;text-align:center;font-size:12px;color:#6b7280;}
</style>
</head>

<body>
<div class="container">

<div class="header">
<h2>⏰ Payment Reminder</h2>
</div>

<div class="content">
<p>Hi <strong>${userName}</strong>,</p>

<p>You haven't completed your payment for the <strong>${planType}</strong> plan.</p>

<div class="box">
<p><strong>Amount:</strong> ₹${amount}</p>
${hoursLeft ? `<p><strong>⚠️ Expires in ${hoursLeft} hours</strong></p>` : ""}
</div>

<center>
<a href="${retryUrl}" class="button">Complete Payment</a>
</center>

<p>This is reminder #${attemptNumber}.</p>

<p>Need help? <a href="mailto:${support}">${support}</a></p>

<p>Regards,<br/><strong>ScoreBoat Team</strong></p>
</div>

<div class="footer">
© 2026 ScoreBoat
</div>

</div>
</body>
</html>
`,
    text: `
PAYMENT REMINDER

Hi ${userName},
Amount: ₹${amount}
Complete payment: ${retryUrl}

Support: ${support}
`,
  };
};

const getUpgradeEmail = ({
  userName,
  currentPlan,
  newPlan,
  benefits,
  upgradeUrl,
  supportEmail,
}) => {
  const support = supportEmail || "admin@scoreboat.com";

  const benefitsHtml = benefits?.length
    ? benefits.map((b) => `<li>✅ ${b}</li>`).join("")
    : `
      <li>✅ Unlimited access to all features</li>
      <li>✅ Priority customer support</li>
      <li>✅ Advanced analytics & insights</li>
      <li>✅ Early access to new features</li>
    `;

  const benefitsText = benefits?.length
    ? benefits.map((b) => `- ${b}`).join("\n")
    : `- Unlimited access to all features
- Priority customer support
- Advanced analytics & insights
- Early access to new features`;

  return {
    subject: "🚀 Upgrade Your Plan - Unlock Premium Features",

    html: `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8" />
<style>
  body{
    font-family: Arial, sans-serif;
    background-color:#f4f6f8;
    padding:20px;
    color:#333;
  }
  .container{
    max-width:600px;
    margin:0 auto;
    background:#ffffff;
    border-radius:8px;
    overflow:hidden;
    border:1px solid #e5e7eb;
  }
  .header{
    background:linear-gradient(90deg,#2563eb,#7c3aed);
    color:#ffffff;
    padding:24px;
    text-align:center;
  }
  .content{
    padding:30px;
  }
  .highlight-box{
    background:#f9fafb;
    border-left:4px solid #7c3aed;
    padding:18px;
    margin:20px 0;
    border-radius:6px;
  }
  ul{
    padding-left:18px;
    margin:10px 0;
  }
  li{
    margin:8px 0;
  }
  .badge{
    display:inline-block;
    background:#16a34a;
    color:white;
    padding:6px 12px;
    border-radius:999px;
    font-size:12px;
    font-weight:bold;
    margin-bottom:12px;
  }
  .button{
    display:inline-block;
    padding:12px 26px;
    background:#2563eb;
    color:#ffffff;
    text-decoration:none;
    border-radius:6px;
    font-weight:600;
    margin:20px 0;
  }
  .footer{
    background:#f3f4f6;
    padding:15px;
    text-align:center;
    font-size:12px;
    color:#6b7280;
  }
  a{
    color:#2563eb;
    text-decoration:none;
  }
</style>
</head>

<body>
<div class="container">

  <div class="header">
    <h2>🚀 Ready to Level Up?</h2>
    <p>Unlock premium features with an upgrade</p>
  </div>

  <div class="content">

    <p>Hi <strong>${userName}</strong>,</p>

    <p>
      We hope you're enjoying your <strong>${currentPlan}</strong> plan!
      Upgrade to <strong>${newPlan}</strong> and unlock powerful new features.
    </p>

    <div class="highlight-box">
      <h3>Why Upgrade?</h3>
      <ul>
        ${benefitsHtml}
      </ul>
    </div>

    <center>
      <span class="badge">LIMITED TIME OFFER</span><br/>
      ${
        upgradeUrl
          ? `<a href="${upgradeUrl}" target="_blank" class="button" 
           style="display:inline-block;
            padding:12px 26px;
            background:#2563eb;
            color:#ffffff;
            text-decoration:none;
            border-radius:6px;
            font-weight:600;
            margin:20px 0;">
              Upgrade Now
            </a>`
          : ""
      }
    </center>

    <p>
      Join thousands of learners already using premium tools to maximize their performance.
    </p>

    <p>
      Need help? Contact us at
      <a href="mailto:${support}">${support}</a>
    </p>

    <p>Regards,<br/><strong>ScoreBoat Team</strong></p>

  </div>

  <div class="footer">
    <p>You can manage email preferences from your account settings.</p>
    <p>This is an automated email. Please do not reply.</p>
    <p>© 2026 ScoreBoat. All rights reserved.</p>
  </div>

</div>
</body>
</html>
`,

    text: `
READY TO LEVEL UP?

Hi ${userName},

You're currently on the ${currentPlan} plan.

Upgrade to ${newPlan} and unlock:

${benefitsText}

Upgrade here:
${upgradeUrl || ""}

Need help? ${support}

© 2026 ScoreBoat
`,
  };
};

const getInvoiceEmail = ({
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

  return {
    subject: `📄 Invoice #${invoiceNumber} - ${planType} Plan`,

    html: `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<style>
  body{
    font-family: Arial, sans-serif;
    background-color:#f4f6f8;
    padding:20px;
    color:#333;
  }
  .container{
    max-width:600px;
    margin:0 auto;
    background:#ffffff;
    border-radius:8px;
    overflow:hidden;
    border:1px solid #e5e7eb;
  }
  .header{
    background:linear-gradient(90deg,#2563eb,#3b82f6);
    color:#ffffff;
    padding:22px;
    text-align:center;
  }
  .content{
    padding:30px;
  }
  .invoice-box{
    background:#f9fafb;
    border:1px solid #e5e7eb;
    border-radius:6px;
    padding:20px;
    margin:20px 0;
  }
  .row{
    padding:10px 0;
    border-bottom:1px solid #eee;
  }
  .row:last-child{
    border-bottom:none;
  }
  table{
    width:100%;
    border-collapse:collapse;
    margin-top:10px;
  }
  td{
    padding:10px 0;
    border-bottom:1px solid #eee;
  }
  .total{
    font-weight:bold;
    font-size:16px;
    background:#f3f4f6;
  }
  .button{
    display:inline-block;
    padding:12px 26px;
    background:#2563eb;
    color:#ffffff;
    text-decoration:none;
    border-radius:6px;
    font-weight:600;
    margin-top:20px;
  }
  .footer{
    background:#f3f4f6;
    padding:15px;
    text-align:center;
    font-size:12px;
    color:#6b7280;
  }
  a{
    color:#2563eb;
    text-decoration:none;
  }
</style>
</head>

<body>
<div class="container">

  <div class="header">
    <h2>📄 Invoice</h2>
  </div>

  <div class="content">

    <p>Hi <strong>${userName}</strong>,</p>

    <p>Thank you for your payment. Your invoice details are below.</p>

    <div class="invoice-box">
      <div class="row">
        <strong>Invoice Number:</strong> #${invoiceNumber}
      </div>

      <div class="row">
        <strong>Date:</strong> ${formattedDate}
      </div>

      <div class="row">
        <strong>Billed To:</strong> ${userName}
      </div>

      <table>
        <tr>
          <td><strong>Description</strong></td>
          <td align="right"><strong>Amount</strong></td>
        </tr>
        <tr>
          <td>${planType} Subscription Plan</td>
          <td align="right">₹${amount}</td>
        </tr>
        <tr class="total">
          <td>Total Paid</td>
          <td align="right">₹${amount}</td>
        </tr>
      </table>

      ${
        invoiceUrl
          ? `
        <center>
          <a href="${invoiceUrl}" target="_blank" class="button" 
           style="display:inline-block;
            padding:12px 26px;
            background:#2563eb;
            color:#ffffff !important;
            text-decoration:none;
            border-radius:6px;
            font-weight:600;
            margin-top:20px;"
          >
            Download PDF Invoice
          </a>
        </center>
      `
          : ""
      }
    </div>

    <p>
      If you have any questions regarding this invoice, contact us at
      <a href="mailto:${support}">${support}</a>
    </p>

    <p>Regards,<br/><strong>ScoreBoat Team</strong></p>

  </div>

  <div class="footer">
    <p>This is an automated email. Please do not reply.</p>
    <p>© 2026 ScoreBoat. All rights reserved.</p>
  </div>

</div>
</body>
</html>
`,

    text: `
INVOICE #${invoiceNumber}

Hi ${userName},

Date: ${formattedDate}
Plan: ${planType}
Amount Paid: ₹${amount}

Download Invoice:
${invoiceUrl || ""}

Need help? ${support}

© 2026 ScoreBoat
`,
  };
};

export default {
  getPaymentSuccessEmail,
  getPaymentFailureEmail,
  getPaymentReminderEmail,
  getUpgradeEmail,
  getInvoiceEmail,
};
