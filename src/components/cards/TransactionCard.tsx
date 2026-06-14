import React from "react";
import { View, Text, Pressable } from "react-native";
import Swipeable from "react-native-gesture-handler/Swipeable";
import { Trash2 } from "lucide-react-native";
import * as LucideIcons from "lucide-react-native";
import { Transaction, Category } from "../../types";
import { Card } from "../ui/Card";
import { formatCurrency, formatDate } from "../../utils/formatters";
import { useSettingsStore } from "../../store/settingsStore";
import { useHaptics } from "../../hooks/useHaptics";
import { useTranslation } from "../../lib/i18n";

export interface TransactionCardProps {
  transaction: Transaction;
  category?: Category;
  onPress?: () => void;
  onDelete?: () => void; // Optional handler to enable Swipe-to-Delete
}

export const TransactionCard: React.FC<TransactionCardProps> = ({
  transaction,
  category,
  onPress,
  onDelete,
}) => {
  const currency = useSettingsStore((state) => state.preferences.currency);
  const { impact } = useHaptics();
  const { t } = useTranslation();

  // Dynamic Lucide icon lookup helper
  const renderIcon = () => {
    const iconName = category?.icon || "credit-card";
    // Capitalize first letter of icon name for Lucide naming convention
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

  const isExpense = transaction.type === "expense";
  const amountPrefix = isExpense ? "-" : "+";

  const getCategoryName = () => {
    if (!category) return t("common.uncategorized");
    const key = `categories.${category.id}`;
    const trans = t(key);
    return trans === key ? category.name : trans;
  };

  const renderRightActions = () => {
    if (!onDelete) return null;
    return (
      <Pressable
         onPress={() => {
          impact("medium");
          onDelete();
        }}
        style={{ height: "82%", alignSelf: "center" }}
        className="bg-danger rounded-md px-5 justify-center items-center ml-2 mr-0.5"
      >
        <Trash2 size={20} color="#F4F4F5" />
      </Pressable>
    );
  };

  const cardContent = (
    <Card onPress={onPress} variant="default" className="mb-3 p-3.5">
      <View className="flex-row items-center justify-between">
        {/* Left Section: Icon & Info */}
        <View className="flex-row items-center flex-1 pr-4">
          <View
            style={{
              backgroundColor: `${category?.color || "#10B981"}1a`, // 10% opacity hex code
            }}
            className="w-10 h-10 rounded-full items-center justify-center mr-3 border border-border/10"
          >
            {renderIcon()}
          </View>
          
          <View className="flex-1">
            <Text
              numberOfLines={1}
              className="text-text-primary text-sm font-semibold mb-0.5"
            >
              {transaction.title}
            </Text>
            <Text className="text-text-secondary text-xs">
              {getCategoryName()} • {formatDate(transaction.date)}
            </Text>
          </View>
        </View>

        {/* Right Section: Amount */}
        <View className="items-end">
          <Text
            className={`text-sm font-bold ${
              isExpense ? "text-danger" : "text-primary"
            }`}
          >
            {amountPrefix}
            {formatCurrency(transaction.amount, currency)}
          </Text>
          {transaction.note ? (
            <Text
              numberOfLines={1}
              className="text-text-muted text-xs max-w-[100px] mt-0.5"
            >
              {transaction.note}
            </Text>
          ) : null}
        </View>
      </View>
    </Card>
  );

  if (onDelete) {
    return (
      <Swipeable
        renderRightActions={renderRightActions}
        onSwipeableOpen={(direction) => {
          if (direction === "right") {
            impact("medium");
            onDelete();
          }
        }}
      >
        {cardContent}
      </Swipeable>
    );
  }

  return cardContent;
};

export default TransactionCard;
