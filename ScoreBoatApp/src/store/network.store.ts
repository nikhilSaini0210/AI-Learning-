import { create } from 'zustand';
import { NetworkState } from './interface';

export const useNetworkStore = create<NetworkState>(set => ({
  status: 'online',
  isVisible: false,
  strength: 0,
  setStatus: status => set({ status }),
  setVisible: isVisible => set({ isVisible }),
  setStrength: strength => set({ strength }),
}));
