import React from "react";
import { View, Text, Pressable } from "react-native";
import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";

export interface HeaderProps {
  title: string;
  showBackButton?: boolean;
  leftAction?: React.ReactNode;
  rightAction?: React.ReactNode;
  onBackPress?: () => void;
  className?: string;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  showBackButton = false,
  leftAction,
  rightAction,
  onBackPress,
  className = "",
}) => {
  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
    } else if (router.canGoBack()) {
      router.back();
    }
  };

  return (
    <View
      style={{ height: 56 }}
      className={`flex-row items-center justify-between px-4 border-b border-border bg-background ${className}`}
    >
      <View className="flex-row items-center flex-1">
        {showBackButton ? (
          <Pressable
            onPress={handleBack}
            accessibilityLabel="Go back"
            accessibilityRole="button"
            className="mr-3 p-1 rounded-sm active:bg-surface"
          >
            <ArrowLeft size={24} color="#F4F4F5" />
          </Pressable>
        ) : leftAction ? (
          <View className="mr-3">{leftAction}</View>
        ) : null}
        
        <Text
          numberOfLines={1}
          className="text-text-primary text-lg font-bold flex-1"
        >
          {title}
        </Text>
      </View>
      
      {rightAction && (
        <View className="flex-row items-center justify-end pl-2">
          {rightAction}
        </View>
      )}
    </View>
  );
};
export default Header;
