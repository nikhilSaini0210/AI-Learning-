import config from "../../config/index.js";

export const userCredentials = (username, email, tempPassword) => ({
  subject: "Your ScoreBoat Account Credentials",
  html: `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background: linear-gradient(90deg, #2563eb, #7c3aed);
          color: white;
          padding: 20px;
          text-align: center;
          border-radius: 5px 5px 0 0;
        }
        .content {
          background-color: #f9f9f9;
          padding: 30px;
          border: 1px solid #ddd;
          border-radius: 0 0 5px 5px;
        }
        .credentials {
          background-color: #ffffff;
          padding: 20px;
          border-left: 4px solid #2563eb;
          margin: 20px 0;
        }
        .credential-item {
          margin: 10px 0;
        }
        .credential-label {
          font-weight: bold;
          color: #555;
        }
        .credential-value {
          font-family: 'Courier New', monospace;
          background-color: #f5f5f5;
          padding: 5px 10px;
          border-radius: 3px;
          display: inline-block;
          margin-left: 10px;
        }
        .warning {
          background-color: #fff3cd;
          border-left: 4px solid #f59e0b;
          padding: 15px;
          margin: 20px 0;
        }
        .button {
          display: inline-block;
          padding: 12px 30px;
          background-color: #2563eb;
          color: white;
          text-decoration: none;
          border-radius: 5px;
          margin: 20px 0;
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #ddd;
          color: #777;
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>🎉 Welcome to ScoreBoat</h1>
      </div>

      <div class="content">
        <p>Hello <strong>${username}</strong>,</p>

        <p>Your ScoreBoat account has been created successfully. Below are your login credentials:</p>

        <div class="warning">
          <strong>⚠️ Security Notice:</strong><br />
          We’ve generated a temporary password for you. Please log in and change it immediately.
        </div>

        <div class="credentials">
          <div class="credential-item">
            <span class="credential-label">Username:</span>
            <span class="credential-value">${username}</span>
          </div>
          <div class="credential-item">
            <span class="credential-label">Email:</span>
            <span class="credential-value">${email}</span>
          </div>
          <div class="credential-item">
            <span class="credential-label">Temporary Password:</span>
            <span class="credential-value">${tempPassword}</span>
          </div>
        </div>

        <p><strong>Important:</strong></p>
        <ul>
          <li>This temporary password is valid for <strong>7 days</strong></li>
          <li>You must change your password after logging in</li>
          <li>Do not share this password with anyone</li>
          <li>If you did not request this account, contact support immediately</li>
        </ul>

        <center>
          <a href="${config.frontendBaseUrl}/login" class="button">
            Login to ScoreBoat
          </a>
        </center>

        <p>Regards,<br /><strong>ScoreBoat Team</strong></p>
      </div>

      <div class="footer">
        <p>This is an automated message, please do not reply.</p>
        <p>&copy; 2026 ScoreBoat. All rights reserved.</p>
      </div>
    </body>
    </html>
  `,
  text: `
Hello ${username},

Your ScoreBoat account has been created successfully.

LOGIN CREDENTIALS:
- Username: ${username}
- Email: ${email}
- Temporary Password: ${tempPassword}

IMPORTANT:
- This temporary password is valid for 7 days
- You must change your password after logging in
- Do not share this password with anyone
- If you did not request this account, contact support immediately

Login here: ${config.frontendBaseUrl}/login

Regards,
ScoreBoat Team
  `,
});
