import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { UserPreferences, ThemePreference } from "../types";
import { mmkvStorage } from "../services/storage";

interface SettingsState {
  preferences: UserPreferences;
  updatePreferences: (updates: Partial<UserPreferences>) => void;
  setTheme: (theme: ThemePreference) => void;
  setCurrency: (currency: string) => void;
  setHapticsEnabled: (enabled: boolean) => void;
  resetPreferences: () => void;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  currency: "USD",
  theme: "system",
  hapticsEnabled: true,
  biometricsEnabled: false,
  locale: "en-US",
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      preferences: DEFAULT_PREFERENCES,
      
      updatePreferences: (updates) =>
        set((state) => ({
          preferences: { ...state.preferences, ...updates },
        })),
        
      setTheme: (theme) =>
        set((state) => ({
          preferences: { ...state.preferences, theme },
        })),
        
      setCurrency: (currency) =>
        set((state) => ({
          preferences: { ...state.preferences, currency },
        })),
        
      setHapticsEnabled: (enabled) =>
        set((state) => ({
          preferences: { ...state.preferences, hapticsEnabled: enabled },
        })),
        
      resetPreferences: () =>
        set({
          preferences: DEFAULT_PREFERENCES,
        }),
    }),
    {
      name: "settings-storage",
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
);
