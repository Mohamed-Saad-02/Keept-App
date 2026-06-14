/* eslint-disable react-hooks/immutability */
"use no memo";

import React from "react";
import { Pressable, View, GestureResponderEvent } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { useHaptics } from "../../hooks/useHaptics";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface CardProps {
  children: React.ReactNode;
  onPress?: (event: GestureResponderEvent) => void;
  className?: string;
  variant?: "default" | "outline" | "elevated";
}

export const Card: React.FC<CardProps> = ({
  children,
  onPress,
  className = "",
  variant = "default",
}) => {
  const { impact } = useHaptics();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!onPress) return;
    scale.value = withSpring(0.98, { damping: 12, stiffness: 350 });
    impact();
  };

  const handlePressOut = () => {
    if (!onPress) return;
    scale.value = withSpring(1, { damping: 12, stiffness: 350 });
  };

  const variantClasses = {
    default: "bg-surface border border-border shadow-premium",
    outline: "bg-transparent border border-border-light",
    elevated: "bg-elevated border border-border-light shadow-premium",
  };

  if (onPress) {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[animatedStyle]}
        className={`rounded-md p-4 ${variantClasses[variant]} ${className}`}
      >
        {children}
      </AnimatedPressable>
    );
  }

  return (
    <View className={`rounded-md p-4 ${variantClasses[variant]} ${className}`}>
      {children}
    </View>
  );
};
export default Card;
