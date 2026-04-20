export const STORAGE_KEYS = {
  INSTALL_DISMISSED: "pwa-install-dismissed",
  INSTALL_DISMISSED_COUNT: "pwa-install-dismissed-count",
  LAST_UPDATE_CHECK: "pwa-last-update-check",
  OFFLINE_QUEUE: "pwa-offline-queue",
} as const;

export const PWA_CONFIG = {
  // Install prompt settings
  INSTALL_DISMISS_DURATION: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
  MAX_DISMISS_COUNT: 3, // Maximum times user can dismiss install prompt
  SHOW_INSTALL_DELAY: 3000, // Delay before showing install prompt (3 seconds)

  // Update check settings
  UPDATE_CHECK_INTERVAL: 60 * 60 * 1000, // Check for updates every hour
  UPDATE_PROMPT_TIMEOUT: 10000, // Auto-hide update prompt after 10 seconds

  // Offline/Online detection
  OFFLINE_CHECK_INTERVAL: 5000, // Check connectivity every 5 seconds
  OFFLINE_TOAST_DURATION: 5000, // Show offline toast for 5 seconds
  ONLINE_TOAST_DURATION: 3000, // Show back online toast for 3 seconds

  // Network retry settings
  MAX_RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second
} as const;


export const PWA_EVENTS = {
  INSTALL_PROMPT_SHOWN: "pwa:install-prompt-shown",
  INSTALL_ACCEPTED: "pwa:install-accepted",
  INSTALL_DISMISSED: "pwa:install-dismissed",
  UPDATE_AVAILABLE: "pwa:update-available",
  UPDATE_INSTALLED: "pwa:update-installed",
  OFFLINE_DETECTED: "pwa:offline-detected",
  ONLINE_DETECTED: "pwa:online-detected",
} as const;
