import { type FC } from "react";
import { RefreshCw, X } from "lucide-react";
import { usePWAUpdate } from "./hooks/usePWAUpdate";

interface PWAUpdatePromptProps {
  autoUpdate?: boolean;
  className?: string;
}

const PWAUpdatePrompt: FC<PWAUpdatePromptProps> = ({
  autoUpdate = false,
  className = "",
}) => {
  const {
    showPrompt,
    isUpdating,
    offlineReady,
    needRefresh,
    update,
    closePrompt,
  } = usePWAUpdate(autoUpdate);

  if (!showPrompt) return null;

  const accent = offlineReady
    ? "text-emerald-600 dark:text-emerald-400"
    : "text-blue-600 dark:text-blue-400";

  const iconBg = offlineReady
    ? "bg-emerald-100 dark:bg-emerald-500/20"
    : "bg-blue-100 dark:bg-blue-500/20";

  return (
    <div
      className={`
        fixed z-50
        left-1/2 -translate-x-1/2
        bottom-4 sm:bottom-auto
        sm:right-6 sm:left-auto sm:translate-x-0
        sm:top-6
        w-[calc(100%-2rem)] sm:w-auto
        max-w-md
        rounded-2xl
        border border-slate-200 dark:border-slate-700
        bg-white dark:bg-slate-900
        shadow-2xl
        p-4 sm:p-5
        animate-slide-up sm:animate-slide-down
        ${className}
      `}
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="flex items-start gap-3">
        <div className="shrink-0">
          <div className={`p-2 rounded-full ${iconBg}`}>
            <RefreshCw
              className={`w-5 h-5 ${accent} ${
                isUpdating ? "animate-spin" : ""
              }`}
            />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {offlineReady ? "Ready for offline use" : "Update available"}
          </h3>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            {offlineReady
              ? "You can now use this app offline. All features are cached and ready."
              : "A new version is available with improvements and bug fixes. Update now for the best experience."}
          </p>
        </div>

        <button
          onClick={closePrompt}
          className="
            shrink-0 rounded-md p-1
            text-slate-400 hover:text-slate-900
            dark:text-slate-500 dark:hover:text-slate-100
            focus:outline-none focus:ring-2 focus:ring-blue-500
          "
          aria-label="Close notification"
          disabled={isUpdating}
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {needRefresh && (
        <div className="mt-4 flex gap-2">
          <button
            onClick={update}
            disabled={isUpdating}
            className="
              flex-1 inline-flex items-center justify-center gap-2
              rounded-lg px-4 py-2.5
              bg-blue-600 hover:bg-blue-700
              text-white text-sm font-semibold
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-colors
              focus:outline-none focus:ring-2 focus:ring-blue-500
            "
          >
            {isUpdating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Updating…
              </>
            ) : (
              "Update Now"
            )}
          </button>
          <button
            onClick={closePrompt}
            disabled={isUpdating}
            className="
              rounded-lg px-4 py-2.5
              bg-slate-100 hover:bg-slate-200
              dark:bg-slate-800 dark:hover:bg-slate-700
              text-slate-700 dark:text-slate-200
              text-sm font-medium
              disabled:opacity-50
              transition-colors
              focus:outline-none focus:ring-2 focus:ring-blue-500
            "
          >
            Later
          </button>
        </div>
      )}

      {offlineReady && !needRefresh && (
        <div className="mt-4">
          <button
            onClick={closePrompt}
            className="
              w-full rounded-lg px-4 py-2.5
              bg-emerald-600 hover:bg-emerald-700
              text-white text-sm font-semibold
              transition-colors
              focus:outline-none focus:ring-2 focus:ring-emerald-500
            "
          >
            Got it!
          </button>
        </div>
      )}
    </div>
  );
};

export default PWAUpdatePrompt;
