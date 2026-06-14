import { useSettingsStore } from "../store/settingsStore";

export const formatCurrency = (amount: number, currency: string = "USD"): string => {
  const locale = useSettingsStore.getState().preferences.locale || "en-US";
  const formatter = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return formatter.format(amount);
};

export const formatDate = (dateString: string): string => {
  const locale = useSettingsStore.getState().preferences.locale || "en-US";
  try {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    // Reset times for comparisons
    const dateZero = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
    const todayZero = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
    const yesterdayZero = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate()).getTime();

    if (dateZero === todayZero) {
      return locale.startsWith("ar") ? "اليوم" : "Today";
    } else if (dateZero === yesterdayZero) {
      return locale.startsWith("ar") ? "أمس" : "Yesterday";
    }

    return date.toLocaleDateString(locale, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch (e) {
    return dateString;
  }
};
