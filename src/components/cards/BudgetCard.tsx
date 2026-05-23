import React from "react";
import { View, Text } from "react-native";
import * as LucideIcons from "lucide-react-native";
import { Budget, Category } from "../../types";
import { Card } from "../ui/Card";
import { formatCurrency } from "../../utils/formatters";
import { useSettingsStore } from "../../store/settingsStore";

export interface BudgetCardProps {
  budget: Budget;
  category?: Category;
  onPress?: () => void;
}

export const BudgetCard: React.FC<BudgetCardProps> = ({
  budget,
  category,
  onPress,
}) => {
  const currency = useSettingsStore((state) => state.preferences.currency);
  const percentUsed = Math.min((budget.spentAmount / budget.amountLimit) * 100, 100);
  const isOverBudget = budget.spentAmount > budget.amountLimit;
  const isWarningBudget = !isOverBudget && budget.spentAmount >= budget.amountLimit * 0.8;

  // Determine progress bar and text accents
  const statusColor = isOverBudget
    ? "bg-danger"
    : isWarningBudget
    ? "bg-warning"
    : "bg-primary";
    
  const textStatusColor = isOverBudget
    ? "text-danger"
    : isWarningBudget
    ? "text-warning"
    : "text-primary";

  // Dynamic icon resolution
  const renderIcon = () => {
    const iconName = category?.icon || "credit-card";
    const PascalName = iconName
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join("");
      
    const IconComponent = (LucideIcons as any)[PascalName] || LucideIcons.Compass;
    return (
      <IconComponent
        size={16}
        color={category?.color || "#10B981"}
      />
    );
  };

  return (
    <Card onPress={onPress} variant="default" className="mb-4 p-4">
      {/* Top Details */}
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center flex-1 pr-2">
          <View
            style={{ backgroundColor: `${category?.color || "#10B981"}15` }}
            className="w-8 h-8 rounded-full items-center justify-center mr-2.5"
          >
            {renderIcon()}
          </View>
          <Text className="text-text-primary text-sm font-semibold">
            {category?.name || "Global"} Budget
          </Text>
        </View>
        
        <Text className="text-text-secondary text-xs capitalize">
          {budget.period}
        </Text>
      </View>

      {/* Progress Bar Container */}
      <View className="w-full bg-elevated h-2.5 rounded-full mb-3 overflow-hidden">
        <View
          style={{ width: `${percentUsed}%` }}
          className={`h-full rounded-full ${statusColor}`}
        />
      </View>

      {/* Bottom Summary */}
      <View className="flex-row items-center justify-between">
        <Text className="text-text-secondary text-xs">
          {formatCurrency(budget.spentAmount, currency)} spent of{" "}
          <Text className="text-text-primary font-medium">
            {formatCurrency(budget.amountLimit, currency)}
          </Text>
        </Text>
        
        <Text className={`text-xs font-bold ${textStatusColor}`}>
          {Math.round((budget.spentAmount / budget.amountLimit) * 100)}%
        </Text>
      </View>
    </Card>
  );
};
export default BudgetCard;
