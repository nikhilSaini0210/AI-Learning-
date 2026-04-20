export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export interface PWAInstallState {
  deferredPrompt: BeforeInstallPromptEvent | null;
  showPrompt: boolean;
  isInstalled: boolean;
  dismissCount: number;
}

export interface PWAUpdateState {
  showPrompt: boolean;
  isUpdating: boolean;
  offlineReady: boolean;
  needRefresh: boolean;
}

export interface PWANetworkState {
  isOnline: boolean;
  wasOffline: boolean;
  showToast: boolean;
  lastCheck: number;
}

export interface PWAConfig {
  enableInstallPrompt?: boolean;
  enableUpdatePrompt?: boolean;
  enableOfflineDetection?: boolean;
  autoUpdate?: boolean;
  installPromptDelay?: number;
}

export type PWAEventCallback = (event: CustomEvent) => void;
