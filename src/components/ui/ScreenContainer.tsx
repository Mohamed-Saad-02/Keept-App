import React from "react";
import {
  KeyboardAvoidingView,
  ScrollView,
  View,
  Platform,
  RefreshControl,
  SafeAreaView as RNSafeAreaView,
} from "react-native";
import { SafeAreaView, Edge } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

export interface ScreenContainerProps {
  children: React.ReactNode;
  scrollable?: boolean;
  onRefresh?: () => void;
  refreshing?: boolean;
  edges?: Edge[];
  className?: string;
  contentClassName?: string;
}

export const ScreenContainer: React.FC<ScreenContainerProps> = ({
  children,
  scrollable = true,
  onRefresh,
  refreshing = false,
  edges = ["top", "left", "right"],
  className = "",
  contentClassName = "",
}) => {
  const Container = edges.length > 0 ? SafeAreaView : View;

  return (
    <View className={`flex-1 bg-background ${className}`}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <Container edges={edges} className="flex-1">
          {scrollable ? (
            <ScrollView
              className="flex-1"
              contentContainerStyle={{ flexGrow: 1 }}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              refreshControl={
                onRefresh ? (
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    tintColor="#10B981" // Primary green spinner
                    colors={["#10B981"]}
                  />
                ) : undefined
              }
            >
              <View className={`flex-1 p-4 ${contentClassName}`}>
                {children}
              </View>
            </ScrollView>
          ) : (
            <View className={`flex-1 p-4 ${contentClassName}`}>{children}</View>
          )}
        </Container>
      </KeyboardAvoidingView>
    </View>
  );
};
export default ScreenContainer;
