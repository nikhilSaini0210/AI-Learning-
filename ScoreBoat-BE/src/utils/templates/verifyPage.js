const escapeHtml = (unsafe) => {
  if (!unsafe && unsafe !== 0) return "";
  return String(unsafe)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
};

export const renderHtmlPage = ({
  title,
  message,
  success = false,
  redirectUrl = "/",
  redirectDelayMs = 500,
  appUrl = "",
}) => {
  const safeTitle = escapeHtml(title);
  const safeMessage = escapeHtml(message);
  const safeRedirectUrl = escapeHtml(redirectUrl);
  const safeAppUrl = escapeHtml(appUrl || "");

  const hasAppUrl = !!appUrl;
  const color = success ? "#0b8a3e" : "#b00020";
  const btnText = success ? "Verified" : "Close";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeTitle}</title>
  <style>
    body{font-family:Arial,Helvetica,sans-serif;background:#f7f9fc;margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center}
    .card{background:#fff;padding:28px;border-radius:8px;box-shadow:0 8px 24px rgba(20,30,70,0.06);width:460px;max-width:92%;text-align:center}
    .title{font-size:20px;margin:0 0 8px;color:#111}
    .message{font-size:15px;color:${color};margin:12px 0}
    .btn{display:inline-block;padding:10px 18px;border-radius:6px;border:none;background:${color};color:#fff;text-decoration:none;font-weight:600;cursor:pointer}
    .btn.hidden{display:none}
    .footer{font-size:12px;color:#666;margin-top:14px}
  </style>
</head>
<body>
  <div class="card" role="main" aria-live="polite">
    <h1 class="title">${safeTitle}</h1>
    <p class="message">${safeMessage}</p>

    <button id="actionBtn" class="btn">${btnText}</button>

    <div class="footer">
      You will be redirected automatically. If not, <a href="${safeRedirectUrl}">click here</a>.
    </div>
  </div>

 <script>
    (function () {
      const success = ${success ? "true" : "false"};
      const redirectUrl = "${safeRedirectUrl}";
      const redirectDelay = ${Number(redirectDelayMs)};
      const hasAppUrl = ${hasAppUrl ? "true" : "false"};
      const appUrl = "${safeAppUrl}";
      const btn = document.getElementById('actionBtn');

      if (success) {
        btn.classList.add('hidden');

        if (hasAppUrl && appUrl) {
          (function () {
            var openedAt = Date.now();
            var fallbackTimeout = setTimeout(function () {
              if (Date.now() - openedAt < 1500) {
                window.location.href = redirectUrl;
              }
            }, 800);

            window.location.href = appUrl;

            window.addEventListener("pagehide", function () {
              clearTimeout(fallbackTimeout);
            });
            window.addEventListener("visibilitychange", function () {
              if (document.visibilityState === "hidden") {
                clearTimeout(fallbackTimeout);
              }
            });
          })();
        } else {
          setTimeout(function () {
            window.location.href = redirectUrl;
          }, redirectDelay);
        }

        return;
      }
        
      btn.addEventListener('click', function () {
        window.location.href = redirectUrl;
      });
    })();
  </script>
</body>
</html>`;
};
