import * as Haptics from "expo-haptics";
import { useSettingsStore } from "../store/settingsStore";

export const useHaptics = () => {
  const hapticsEnabled = useSettingsStore(
    (state) => state.preferences.hapticsEnabled,
  );

  const impact = (style: "light" | "medium" | "heavy" = "light") => {
    if (!hapticsEnabled) return;
    const feedbackStyle =
      style === "medium"
        ? Haptics.ImpactFeedbackStyle.Medium
        : style === "heavy"
          ? Haptics.ImpactFeedbackStyle.Heavy
          : Haptics.ImpactFeedbackStyle.Light;
    Haptics.impactAsync(feedbackStyle).catch(() => {});
  };

  const notification = (type: "success" | "warning" | "error" = "success") => {
    if (!hapticsEnabled) return;
    const feedbackType =
      type === "warning"
        ? Haptics.NotificationFeedbackType.Warning
        : type === "error"
          ? Haptics.NotificationFeedbackType.Error
          : Haptics.NotificationFeedbackType.Success;
    Haptics.notificationAsync(feedbackType).catch(() => {});
  };

  const selection = () => {
    if (hapticsEnabled) {
      Haptics.selectionAsync().catch(() => {});
    }
  };

  return { impact, notification, selection };
};
export default useHaptics;
