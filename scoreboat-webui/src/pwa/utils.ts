import { PWA_CONFIG, STORAGE_KEYS } from "./constants";

export const isAppInstalled = (): boolean => {
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches;

  const isIosStandalone = (
    window.navigator as Navigator & { standalone?: boolean }
  ).standalone;

  const isAndroidApp = document.referrer.includes("android-app://");

  return isStandalone || !!isIosStandalone || isAndroidApp;
};

export const canShowInstallPrompt = (): boolean => {
  try {
    const dismissedUntil = localStorage.getItem(STORAGE_KEYS.INSTALL_DISMISSED);
    const dismissCount = parseInt(
      localStorage.getItem(STORAGE_KEYS.INSTALL_DISMISSED_COUNT) || "0",
    );

    if (dismissCount >= PWA_CONFIG.MAX_DISMISS_COUNT) {
      console.log(
        `[PWA] Install prompt permanently dismissed (${dismissCount}/${PWA_CONFIG.MAX_DISMISS_COUNT})`,
      );
      return false;
    }

    if (dismissedUntil && parseInt(dismissedUntil) > Date.now()) {
      const remainingTime = parseInt(dismissedUntil) - Date.now();
      const remainingDays = Math.ceil(remainingTime / (1000 * 60 * 60 * 24));
      console.log(
        `[PWA] Install prompt dismissed for ${remainingDays} more days`,
      );
      return false;
    }

    return true;
  } catch (error) {
    console.error("[PWA] Error checking install prompt status:", error);
    return true;
  }
};

export const saveInstallDismissal = (): void => {
  try {
    const currentCount = parseInt(
      localStorage.getItem(STORAGE_KEYS.INSTALL_DISMISSED_COUNT) || "0",
    );

    const newCount = currentCount + 1;

    localStorage.setItem(
      STORAGE_KEYS.INSTALL_DISMISSED_COUNT,
      newCount.toString(),
    );

    const dismissedUntil = Date.now() + PWA_CONFIG.INSTALL_DISMISS_DURATION;
    localStorage.setItem(
      STORAGE_KEYS.INSTALL_DISMISSED,
      dismissedUntil.toString(),
    );

    console.log(
      `[PWA] Install prompt dismissed (${newCount}/${PWA_CONFIG.MAX_DISMISS_COUNT})`,
    );
  } catch (error) {
    console.error("[PWA] Error saving install dismissal:", error);
  }
};

export const clearInstallDismissal = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEYS.INSTALL_DISMISSED);
    localStorage.removeItem(STORAGE_KEYS.INSTALL_DISMISSED_COUNT);
    console.log("[PWA] Install dismissal history cleared");
  } catch (error) {
    console.error("[PWA] Error clearing install dismissal:", error);
  }
};

export const isPWASupported = (): boolean => {
  return "serviceWorker" in navigator && "BeforeInstallPromptEvent" in window;
};

export const getPlatform = (): string => {
  const userAgent = navigator.userAgent.toLowerCase();

  if (/iphone|ipad|ipod/.test(userAgent)) {
    return "ios";
  }

  if (/android/.test(userAgent)) {
    return "android";
  }

  if (/win/.test(userAgent)) {
    return "windows";
  }

  if (/mac/.test(userAgent)) {
    return "macos";
  }

  if (/linux/.test(userAgent)) {
    return "linux";
  }

  return "unknown";
};

export const isMobile = (): boolean => {
  const platform = getPlatform();
  return platform === "ios" || platform === "android";
};

export const dispatchPWAEvent = (eventName: string, detail?: unknown): void => {
  try {
    const event = new CustomEvent(eventName, { detail });
    window.dispatchEvent(event);
  } catch (error) {
    console.error(`[PWA] Error dispatching event ${eventName}:`, error);
  }
};

export const saveToStorage = (key: string, value: string): boolean => {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (error) {
    console.error(`[PWA] Error saving to storage (${key}):`, error);
    return false;
  }
};

export const getFromStorage = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    console.error(`[PWA] Error reading from storage (${key}):`, error);
    return null;
  }
};

export const removeFromStorage = (key: string): boolean => {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`[PWA] Error removing from storage (${key}):`, error);
    return false;
  }
};

export const getConnectionQuality = ():
  | "5g"
  | "4g"
  | "3g"
  | "2g"
  | "slow-2g"
  | "unknown" => {
  const connection = (
    navigator as Navigator & {
      connection?: { effectiveType?: string };
    }
  ).connection;

  if (connection?.effectiveType) {
    return connection.effectiveType as "5g" | "4g" | "3g" | "2g" | "slow-2g";
  }
  return "unknown";
};

export const formatBytes = (bytes: number): string => {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
};
