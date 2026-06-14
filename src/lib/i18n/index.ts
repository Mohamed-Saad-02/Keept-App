import { useSettingsStore } from "../../store/settingsStore";
import { en } from "../../locales/en";
import { ar } from "../../locales/ar";

const translations: Record<string, any> = { en, ar };

/**
 * Hook to translate application UI strings dynamically.
 * Automatically triggers updates when the user preferences change.
 */
export const useTranslation = () => {
  const language = useSettingsStore((state) => state.preferences.language) || "en";
  const locale = useSettingsStore((state) => state.preferences.locale) || "en-US";
  const dict = translations[language] || en;

  /**
   * Translates a dot-notation key path.
   * e.g., t('dashboard.title') -> "Overview" / "نظرة عامة"
   *
   * @param key dot-notation string path
   * @param replace Optional key-value pairs to replace placeholder tokens (e.g. {percent: 73})
   */
  const t = (key: string, replace?: Record<string, string | number>): string => {
    const parts = key.split(".");
    let current = dict;

    for (const part of parts) {
      if (current[part] === undefined) {
        // Fallback to English dictionary if key is missing in active dictionary
        let fallback = en;
        for (const fallbackPart of parts) {
          if ((fallback as any)[fallbackPart] === undefined) {
            return key; // Return raw key path if it doesn't exist in English fallback either
          }
          fallback = (fallback as any)[fallbackPart];
        }
        
        let valStr = typeof fallback === "string" ? fallback : key;
        if (replace) {
          Object.keys(replace).forEach((rKey) => {
            valStr = valStr.replace(`{${rKey}}`, replace[rKey].toString());
          });
        }
        return valStr;
      }
      current = current[part];
    }

    let resultStr = typeof current === "string" ? current : key;
    if (replace) {
      Object.keys(replace).forEach((rKey) => {
        resultStr = resultStr.replace(`{${rKey}}`, replace[rKey].toString());
      });
    }
    return resultStr;
  };

  return { t, language, locale };
};

export default useTranslation;
