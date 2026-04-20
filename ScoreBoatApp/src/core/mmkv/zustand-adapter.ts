import type { StateStorage } from "zustand/middleware";
import { mmkv } from './instance';

export const mmkvZustandAdapter: StateStorage = {
  getItem: (key: string) => {
    return mmkv.getString(key) ?? null;
  },
  setItem: (key: string, value: string) => {
    mmkv.set(key, value);
  },
  removeItem: (key: string) => {
    mmkv.remove(key);
  },
};
