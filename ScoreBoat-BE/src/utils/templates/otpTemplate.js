export const resetPasswordOtp = ({ otp, expiryMinutes, supportEmail }) => {
  const support = supportEmail || "admin@scoreboat.com";

  return {
    subject: "Password Reset Verification Code",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
        <style>
          body {
            font-family: Arial, sans-serif;
            background-color: #f4f6f8;
            padding: 20px;
            color: #333;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            border: 1px solid #e5e7eb;
          }
          .header {
            background: linear-gradient(90deg, #2563eb, #7c3aed);
            color: #ffffff;
            padding: 20px;
            text-align: center;
          }
          .content {
            padding: 30px;
          }
          .otp-box {
            margin: 20px 0;
            padding: 15px;
            background: #f9fafb;
            border: 1px dashed #2563eb;
            text-align: center;
            font-size: 28px;
            font-weight: bold;
            letter-spacing: 6px;
            border-radius: 6px;
          }
          .warning {
            background: #fff3cd;
            border-left: 4px solid #f59e0b;
            padding: 15px;
            margin: 20px 0;
            font-size: 14px;
          }
          .footer {
            background: #f3f4f6;
            padding: 15px;
            text-align: center;
            font-size: 12px;
            color: #6b7280;
          }
          a {
            color: #2563eb;
            text-decoration: none;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>🔐 Reset Your Password</h2>
          </div>

          <div class="content">
            <p>You requested to reset your password. Use the verification code below to continue.</p>

            <div class="otp-box">${otp}</div>

            <p>This code will expire in <strong>${expiryMinutes} minutes</strong>.</p>

            <div class="warning">
              <strong>⚠️ Security Notice:</strong>
              <ul>
                <li>Do not share this code with anyone</li>
                <li>ScoreBoat will never ask for this code</li>
                <li>If you didn’t request this, ignore this email</li>
              </ul>
            </div>

            <p>
              Need help? Contact us at
              <a href="mailto:${support}">${support}</a>
            </p>

            <p>Regards,<br /><strong>ScoreBoat Team</strong></p>
          </div>

          <div class="footer">
            <p>This is an automated email. Please do not reply.</p>
            <p>&copy; 2026 ScoreBoat. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
RESET YOUR PASSWORD

Use the verification code below to reset your password:

${otp}

This code will expire in ${expiryMinutes} minutes.

SECURITY NOTICE:
- Do not share this code with anyone
- ScoreBoat will never ask for this code
- If you didn’t request this, ignore this email

Need help? Contact: ${support}

© 2026 ScoreBoat
    `,
  };
};

export const loginOtp = ({ otp, expiryMinutes, supportEmail }) => {
  const support = supportEmail || "admin@scoreboat.com";

  return {
    subject: "Your ScoreBoat Login Verification Code",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
        <style>
          body {
            font-family: Arial, sans-serif;
            background-color: #f4f6f8;
            padding: 20px;
            color: #333;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            border: 1px solid #e5e7eb;
          }
          .header {
            background: linear-gradient(90deg, #2563eb, #7c3aed);
            color: #ffffff;
            padding: 20px;
            text-align: center;
          }
          .content {
            padding: 30px;
          }
          .otp-box {
            margin: 20px 0;
            padding: 15px;
            background: #f9fafb;
            border: 1px dashed #2563eb;
            text-align: center;
            font-size: 28px;
            font-weight: bold;
            letter-spacing: 6px;
            border-radius: 6px;
          }
          .warning {
            background: #fff3cd;
            border-left: 4px solid #f59e0b;
            padding: 15px;
            margin: 20px 0;
            font-size: 14px;
          }
          .footer {
            background: #f3f4f6;
            padding: 15px;
            text-align: center;
            font-size: 12px;
            color: #6b7280;
          }
          a {
            color: #2563eb;
            text-decoration: none;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>🔐 Login Verification</h2>
          </div>

          <div class="content">
            <p>We noticed a login attempt on your ScoreBoat account.</p>

            <p>Use the verification code below to sign in:</p>

            <div class="otp-box">${otp}</div>

            <p>This code will expire in <strong>${expiryMinutes} minutes</strong>.</p>

            <div class="warning">
              <strong>⚠️ Security Notice:</strong>
              <ul>
                <li>Do not share this code with anyone</li>
                <li>ScoreBoat will never ask for this code</li>
                <li>If you didn’t try to sign in, ignore this email</li>
              </ul>
            </div>

            <p>
              Need help? Contact us at
              <a href="mailto:${support}">${support}</a>
            </p>

            <p>Regards,<br /><strong>ScoreBoat Team</strong></p>
          </div>

          <div class="footer">
            <p>This is an automated email. Please do not reply.</p>
            <p>&copy; 2026 ScoreBoat. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
LOGIN VERIFICATION CODE

Use the code below to sign in to your ScoreBoat account:

${otp}

This code will expire in ${expiryMinutes} minutes.

SECURITY NOTICE:
- Do not share this code with anyone
- ScoreBoat will never ask for this code
- If you didn’t try to sign in, ignore this email

Need help? Contact: ${support}

© 2026 ScoreBoat
    `,
  };
};

export const emailOtpVerification = ({ otp, expiryMinutes = 10, supportEmail }) => {
  const support = supportEmail || "admin@scoreboat.com";

  return {
    subject: "Your ScoreBoat Verification Code (OTP)",

    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
</head>

<body style="margin:0;padding:20px;background:#f4f6f8;font-family:Arial,sans-serif;color:#333;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:8px;overflow:hidden;border:1px solid #e5e7eb;">

    <!-- Header -->
    <div style="background:linear-gradient(90deg,#2563eb,#7c3aed);color:#fff;padding:20px;text-align:center;">
      <h2 style="margin:0;">📧 Email Verification</h2>
    </div>

    <!-- Content -->
    <div style="padding:30px;">
      <p>Thanks for using <strong>ScoreBoat</strong>!</p>

      <p>
        Use the verification code below to confirm your email address.
        This code will expire in <strong>${expiryMinutes} minutes</strong>.
      </p>

      <!-- OTP BOX -->
      <div style="text-align:center;margin:30px 0;">
        <div style="
          display:inline-block;
          font-size:28px;
          letter-spacing:8px;
          font-weight:bold;
          background:#f1f5f9;
          padding:16px 28px;
          border-radius:8px;
          border:1px dashed #2563eb;
          color:#111827;
        ">
          ${otp}
        </div>
      </div>

      <div style="
        background:#fff3cd;
        border-left:4px solid #f59e0b;
        padding:15px;
        margin:20px 0;
        font-size:14px;
      ">
        <strong>⚠️ Important:</strong>
        <ul style="margin:10px 0 0 18px;padding:0;">
          <li>Never share this code with anyone</li>
          <li>ScoreBoat will never ask for your OTP</li>
          <li>If you didn’t request this, ignore this email</li>
        </ul>
      </div>

      <p>
        Need help? Contact us at
        <a href="mailto:${support}" style="color:#2563eb;text-decoration:none;">
          ${support}
        </a>
      </p>

      <p>Regards,<br/><strong>ScoreBoat Team</strong></p>
    </div>

    <!-- Footer -->
    <div style="background:#f3f4f6;padding:15px;text-align:center;font-size:12px;color:#6b7280;">
      <p style="margin:5px 0;">This is an automated email. Please do not reply.</p>
      <p style="margin:5px 0;">© 2026 ScoreBoat. All rights reserved.</p>
    </div>

  </div>
</body>
</html>
`,

    text: `
SCOREBOAT EMAIL VERIFICATION

Your verification code (OTP):

${otp}

This code expires in ${expiryMinutes} minutes.

IMPORTANT:
- Never share this OTP with anyone
- ScoreBoat will never ask for your code
- If you didn’t request this, ignore this email

Need help? Contact: ${support}

© 2026 ScoreBoat
`,
  };
}; 
