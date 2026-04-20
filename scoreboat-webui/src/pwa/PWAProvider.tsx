import { type FC, type PropsWithChildren } from "react";
import PWAUpdatePrompt from "./PWAUpdatePrompt";
import PWAInstallPrompt from "./PWAInstallPrompt";
import PWANetworkStatus from "./PWANetworkStatus";
import { useIsSmallScreen } from "./hooks/useIsSmallScreen";

interface PWAProviderProps extends PropsWithChildren {
  // Update prompt settings
  enableUpdatePrompt?: boolean;
  autoUpdate?: boolean;

  // Install prompt settings
  enableInstallPrompt?: boolean;
  installTitle?: string;
  installDescription?: string;

  // Network status settings
  enableNetworkStatus?: boolean;
  showPersistentOffline?: boolean;

  // Custom class names
  updatePromptClassName?: string;
  installPromptClassName?: string;
  networkStatusClassName?: string;
}

export const PWAProvider: FC<PWAProviderProps> = ({
  children,
  enableUpdatePrompt = true,
  autoUpdate = false,
  enableInstallPrompt = true,
  installTitle,
  installDescription,
  enableNetworkStatus = true,
  showPersistentOffline = true,
  updatePromptClassName,
  installPromptClassName,
  networkStatusClassName,
}) => {
  const isSmallScreen = useIsSmallScreen();

  return (
    <>
      {children}

      {isSmallScreen && (
        <>
          {enableUpdatePrompt && (
            <PWAUpdatePrompt
              autoUpdate={autoUpdate}
              className={updatePromptClassName}
            />
          )}

          {enableInstallPrompt && (
            <PWAInstallPrompt
              title={installTitle}
              description={installDescription}
              className={installPromptClassName}
            />
          )}

          {enableNetworkStatus && (
            <PWANetworkStatus
              showPersistentOffline={showPersistentOffline}
              className={networkStatusClassName}
            />
          )}
        </>
      )}
    </>
  );
};
