import config from "../../config/index.js";

const blockTemplates = {
  temporaryUnblock: (username, email, tempPassword) => ({
    subject: "Your Account Has Been Unblocked",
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
            background-color: #4CAF50;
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
            background-color: white;
            padding: 20px;
            border-left: 4px solid #4CAF50;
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
            border-left: 4px solid #ffc107;
            padding: 15px;
            margin: 20px 0;
          }
          .button {
            display: inline-block;
            padding: 12px 30px;
            background-color: #4CAF50;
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
          <h1>✅ Account Unblocked</h1>
        </div>
        <div class="content">
          <p>Hello <strong>${username}</strong>,</p>
          
          <p>Good news! Your account has been unblocked and you can now access our services again.</p>
          
          <div class="warning">
            <strong>⚠️ Security Notice:</strong> For your security, we've generated a temporary password for your account. Please use this to log in and immediately change your password.
          </div>
          
          <div class="credentials">
            <h3>Your Login Credentials:</h3>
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
            <li>This temporary password is valid for 24 hours</li>
            <li>You must change your password after logging in</li>
            <li>Do not share this password with anyone</li>
            <li>If you didn't request this unblock, please contact support immediately</li>
          </ul>
          
          <center>
            <a href="${config.frontendBaseUrl}/login" class="button">Login to Your Account</a>
          </center>
          
          <p>If you have any questions or concerns, please don't hesitate to contact our support team.</p>
          
          <p>Best regards,<br>The Support Team</p>
        </div>
        <div class="footer">
          <p>This is an automated message, please do not reply to this email.</p>
          <p>&copy; 2026 ScoreBoat. All rights reserved.</p>
        </div>
      </body>
      </html>
    `,
    text: `
Hello ${username},

Your account has been unblocked and you can now access our services again.

SECURITY NOTICE: For your security, we've generated a temporary password for your account.

Your Login Credentials:
- Username: ${username}
- Email: ${email}
- Temporary Password: ${tempPassword}

IMPORTANT:
- This temporary password is valid for 24 hours
- You must change your password after logging in
- Do not share this password with anyone
- If you didn't request this unblock, please contact support immediately

Login here: ${config.frontendBaseUrl}/login

Best regards,
The Support Team
    `,
  }),

  permanentUnblock: (username, email, tempPassword) => ({
    subject: "Your Account Has Been Reinstated",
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
            background-color: #2196F3;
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
            background-color: white;
            padding: 20px;
            border-left: 4px solid #2196F3;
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
            border-left: 4px solid #ffc107;
            padding: 15px;
            margin: 20px 0;
          }
          .button {
            display: inline-block;
            padding: 12px 30px;
            background-color: #2196F3;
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
          <h1>🎉 Account Reinstated</h1>
        </div>
        <div class="content">
          <p>Hello <strong>${username}</strong>,</p>
          
          <p>We're pleased to inform you that your permanently blocked account has been reinstated. You now have full access to our services again.</p>
          
          <div class="warning">
            <strong>⚠️ Security Notice:</strong> For your security, we've generated a new temporary password for your account. Please use this to log in and immediately change your password.
          </div>
          
          <div class="credentials">
            <h3>Your Login Credentials:</h3>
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
            <li>This temporary password is valid for 24 hours</li>
            <li>You must change your password immediately after logging in</li>
            <li>Please review our Terms of Service to ensure compliance</li>
            <li>Do not share this password with anyone</li>
            <li>If you didn't request this reinstatement, please contact support immediately</li>
          </ul>
          
          <center>
            <a href="${config.frontendBaseUrl}/login" class="button">Login to Your Account</a>
          </center>
          
          <p>We appreciate your cooperation and look forward to serving you again.</p>
          
          <p>Best regards,<br>The Support Team</p>
        </div>
        <div class="footer">
          <p>This is an automated message, please do not reply to this email.</p>
          <p>&copy; 2026 ScoreBoat. All rights reserved.</p>
        </div>
      </body>
      </html>
    `,
    text: `
Hello ${username},

Your permanently blocked account has been reinstated. You now have full access to our services again.

SECURITY NOTICE: For your security, we've generated a new temporary password for your account.

Your Login Credentials:
- Username: ${username}
- Email: ${email}
- Temporary Password: ${tempPassword}

IMPORTANT:
- This temporary password is valid for 24 hours
- You must change your password immediately after logging in
- Please review our Terms of Service to ensure compliance
- Do not share this password with anyone
- If you didn't request this reinstatement, please contact support immediately

Login here: ${config.frontendBaseUrl}/login

Best regards,
The Support Team
    `,
  }),
};


export default blockTemplates;
