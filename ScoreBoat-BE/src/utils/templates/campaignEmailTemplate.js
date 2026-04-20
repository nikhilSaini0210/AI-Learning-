export const campaignEmailTemplate = ({ magicLoginUrl, supportEmail }) => {
  const support = supportEmail || "admin@scoreboat.com";

  return {
    subject: "Your ScoreBoat Account is Ready 🎉",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
        <style>
          body {
            margin: 0;
            padding: 0;
            background: #f8fafc;
            font-family: 'Segoe UI', Arial, sans-serif;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 24px rgba(0,0,0,0.08);
          }
          .header {
            background: linear-gradient(135deg,#4f46e5 0%,#7c3aed 100%);
            padding: 32px;
            text-align: center;
            color: #ffffff;
          }
          .header h1 {
            margin: 0;
            font-size: 28px;
          }
          .header p {
            margin: 4px 0 0;
            font-size: 12px;
            color: #c4b5fd;
            letter-spacing: 1.5px;
          }
          .content {
            padding: 36px;
          }
          .title {
            font-size: 24px;
            font-weight: 700;
            color: #1e293b;
          }
          .text {
            font-size: 15px;
            color: #475569;
            line-height: 1.7;
            margin: 10px 0 20px;
          }
          .alert {
            background: #fef3c7;
            border-left: 4px solid #f59e0b;
            padding: 14px;
            border-radius: 6px;
            font-size: 14px;
            color: #92400e;
            margin-bottom: 20px;
          }
          .features {
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            overflow: hidden;
            margin-bottom: 25px;
          }
          .feature-row {
            display: flex;
          }
          .feature {
            flex: 1;
            text-align: center;
            padding: 16px;
            border-right: 1px solid #e2e8f0;
          }
          .feature:last-child {
            border-right: none;
          }
          .feature-title {
            font-weight: 600;
            color: #1e293b;
          }
          .feature-sub {
            font-size: 12px;
            color: #64748b;
          }
          .button {
            display: inline-block;
            background: linear-gradient(135deg,#4f46e5,#7c3aed);
            color: #ffffff;
            font-size: 16px;
            font-weight: 700;
            padding: 14px 40px;
            border-radius: 8px;
            text-decoration: none;
            margin: 20px 0;
          }
          .steps {
            background: #f8fafc;
            padding: 20px;
            border-radius: 8px;
            font-size: 13px;
          }
          .footer {
            background: #f1f5f9;
            padding: 20px;
            text-align: center;
            font-size: 12px;
            color: #64748b;
          }
          a {
            color: #4f46e5;
            text-decoration: none;
          }
        </style>
      </head>

      <body>
        <div class="container">

          <div class="header">
            <h1>ScoreBoat</h1>
            <p>INDIA'S EXAM PREP PLATFORM</p>
          </div>

          <div class="content">

            <div class="title">
              Your ScoreBoat account is ready! 🎉
            </div>

            <div class="text">
              Welcome to <strong>India's best online competitive exam preparation platform</strong> —
              trusted by thousands of aspirants preparing for SSC, UPSC, Banking, Railways, and more.
            </div>

            <div class="alert">
              ⏳ <strong>Your access is live right now.</strong>  
              Every day you wait is a day your competition gets ahead.
            </div>

            <div class="features">
              <div class="feature-row">
                <div class="feature">
                  📚
                  <div class="feature-title">10,000+</div>
                  <div class="feature-sub">Practice Questions</div>
                </div>
                <div class="feature">
                  🎯
                  <div class="feature-title">Mock Tests</div>
                  <div class="feature-sub">Real Exam Pattern</div>
                </div>
                <div class="feature">
                  ⚡
                  <div class="feature-title">AI Flashcards</div>
                  <div class="feature-sub">Smart Revision</div>
                </div>
              </div>
            </div>

            <center>
              <a href="${magicLoginUrl}" target="_blank" class="button">
                Start Preparing Now →
              </a>
            </center>

            <div class="text" style="text-align:center;font-size:12px;color:#94a3b8">
              One click login. No password needed. Link valid for 30 days.
            </div>

            <div class="steps">
              <strong>Here's what to do next:</strong>
              <ul>
                <li>Click the button above to login instantly</li>
                <li>Set your password to secure your account</li>
                <li>Start a mock test and check your level</li>
              </ul>
            </div>

            <div class="text">
              Need help? Contact us at
              <a href="mailto:${support}">${support}</a>
            </div>

            <div class="text">
              Regards,<br/>
              <strong>ScoreBoat Team</strong>
            </div>

          </div>

          <div class="footer">
            <p>© 2026 ScoreBoat</p>
            <p>This is an automated email. Please do not reply.</p>
          </div>

        </div>
      </body>
      </html>
    `,
    text: `
YOUR SCOREBOAT ACCOUNT IS READY 🎉

Welcome to ScoreBoat – India's exam prep platform.

Your access is live right now. Start preparing immediately.

Login here:
${magicLoginUrl}

WHAT TO DO NEXT:
- Login instantly using the link
- Set your password
- Start your first mock test

Need help? Contact: ${support}

© 2026 ScoreBoat
    `,
  };
};
