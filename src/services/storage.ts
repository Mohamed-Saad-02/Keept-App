import { StateStorage } from "zustand/middleware";

let mmkvInstance: any = null;

try {
  // Synchronously require native MMKV JSI wrapper to detect native presence
  const { MMKV } = require("react-native-mmkv");
  mmkvInstance = new MMKV({
    id: "finance-app-storage",
  });
} catch (e) {
  console.warn(
    "[Storage] Native MMKV module is unavailable (standard Expo Go/Web). Using memory-based state fallback."
  );
}

// Memory-backed storage fallback to prevent crashes in Expo Go or Web environments
const memoryCache = new Map<string, string>();

export const mmkvStorage: StateStorage = {
  setItem: (name: string, value: string): void => {
    if (mmkvInstance) {
      mmkvInstance.set(name, value);
    } else {
      memoryCache.set(name, value);
    }
  },
  getItem: (name: string): string | null => {
    if (mmkvInstance) {
      const value = mmkvInstance.getString(name);
      return value ?? null;
    }
    return memoryCache.get(name) ?? null;
  },
  removeItem: (name: string): void => {
    if (mmkvInstance) {
      mmkvInstance.delete(name);
    } else {
      memoryCache.delete(name);
    }
  },
};
