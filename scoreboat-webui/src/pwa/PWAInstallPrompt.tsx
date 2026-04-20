import { type FC } from "react";
import { Download, X, Smartphone } from "lucide-react";
import { usePWAInstall } from "./hooks/usePWAInstall";
import { isMobile, getPlatform } from "./utils";

interface PWAInstallPromptProps {
  className?: string;
  title?: string;
  description?: string;
}

const PWAInstallPrompt: FC<PWAInstallPromptProps> = ({
  className = "",
  title,
  description,
}) => {
  const { showPrompt, isInstalled, install, dismiss, canInstall } =
    usePWAInstall();

  if (!showPrompt || isInstalled || !canInstall) return null;

  const platform = getPlatform();
  const mobile = isMobile();

  const defaultTitle = title || "Install ScoreBoat";
  const defaultDescription =
    description ||
    (mobile
      ? "Add to your home screen for quick access and offline use!"
      : "Install this app for quick access and a better experience!");

  return (
    <div
      className={`
        fixed z-50 w-[calc(100%-1.5rem)]
        left-1/2 -translate-x-1/2
        bottom-4 sm:bottom-auto sm:top-6
        sm:max-w-md
        rounded-2xl
        bg-white dark:bg-slate-900
        border border-slate-200 dark:border-slate-700
        shadow-2xl
        p-4 sm:p-5
        animate-slide-up sm:animate-slide-down
        ${className}
      `}
      role="dialog"
      aria-labelledby="install-prompt-title"
      aria-describedby="install-prompt-description"
    >
      <div className="flex items-start gap-3">
        <div className="shrink-0">
          <div className="p-2 rounded-full bg-blue-600 dark:bg-blue-500 text-white">
            {mobile ? (
              <Smartphone className="w-5 h-5" />
            ) : (
              <Download className="w-5 h-5" />
            )}
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <h3
            id="install-prompt-title"
            className="text-sm font-semibold text-slate-900 dark:text-slate-100"
          >
            {defaultTitle}
          </h3>
          <p
            id="install-prompt-description"
            className="mt-1 text-xs text-slate-600 dark:text-slate-400"
          >
            {defaultDescription}
          </p>

          <ul className="mt-3 space-y-1">
            {[
              "Works offline",
              mobile ? "Quick home screen access" : "Faster launch times",
              "Auto-updates in background",
            ].map((item) => (
              <li
                key={item}
                className="text-xs flex items-center gap-2 text-slate-600 dark:text-slate-400"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <button
          onClick={dismiss}
          className="
            shrink-0 rounded-md p-1
            text-slate-500 hover:text-slate-900
            dark:text-slate-400 dark:hover:text-slate-100
            focus:outline-none focus:ring-2 focus:ring-blue-500
          "
          aria-label="Close install prompt"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          onClick={install}
          className="
            flex-1 inline-flex items-center justify-center gap-2
            rounded-lg px-4 py-2.5
            bg-blue-600 hover:bg-blue-700
            text-white text-sm font-semibold
            transition-all
            focus:outline-none focus:ring-2 focus:ring-blue-500
          "
        >
          <span className="flex items-center justify-center gap-2">
            {mobile ? (
              <Smartphone className="w-4 h-4" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            Install Now
          </span>
        </button>
        <button
          onClick={dismiss}
          className="
            rounded-lg px-4 py-2.5
            text-sm font-medium
            bg-slate-100 hover:bg-slate-200
            dark:bg-slate-800 dark:hover:bg-slate-700
            text-slate-700 dark:text-slate-200
            transition-colors
            focus:outline-none focus:ring-2 focus:ring-blue-500
          "
        >
          Not Now
        </button>
      </div>

      {platform === "ios" && (
        <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700">
          <p className="text-xs text-center text-slate-500 dark:text-slate-400">
            💡 On iOS: Tap <strong>Share</strong> →{" "}
            <strong>Add to Home Screen</strong>
          </p>
        </div>
      )}
    </div>
  );
};

export default PWAInstallPrompt;
