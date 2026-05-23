import React, { useEffect } from "react";
import { View, ActivityIndicator, ViewStyle } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

// A pulsing Skeleton block component
export interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  className?: string;
  style?: ViewStyle;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = "100%",
  height = 20,
  borderRadius = 8,
  className = "",
  style,
}) => {
  const opacity = useSharedValue(0.4);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.8, { duration: 800 }),
        withTiming(0.4, { duration: 800 })
      ),
      -1, // Infinite loops
      true // Reverse direction (pulse)
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const inlineStyles: ViewStyle = {
    width: typeof width === "number" ? width : undefined,
    height,
    borderRadius,
    ...style,
  };

  return (
    <Animated.View
      style={[animatedStyle, inlineStyles]}
      className={`bg-elevated ${typeof width === "string" ? "w-full" : ""} ${className}`}
    />
  );
};

// Fullscreen Loading overlay spinner
export interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  visible,
  message,
}) => {
  if (!visible) return null;

  return (
    <View className="absolute top-0 left-0 right-0 bottom-0 bg-background/80 items-center justify-center z-50">
      <View className="bg-surface border border-border p-6 rounded-md items-center shadow-premium">
        <ActivityIndicator size="large" color="#10B981" />
        {message && (
          <Animated.Text className="text-text-secondary text-sm mt-3 font-medium text-center">
            {message}
          </Animated.Text>
        )}
      </View>
    </View>
  );
};

// Ready-to-use lists skeletons
export const ListSkeleton: React.FC = () => {
  return (
    <View className="w-full space-y-4 p-1">
      {[1, 2, 3, 4].map((i) => (
        <View key={i} className="flex-row items-center justify-between py-3 border-b border-border/50">
          <View className="flex-row items-center flex-1">
            <Skeleton width={40} height={40} borderRadius={20} className="mr-3" />
            <View className="space-y-1.5 flex-1 pr-6">
              <Skeleton width="60%" height={16} />
              <Skeleton width="40%" height={12} />
            </View>
          </View>
          <Skeleton width={60} height={16} />
        </View>
      ))}
    </View>
  );
};
