import React from "react";
import { View, Text } from "react-native";
import Button from "./Button";

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ComponentType<{ size?: number; color?: string }>;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon: IconComponent,
  actionLabel,
  onAction,
}) => {
  return (
    <View className="flex-1 items-center justify-center py-10 px-6">
      {IconComponent && (
        <View className="w-16 h-16 rounded-full bg-surface items-center justify-center border border-border mb-4">
          <IconComponent size={32} color="#10B981" />
        </View>
      )}
      
      <Text className="text-text-primary text-lg font-bold text-center mb-1">
        {title}
      </Text>
      
      <Text className="text-text-secondary text-sm text-center mb-6 max-w-[280px]">
        {description}
      </Text>
      
      {actionLabel && onAction && (
        <Button
          label={actionLabel}
          onPress={onAction}
          variant="secondary"
          size="sm"
        />
      )}
    </View>
  );
};
export default EmptyState;
