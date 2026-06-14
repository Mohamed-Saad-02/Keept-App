/* eslint-disable react-hooks/immutability */
"use no memo";

import React, { useEffect } from "react";
import { View, Text, Pressable } from "react-native";
import * as LucideIcons from "lucide-react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { BudgetInsight } from "../types";
import { useHaptics } from "../../../hooks/useHaptics";

export interface BudgetInsightsCardProps {
  insight: BudgetInsight;
  index?: number;
}

export const BudgetInsightsCard: React.FC<BudgetInsightsCardProps> = ({
  insight,
  index = 0,
}) => {
  const { impact } = useHaptics();

  // Entrance animations values
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.96);

  useEffect(() => {
    const delay = index * 80;
    const timer = setTimeout(() => {
      opacity.value = withTiming(1, { duration: 250 });
      scale.value = withSpring(1, { damping: 15, stiffness: 150 });
    }, delay);

    return () => clearTimeout(timer);
  }, [index]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const renderIcon = () => {
    const iconColors = {
      positive: "#10B981", // Emerald 500
      warning: "#F59E0B",  // Amber 500
      danger: "#F43F5E",   // Rose 500
    };

    if (insight.type === "danger") {
      return <LucideIcons.ShieldAlert size={18} color={iconColors.danger} />;
    }
    if (insight.type === "warning") {
      return <LucideIcons.AlertTriangle size={18} color={iconColors.warning} />;
    }
    return <LucideIcons.TrendingDown size={18} color={iconColors.positive} />;
  };

  const containerStyles = {
    positive: "border-emerald-500/20 bg-emerald-500/5",
    warning: "border-amber-500/25 bg-amber-500/5",
    danger: "border-rose-500/25 bg-rose-500/5",
  };

  const titleStyles = {
    positive: "text-emerald-500",
    warning: "text-amber-500",
    danger: "text-rose-500",
  };

  return (
    <Animated.View style={[animatedStyle]}>
      <Pressable
        onPress={() => {
          impact("light");
        }}
        className={`border p-4 rounded-md mb-3.5 flex-row items-start ${
          containerStyles[insight.type]
        }`}
      >
        {/* Icon Container */}
        <View className="w-8 h-8 rounded-full bg-background/50 border border-border/20 items-center justify-center mr-3 mt-0.5">
          {renderIcon()}
        </View>

        {/* Text Container */}
        <View className="flex-1">
          <Text className={`text-sm font-extrabold ${titleStyles[insight.type]} mb-1`}>
            {insight.title}
          </Text>
          <Text className="text-text-secondary text-xs leading-4">
            {insight.description}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
};

export default BudgetInsightsCard;
