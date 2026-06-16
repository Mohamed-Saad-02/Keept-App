import * as LucideIcons from "lucide-react-native";
import React from "react";
import { Text, View } from "react-native";
import { Card } from "../../../components/ui/Card";
import { useTranslation } from "../../../lib/i18n";
import { useSettingsStore } from "../../../store/settingsStore";
import { formatCurrency } from "../../../utils/formatters";
import { CategoryAnalytics } from "../types";

export interface CategoryBreakdownProps {
  breakdown: CategoryAnalytics[];
  limit?: number;
}

export const CategoryBreakdown: React.FC<CategoryBreakdownProps> = ({
  breakdown,
  limit = 4,
}) => {
  const currency = useSettingsStore((state) => state.preferences.currency);
  const { t } = useTranslation();
  const items = breakdown.slice(0, limit);

  if (items.length === 0) {
    return (
      <View className="py-4 items-center">
        <Text className="text-text-secondary text-xs">
          {t("analytics.noBreakdown")}
        </Text>
      </View>
    );
  }

  // Dynamic Lucide icon helper
  const renderIcon = (iconName: string, color: string) => {
    const PascalName = iconName
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join("");
    const IconComponent =
      (LucideIcons as any)[PascalName] || LucideIcons.HelpCircle;
    return <IconComponent size={14} color={color} />;
  };

  const getCategoryName = (item: CategoryAnalytics) => {
    const key = `categories.${item.categoryId}`;
    const trans = t(key);
    return trans === key ? item.categoryName : trans;
  };

  return (
    <Card variant="default" className="p-4 gap-3">
      {items.map((item) => (
        <View key={item.categoryId} className="w-full">
          <View className="flex-row items-center justify-between mb-2">
            {/* Left side: Icon & Title */}
            <View className="flex-row items-center flex-1 pr-3">
              <View
                style={{ backgroundColor: `${item.color}18` }} // 10% opacity Hex
                className="w-7 h-7 rounded-full items-center justify-center mr-2.5"
              >
                {renderIcon(item.icon, item.color)}
              </View>
              <Text
                className="text-text-primary text-sm font-semibold flex-1"
                numberOfLines={1}
              >
                {getCategoryName(item)}
              </Text>
            </View>

            {/* Right side: Amount & Percent */}
            <View className="items-end">
              <Text className="text-text-primary text-sm font-bold">
                {formatCurrency(item.amount, currency)}
              </Text>
              <Text className="text-text-muted text-[10px] font-semibold mt-0.5">
                {Math.round(item.percentage)}% {t("analytics.ofTotalExpenses")}
              </Text>
            </View>
          </View>

          {/* Progress bar line */}
          <View className="w-full bg-elevated h-1.5 rounded-full overflow-hidden">
            <View
              style={{
                width: `${item.percentage}%`,
                backgroundColor: item.color,
              }}
              className="h-full rounded-full"
            />
          </View>
        </View>
      ))}
    </Card>
  );
};

export default CategoryBreakdown;
