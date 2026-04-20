export const emailVerification = ({ verifyPageUrl, supportEmail }) => {
  const support = supportEmail || "admin@scoreboat.com";

  return {
    subject: "Verify Your Email Address",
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
          .button {
            display: inline-block;
            padding: 12px 24px;
            background-color: #2563eb;
            color: #ffffff;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 600;
            margin: 20px 0;
          }
          .link-box {
            word-break: break-all;
            background: #f9fafb;
            padding: 12px;
            border-radius: 6px;
            font-size: 13px;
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
            <h2>📧 Verify Your Email</h2>
          </div>

          <div class="content">
            <p>Thanks for signing up with <strong>ScoreBoat</strong>!</p>

            <p>
              Please verify your email address by clicking the button below.
              This link will expire in <strong>2 hours</strong>.
            </p>

            <center>
              <a href="${verifyPageUrl}" target="_blank" rel="noopener noreferrer" class="button">
                Verify Email
              </a>
            </center>

            <p>If the button doesn’t work, copy and paste this link into your browser:</p>

            <div class="link-box">
              <a href="${verifyPageUrl}" target="_blank" rel="noopener noreferrer">
                ${verifyPageUrl}
              </a>
            </div>

            <div class="warning">
              <strong>⚠️ Important:</strong>
              <ul>
                <li>This verification link can be used only once</li>
                <li>If you didn’t create an account, you can safely ignore this email</li>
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
VERIFY YOUR EMAIL ADDRESS

Thanks for signing up with ScoreBoat!

Please verify your email by opening the link below.
This link will expire in 2 hours.

${verifyPageUrl}

IMPORTANT:
- This link can be used only once
- If you didn’t create an account, ignore this email

Need help? Contact: ${support}

© 2026 ScoreBoat
    `,
  };
};
