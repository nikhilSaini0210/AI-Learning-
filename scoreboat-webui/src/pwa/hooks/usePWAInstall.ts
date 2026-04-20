import { useCallback, useEffect, useState } from "react";
import type { BeforeInstallPromptEvent, PWAInstallState } from "../types";
import {
  canShowInstallPrompt,
  dispatchPWAEvent,
  isAppInstalled,
  saveInstallDismissal,
} from "../utils";
import { PWA_CONFIG, PWA_EVENTS } from "../constants";

export const usePWAInstall = () => {
  const [state, setState] = useState<PWAInstallState>({
    deferredPrompt: null,
    showPrompt: false,
    isInstalled: isAppInstalled(),
    dismissCount: 0,
  });

  useEffect(() => {
    if (state.isInstalled) {
      console.log("[PWA] App is already installed");
    }
  }, [state.isInstalled]);

  useEffect(() => {
    if (state.isInstalled) return;

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();

      console.log("[PWA] Install prompt event captured");

      const promptEvent = e as BeforeInstallPromptEvent;
      setState((prev) => ({ ...prev, deferredPrompt: promptEvent }));

      setTimeout(() => {
        if (canShowInstallPrompt()) {
          setState((prev) => ({ ...prev, showPrompt: true }));
          dispatchPWAEvent(PWA_EVENTS.INSTALL_PROMPT_SHOWN);
        }
      }, PWA_CONFIG.SHOW_INSTALL_DELAY);
    };

    const handleAppInstalled = () => {
      console.log("[PWA] App was installed");
      setState((prev) => ({
        ...prev,
        isInstalled: true,
        showPrompt: false,
        deferredPrompt: null,
      }));
      dispatchPWAEvent(PWA_EVENTS.INSTALL_ACCEPTED);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, [state.isInstalled]);

  const install = useCallback(async () => {
    if (!state.deferredPrompt) {
      console.warn("[PWA] No deferred prompt available");
      return { success: false, error: "No install prompt available" };
    }

    try {
      console.log("[PWA] Showing install prompt");
      await state.deferredPrompt.prompt();

      const { outcome } = await state.deferredPrompt.userChoice;
      console.log(`[PWA] User response: ${outcome}`);

      if (outcome === "accepted") {
        setState((prev) => ({
          ...prev,
          isInstalled: true,
          showPrompt: false,
          deferredPrompt: null,
        }));
        dispatchPWAEvent(PWA_EVENTS.INSTALL_ACCEPTED);
        return { success: true, outcome };
      } else {
        setState((prev) => ({
          ...prev,
          showPrompt: false,
          deferredPrompt: null,
        }));
        saveInstallDismissal();
        dispatchPWAEvent(PWA_EVENTS.INSTALL_DISMISSED);
        return { success: false, outcome };
      }
    } catch (error) {
      console.error("[PWA] Install error:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }, [state.deferredPrompt]);

  const dismiss = useCallback(() => {
    saveInstallDismissal();
    setState((prev) => ({ ...prev, showPrompt: false }));
    dispatchPWAEvent(PWA_EVENTS.INSTALL_DISMISSED);
  }, []);

  const showInstallPrompt = useCallback(() => {
    if (state.deferredPrompt && canShowInstallPrompt()) {
      setState((prev) => ({ ...prev, showPrompt: true }));
    }
  }, [state.deferredPrompt]);

  return {
    ...state,
    install,
    dismiss,
    showInstallPrompt,
    canInstall: !!state.deferredPrompt && !state.isInstalled,
  };
};
