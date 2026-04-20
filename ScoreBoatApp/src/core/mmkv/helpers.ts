import { mmkv } from './instance';

export type MmkvResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

export const mmkvSet = <T>(key: string, value: T): boolean => {
  if (!key) {
    console.warn('[MMKV] mmkvSet: empty key');
    return false;
  }
  try {
    mmkv.set(key, JSON.stringify(value));
    return true;
  } catch {
    console.warn(`[MMKV] write failed: "${key}"`);
    return false;
  }
};

export const mmkvGet = <T>(key: string): MmkvResult<T> => {
  if (!key) return { ok: false, error: 'Empty key' };
  try {
    const raw = mmkv.getString(key);
    if (raw == null || raw === '')
      return { ok: false, error: `"${key}" not found` };
    return { ok: true, value: JSON.parse(raw) as T };
  } catch {
    return { ok: false, error: `Parse error: "${key}"` };
  }
};

export const mmkvGetOr = <T>(key: string, fallback: T): T => {
  const r = mmkvGet<T>(key);
  return r.ok ? r.value : fallback;
};

export const mmkvDelete = (key: string): void => {
  try {
    mmkv.remove(key);
  } catch {
    console.warn(`[MMKV] delete failed: "${key}"`);
  }
};

export const mmkvHas = (key: string): boolean => {
  try {
    return mmkv.contains(key);
  } catch {
    return false;
  }
};

export const mmkvSetBatch = (entries: Record<string, unknown>): boolean =>
  Object.entries(entries).reduce((ok, [k, v]) => mmkvSet(k, v) && ok, true);

export const mmkvDeleteBatch = (keys: string[]): void =>
  keys.forEach(mmkvDelete);

export const mmkvKeys = (prefix: string): string[] => {
  try {
    return mmkv.getAllKeys().filter(k => k.startsWith(prefix));
  } catch {
    return [];
  }
};

export const mmkvClearNs = (prefix: string): void =>
  mmkvDeleteBatch(mmkvKeys(prefix));

export const mmkvClearAll = (): void => {
  try {
    mmkv.clearAll();
  } catch {
    console.warn('[MMKV] clearAll failed');
  }
};
