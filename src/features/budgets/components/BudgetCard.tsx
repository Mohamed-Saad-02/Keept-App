/* eslint-disable react-hooks/immutability */
"use no memo";

import React, { useEffect } from "react";
import { View, Text, Pressable } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import * as LucideIcons from "lucide-react-native";
import { BudgetProgress } from "../types";
import { Card } from "../../../components/ui/Card";
import { formatCurrency } from "../../../utils/formatters";
import { useSettingsStore } from "../../../store/settingsStore";
import { useHaptics } from "../../../hooks/useHaptics";

import { useTranslation } from "../../../lib/i18n";

export interface BudgetCardProps {
  progress: BudgetProgress;
  onPress?: () => void;
}

export const BudgetCard: React.FC<BudgetCardProps> = ({ progress, onPress }) => {
  const { budget, category, spentAmount, remainingAmount, percentage, status } = progress;
  const currency = useSettingsStore((state) => state.preferences.currency);
  const { impact } = useHaptics();
  const { t } = useTranslation();

  // Reanimated width value for the progress bar
  const animProgress = useSharedValue(0);

  useEffect(() => {
    // Cap visual width percentage at 100%
    const targetVal = Math.min(percentage, 100);
    animProgress.value = withSpring(targetVal, { damping: 15, stiffness: 100 });
  }, [percentage]);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${animProgress.value}%`,
  }));

  // Dynamic Lucide icon lookup
  const renderIcon = () => {
    const iconName = category?.icon || "credit-card";
    const PascalName = iconName
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join("");
      
    const IconComponent = (LucideIcons as any)[PascalName] || LucideIcons.DollarSign;
    return (
      <IconComponent
        size={18}
        color={category?.color || "#10B981"}
      />
    );
  };

  // Status-specific colors
  const statusColors = {
    safe: {
      bar: "bg-emerald-500",
      bg: "bg-emerald-500/10",
      text: "text-emerald-500",
      border: "border-emerald-500/20",
    },
    warning: {
      bar: "bg-amber-500",
      bg: "bg-amber-500/10",
      text: "text-amber-500",
      border: "border-amber-500/20",
    },
    danger: {
      bar: "bg-orange-500",
      bg: "bg-orange-500/10",
      text: "text-orange-500",
      border: "border-orange-500/20",
    },
    exceeded: {
      bar: "bg-rose-500",
      bg: "bg-rose-500/10",
      text: "text-rose-500",
      border: "border-rose-500/20",
    },
  };

  const activeColor = statusColors[status];
  const isOver = status === "exceeded";

  const getCategoryName = () => {
    if (!category) return t("common.uncategorized");
    const key = `categories.${category.id}`;
    const trans = t(key);
    return trans === key ? category.name : trans;
  };

  return (
    <Card
      variant="default"
      onPress={() => {
        if (onPress) {
          impact();
          onPress();
        }
      }}
      className="mb-4 p-5 bg-surface border-border-light relative overflow-hidden"
    >
      {/* Top row: Icon, Name, and Status Badge */}
      <View className="flex-row items-center justify-between mb-3.5">
        <View className="flex-row items-center flex-1 pr-4">
          <View
            style={{ backgroundColor: `${category?.color || "#10B981"}15` }}
            className="w-9 h-9 rounded-full items-center justify-center mr-3"
          >
            {renderIcon()}
          </View>
          <View className="flex-1">
            <Text numberOfLines={1} className="text-text-primary text-base font-bold">
              {getCategoryName()}
            </Text>
            <Text className="text-text-secondary text-[11px] font-semibold uppercase tracking-wider">
              {t("budgets.limit")}
            </Text>
          </View>
        </View>

        {/* Status Badge */}
        <View className={`px-2.5 py-1 rounded-sm border ${activeColor.bg} ${activeColor.border}`}>
          <Text className={`text-[10px] font-bold uppercase tracking-wider ${activeColor.text}`}>
            {t(`budgets.statuses.${status}`)}
          </Text>
        </View>
      </View>

      {/* Center Info: Spent, Remaining, and Percent */}
      <View className="flex-row items-baseline justify-between mb-2.5">
        <View className="flex-row items-baseline gap-1.5">
          <Text className="text-text-primary text-lg font-extrabold">
            {formatCurrency(spentAmount, currency)}
          </Text>
          <Text className="text-text-muted text-xs font-semibold">
            {t("common.spent")}
          </Text>
        </View>

        <Text className="text-text-secondary text-xs font-bold">
          {Math.round(percentage)}%
        </Text>
      </View>

      {/* Progress Track & Animated Bar */}
      <View className="h-2 w-full bg-elevated rounded-full overflow-hidden mb-3">
        <Animated.View
          style={[progressStyle]}
          className={`h-full rounded-full ${activeColor.bar}`}
        />
      </View>

      {/* Bottom row: Remaining & Limits info */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <Text className="text-text-secondary text-xs font-semibold mr-1">
            {isOver ? t("budgets.overBy") : t("budgets.remainingCap")}
          </Text>
          <Text className={`text-xs font-extrabold ${isOver ? "text-rose-500" : "text-text-primary"}`}>
            {formatCurrency(Math.abs(remainingAmount), currency)}
          </Text>
        </View>

        <Text className="text-text-muted text-xs font-medium">
          {t("budgets.limit")}: {formatCurrency(budget.amount, currency)}
        </Text>
      </View>
    </Card>
  );
};

export default BudgetCard;
