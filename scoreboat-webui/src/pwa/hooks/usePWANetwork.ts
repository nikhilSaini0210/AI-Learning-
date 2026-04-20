import { useCallback, useEffect, useState } from "react";
import type { PWANetworkState } from "../types";
import { dispatchPWAEvent, getConnectionQuality } from "../utils";
import { PWA_CONFIG, PWA_EVENTS } from "../constants";

export const usePWANetwork = () => {
  const [state, setState] = useState<PWANetworkState>(() => ({
    isOnline: navigator.onLine,
    wasOffline: false,
    showToast: false,
    lastCheck: Date.now(),
  }));

  const [connectionQuality, setConnectionQuality] = useState<string>("unknown");

  const handleOnline = useCallback(() => {
    console.log("[PWA] Network: Back online");
    const wasOffline = state.wasOffline;

    setState({
      isOnline: true,
      wasOffline: false,
      showToast: wasOffline,
      lastCheck: Date.now(),
    });

    dispatchPWAEvent(PWA_EVENTS.ONLINE_DETECTED, {
      timestamp: Date.now(),
      wasOffline,
    });

    if (wasOffline) {
      setTimeout(() => {
        setState((prev) => ({ ...prev, showToast: false }));
      }, PWA_CONFIG.ONLINE_TOAST_DURATION);
    }
  }, [state.wasOffline]);

  const handleOffline = useCallback(() => {
    console.log("[PWA] Network: Gone offline");

    setState((prev) => ({
      ...prev,
      isOnline: false,
      wasOffline: true,
      showToast: true,
      lastCheck: Date.now(),
    }));

    dispatchPWAEvent(PWA_EVENTS.OFFLINE_DETECTED, {
      timestamp: Date.now(),
    });
  }, []);

  useEffect(() => {
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    const intervalId = setInterval(() => {
      const currentStatus = navigator.onLine;

      if (currentStatus !== state.isOnline) {
        console.log(
          `[PWA] Network status changed: ${currentStatus ? "online" : "offline"}`,
        );

        if (currentStatus) {
          handleOnline();
        } else {
          handleOffline();
        }
      }

      setState((prev) => ({ ...prev, lastCheck: Date.now() }));
    }, PWA_CONFIG.OFFLINE_CHECK_INTERVAL);

    const checkQuality = () => {
      const quality = getConnectionQuality();
      setConnectionQuality(quality);
    };

    checkQuality();
    const qualityInterval = setInterval(checkQuality, 30000);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      clearInterval(intervalId);
      clearInterval(qualityInterval);
    };
  }, [handleOnline, handleOffline, state.isOnline]);

  const hideToast = useCallback(() => {
    setState((prev) => ({ ...prev, showToast: false }));
  }, []);

  const checkNetwork = useCallback(async () => {
    try {
      // Try to fetch a small resource to verify connectivity
      const response = await fetch("/favicon.ico", {
        method: "HEAD",
        cache: "no-cache",
      });

      const isOnline = response.ok;

      setState((prev) => ({
        ...prev,
        isOnline,
        lastCheck: Date.now(),
      }));

      return { success: true, isOnline };
    } catch (error) {
      console.error("[PWA] Network check failed:", error);

      setState((prev) => ({
        ...prev,
        isOnline: false,
        lastCheck: Date.now(),
      }));

      return { success: false, isOnline: false };
    }
  }, []);

  return {
    ...state,
    hideToast,
    checkNetwork,
    connectionQuality,
  };
};
