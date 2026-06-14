import React, { useEffect } from "react";
import { View, Text, Pressable } from "react-native";
import * as LucideIcons from "lucide-react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useHaptics } from "../../../hooks/useHaptics";
import { Insight } from "../types";

export interface InsightsCardProps {
  insight: Insight;
  onPress?: () => void;
  index?: number; // Used to delay stagger entry animations
}

export const InsightsCard: React.FC<InsightsCardProps> = ({
  insight,
  onPress,
  index = 0,
}) => {
  const { impact } = useHaptics();
  
  // Reanimated entrance values
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.96);

  useEffect(() => {
    // Stagger entries by index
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

  // Dynamic Lucide icon lookup
  const renderIcon = () => {
    const PascalName = insight.icon;
    const IconComponent = (LucideIcons as any)[PascalName] || LucideIcons.Info;

    const iconColors = {
      positive: "#10B981", // Emerald 500
      warning: "#F43F5E",  // Rose 500
      neutral: "#3B82F6",  // Blue 500
    };

    return <IconComponent size={20} color={iconColors[insight.type]} />;
  };

  const borderClasses = {
    positive: "border-primary/20 bg-primary/5 shadow-glow",
    warning: "border-danger/25 bg-danger/5",
    neutral: "border-border bg-surface",
  };

  const titleColors = {
    positive: "text-primary",
    warning: "text-danger",
    neutral: "text-text-primary",
  };

  return (
    <Animated.View style={[animatedStyle]}>
      <Pressable
        onPress={() => {
          impact("light");
          if (onPress) onPress();
        }}
        className={`border p-4 rounded-md mb-3 flex-row items-start ${
          borderClasses[insight.type]
        }`}
      >
        {/* Icon Container */}
        <View className="w-9 h-9 rounded-full bg-background border border-border/20 items-center justify-center mr-3 mt-0.5">
          {renderIcon()}
        </View>

        {/* Text Container */}
        <View className="flex-1">
          <Text className={`text-sm font-bold ${titleColors[insight.type]} mb-0.5`}>
            {insight.title}
          </Text>
          <Text className="text-text-secondary text-xs leading-4">
            {insight.message}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
};

export default InsightsCard;
