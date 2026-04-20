import { Linking } from 'react-native';
import { useUiStore } from '../store';

export type LinkOptions = {
  fallbackUrl?: string;
  alertOnFailure?: boolean;
  alertTitle?: string;
  alertMessage?: string;
};

const DEFAULT_OPTIONS: LinkOptions = {
  alertOnFailure: true,
  alertTitle: 'Unable to Open Link',
  alertMessage: 'This link could not be opened on your device.',
};

export const openLink = async (
  url: string,
  options: LinkOptions = {},
): Promise<boolean> => {
  const { showToast } = useUiStore.getState();
  const opts = { ...DEFAULT_OPTIONS, options };

  if (!url || typeof url !== 'string') {
    console.warn('[openLink] Invalid URL provided:', url);
    return false;
  }

  const trimmed = url.trim();

  const hasScheme = /^[a-zA-Z][a-zA-Z0-9+\-.]*:\/\//.test(trimmed);
  if (!hasScheme) {
    console.warn('[openLink] URL is missing a scheme:', trimmed);
    if (opts.alertOnFailure) {
      showToast({
        message: opts.alertMessage! ?? opts.alertTitle!,
        type: 'error',
      });
    }
    return false;
  }

  const tryOpen = async (target: string): Promise<boolean> => {
    try {
      const isWebUrl = /^https?:\/\//i.test(target);

      if (isWebUrl) {
        await Linking.openURL(target);
        return true;
      }

      const supported = await Linking.canOpenURL(target);
      if (!supported) return false;
      await Linking.openURL(target);
      return true;
    } catch (error) {
      console.warn('[openLink] Failed to open:', target, error);
      return false;
    }
  };

  const primaryOpened = await tryOpen(trimmed);
  if (primaryOpened) return true;

  if (opts.fallbackUrl) {
    const fallbackOpened = await tryOpen(opts.fallbackUrl.trim());
    if (fallbackOpened) return true;
  }

  console.warn('[openLink] Could not open URL:', trimmed);
  if (opts.alertOnFailure) {
    showToast({
      message: opts.alertMessage! ?? opts.alertTitle!,
      type: 'error',
    });
  }
  return false;
};
