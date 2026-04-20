import { useCallback, useEffect, useRef } from 'react';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import { NetworkStatus, useNetworkStore } from '../store';
import axios from 'axios';

const SLOW_THRESHOLD_MS = 1500;
const RECHECK_INTERVAL_MS = 10000;

function classify(state: NetInfoState): NetworkStatus {
  if (!state.isConnected || state.isConnected === null) return 'offline';

  const { type, details } = state as any;

  if (type === 'cellular') {
    const gen = details?.cellularGeneration;
    if (gen === '2g' || gen === null) return 'slow';
  }

  if (
    type === 'wifi' &&
    details?.strength !== undefined &&
    details.strength < 20
  ) {
    return 'slow';
  }

  return 'online';
}

function getStrength(state: NetInfoState, rtt?: number): number {
  if (!state.isConnected) return 0;

  const { type, details } = state as any;

  if (type === 'wifi') {
    const s = details?.strength ?? 100;
    if (s >= 75) return 4;
    if (s >= 50) return 3;
    if (s >= 25) return 2;
    return 1;
  }

  if (type === 'cellular') {
    const gen = details?.cellularGeneration;
    if (gen === '4g' || gen === '5g') return rtt && rtt < 300 ? 4 : 3;
    if (gen === '3g') return 2;
    return 1;
  }

  if (rtt !== undefined) {
    if (rtt < 300) return 4;
    if (rtt < 700) return 3;
    if (rtt < 1200) return 2;
    return 1;
  }

  return 3;
}

export const useNetworkMonitor = () => {
  const { setStatus, setVisible, setStrength } = useNetworkStore();
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recheckTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const prevStatus = useRef<NetworkStatus>('online');

  const applyStatus = useCallback(
    (next: NetworkStatus, state?: NetInfoState, rtt?: number) => {
      if (state) {
        setStrength(next === 'offline' ? 0 : getStrength(state, rtt));
      }

      if (next === prevStatus.current) return;
      prevStatus.current = next;
      setStatus(next);

      if (hideTimer.current) clearTimeout(hideTimer.current);

      if (next === 'online') {
        setVisible(true);
        hideTimer.current = setTimeout(() => setVisible(false), 3000);
      } else {
        setVisible(true);
      }
    },
    [setStatus, setStrength, setVisible],
  );

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      applyStatus(classify(state), state);
    });
    recheckTimer.current = setInterval(async () => {
      const start = Date.now();
      try {
        await axios.head('https://www.gstatic.com/generate_204', {
          timeout: SLOW_THRESHOLD_MS,
        });
        const rtt = Date.now() - start;
        const state = await NetInfo.fetch();
        if (!state.isConnected) return;
        applyStatus(rtt > SLOW_THRESHOLD_MS ? 'slow' : 'online', state, rtt);
      } catch {
        const state = await NetInfo.fetch();
        applyStatus('offline', state);
      }
    }, RECHECK_INTERVAL_MS);

    return () => {
      unsubscribe();
      if (hideTimer.current) clearTimeout(hideTimer.current);
      if (recheckTimer.current) clearInterval(recheckTimer.current);
    };
  }, [applyStatus]);

  const refreshNet = useCallback(async () => {
    const state = await NetInfo.refresh?.();
    if (state) {
      applyStatus(classify(state), state);
    }
  }, [applyStatus]);

  return {
    refreshNet,
  };
};
