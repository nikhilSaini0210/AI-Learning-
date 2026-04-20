declare module "virtual:pwa-register/react" {
  export type RegisterSWOptions = {
    immediate?: boolean;
    onRegistered?: (
      registration: ServiceWorkerRegistration | undefined,
    ) => void;
    onRegisterError?: (error: Error) => void;
    onNeedRefresh?: () => void;
    onOfflineReady?: () => void;
    scope?: string;
  };

  export function useRegisterSW(options?: RegisterSWOptions): {
    offlineReady: [
      boolean,
      (value: boolean | ((prev: boolean) => boolean)) => void,
    ];
    needRefresh: [
      boolean,
      (value: boolean | ((prev: boolean) => boolean)) => void,
    ];
    updateServiceWorker: (reloadPage?: boolean) => Promise<boolean>;
    registration?: ServiceWorkerRegistration | undefined;
  };

  export function registerSW(options?: RegisterSWOptions): Promise<void>;
}
