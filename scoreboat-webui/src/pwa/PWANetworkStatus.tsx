import { type FC } from "react";
import { Wifi, WifiOff, X, Signal } from "lucide-react";
import { usePWANetwork } from "./hooks/usePWANetwork";

interface PWANetworkStatusProps {
  showPersistentOffline?: boolean;
  className?: string;
}

const PWANetworkStatus: FC<PWANetworkStatusProps> = ({
  showPersistentOffline = true,
  className = "",
}) => {
  const { isOnline, wasOffline, showToast, hideToast, connectionQuality } =
    usePWANetwork();

  const statusClasses = isOnline
    ? "bg-emerald-600 dark:bg-emerald-500 text-white"
    : "bg-amber-500 dark:bg-amber-600 text-white";

  const renderToast = () => {
    if (!showToast) return null;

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
          shadow-2xl
          p-4
          animate-slide-up sm:animate-slide-down
          ${statusClasses}
          ${className}
        `}
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
      >
        <div className="flex items-center gap-3">
          <div className="shrink-0">
            <div className="p-2 bg-white/20 rounded-full">
              {isOnline ? (
                <Wifi className="w-5 h-5" />
              ) : (
                <WifiOff className="w-5 h-5" />
              )}
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold mb-0.5">
              {isOnline ? "Back online" : "You're offline"}
            </p>
            <p className="text-xs opacity-90">
              {isOnline
                ? wasOffline
                  ? "Connection restored successfully"
                  : "Connected to the internet"
                : "Some features may be limited"}
            </p>
            {isOnline && connectionQuality !== "unknown" && (
              <div className="flex items-center gap-1 mt-1 opacity-80">
                <Signal className="w-3 h-3" />
                <span className="text-xs capitalize">
                  {connectionQuality} connection
                </span>
              </div>
            )}
          </div>

          <button
            onClick={hideToast}
            className="
              shrink-0 rounded-md p-1
              opacity-80 hover:opacity-100
              focus:outline-none focus:ring-2 focus:ring-white
            "
            aria-label="Close notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  const renderPersistentBar = () => {
    if (isOnline || !showPersistentOffline || showToast) return null;

    return (
      <div
        className="
          fixed bottom-0 inset-x-0 z-40
          bg-amber-500 dark:bg-amber-600
          text-white
          px-4 py-2.5
          text-xs
          shadow-lg
        "
        role="alert"
        aria-live="polite"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span className="font-medium">You're currently offline</span>
          <span className="hidden sm:inline opacity-90">
            • Some features may not be available
          </span>
        </div>
      </div>
    );
  };

  return (
    <>
      {renderToast()}
      {renderPersistentBar()}
    </>
  );
};

export default PWANetworkStatus;
