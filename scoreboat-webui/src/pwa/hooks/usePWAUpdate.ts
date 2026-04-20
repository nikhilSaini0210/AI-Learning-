import { useCallback, useMemo, useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import type { PWAUpdateState } from "../types";
import { PWA_CONFIG, PWA_EVENTS } from "../constants";
import { dispatchPWAEvent } from "../utils";

export const usePWAUpdate = (autoUpdate = false) => {
  const [isUpdating, setIsUpdating] = useState(false);

  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(registration) {
      console.log("[PWA] Service Worker registered:", registration);

      if (registration) {
        const intervalId = setInterval(() => {
          console.log("[PWA] Checking for updates...");
          registration.update().catch((err) => {
            console.error("[PWA] Update check failed:", err);
          });
        }, PWA_CONFIG.UPDATE_CHECK_INTERVAL);

        return () => clearInterval(intervalId);
      }
    },

    onRegisterError(error) {
      console.error("[PWA] Service Worker registration error:", error);
    },

    onNeedRefresh() {
      console.log("[PWA] New content available");
      dispatchPWAEvent(PWA_EVENTS.UPDATE_AVAILABLE);

      if (autoUpdate) {
        console.log("[PWA] Auto-updating...");
        setTimeout(() => {
          updateServiceWorker(true);
        }, 1000);
      }
    },

    onOfflineReady() {
      console.log("[PWA] App ready to work offline");
    },
  });


  const state = useMemo<PWAUpdateState>(
    () => ({
      showPrompt: offlineReady || needRefresh,
      isUpdating,
      offlineReady,
      needRefresh,
    }),
    [offlineReady, needRefresh, isUpdating],
  );

  const update = useCallback(async () => {
    setIsUpdating(true);

    try {
      console.log("[PWA] Updating service worker...");
      await updateServiceWorker(true);
      dispatchPWAEvent(PWA_EVENTS.UPDATE_INSTALLED);
      return { success: true };
    } catch (error) {
      console.error("[PWA] Update failed:", error);
      setIsUpdating(false);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Update failed",
      };
    }
  }, [updateServiceWorker]);

  const closePrompt = useCallback(() => {
    setOfflineReady(false);
    setNeedRefresh(false);
  }, [setOfflineReady, setNeedRefresh]);

  const checkForUpdates = useCallback(async () => {
    if ("serviceWorker" in navigator) {
      try {
        const registration = await navigator.serviceWorker.getRegistration();
        if (registration) {
          console.log("[PWA] Manually checking for updates...");
          await registration.update();
          return { success: true };
        }
        return { success: false, error: "No service worker registered" };
      } catch (error) {
        console.error("[PWA] Manual update check failed:", error);
        return {
          success: false,
          error: error instanceof Error ? error.message : "Check failed",
        };
      }
    }
    return { success: false, error: "Service workers not supported" };
  }, []);

  return {
    ...state,
    update,
    closePrompt,
    checkForUpdates,
  };
};
