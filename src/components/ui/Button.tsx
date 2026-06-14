/* eslint-disable react-hooks/immutability */
"use no memo";

import React from "react";
import {
  ActivityIndicator,
  GestureResponderEvent,
  Pressable,
  Text,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useHaptics } from "../../hooks/useHaptics";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface ButtonProps {
  label: string;
  onPress: (event: GestureResponderEvent) => void;
  variant?: "primary" | "secondary" | "danger" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({
  label,
  onPress,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  className = "",
}) => {
  const { impact } = useHaptics();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (disabled || loading) return;
    scale.value = withSpring(0.96, { damping: 10, stiffness: 300 });
    impact("light");
  };

  const handlePressOut = () => {
    if (disabled || loading) return;
    scale.value = withSpring(1, { damping: 10, stiffness: 300 });
  };

  // Variant classes
  const variantStyles = {
    primary: "bg-primary active:bg-primary-dark border-transparent",
    secondary: "bg-surface border border-border active:bg-elevated",
    danger: "bg-danger active:bg-danger-dark border-transparent",
    outline: "bg-transparent border border-border-light active:bg-surface",
    ghost: "bg-transparent border-transparent active:bg-surface",
  };

  const textStyles = {
    primary: "text-background font-semibold",
    secondary: "text-text-primary font-medium",
    danger: "text-text-primary font-semibold",
    outline: "text-text-primary font-medium",
    ghost: "text-text-secondary active:text-text-primary font-medium",
  };

  // Size classes
  const sizeStyles = {
    sm: "py-2 px-4 rounded-sm text-sm",
    md: "py-3.5 px-6 rounded-md text-base",
    lg: "py-4 px-8 rounded-lg text-lg",
  };

  const textSizes = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base",
  };

  const isDisabled = disabled || loading;

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={[animatedStyle]}
      className={`flex-row items-center justify-center border ${
        variantStyles[variant]
      } ${sizeStyles[size]} ${isDisabled ? "opacity-50" : ""} ${className}`}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === "primary" ? "#09090B" : "#F4F4F5"}
          className="mr-2"
        />
      ) : leftIcon ? (
        <React.Fragment>{leftIcon}</React.Fragment>
      ) : null}

      <Text className={`${textStyles[variant]} ${textSizes[size]} text-center`}>
        {label}
      </Text>

      {!loading && rightIcon && <React.Fragment>{rightIcon}</React.Fragment>}
    </AnimatedPressable>
  );
};
export default Button;
