import React from "react";
import { View, Text, Switch, Pressable, ScrollView, Alert } from "react-native";
import { Settings as SettingsIcon, Globe, CreditCard, Volume2, Database, Trash2 } from "lucide-react-native";
import { useSettingsStore } from "../../store/settingsStore";
import { useTransactionStore } from "../../store/transactionStore";
import { ScreenContainer } from "../../components/ui/ScreenContainer";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { useHaptics } from "../../hooks/useHaptics";
import { MOCK_TRANSACTIONS, MOCK_BUDGETS } from "../../utils/mockData";

export default function SettingsScreen() {
  const { preferences, updatePreferences, setTheme, setCurrency, setHapticsEnabled } = useSettingsStore();
  const { resetAll, addTransaction, createBudget } = useTransactionStore();
  const { impact, notification, selection } = useHaptics();

  // Currencies list
  const CURRENCIES = ["USD", "EUR", "GBP", "PKR", "JPY"];

  const handleToggleHaptics = (val: boolean) => {
    // We trigger selection Haptics before disabling it
    selection();
    setHapticsEnabled(val);
  };

  const handleSeedData = () => {
    impact();
    resetAll();
    MOCK_TRANSACTIONS.forEach((tx) => addTransaction(tx));
    MOCK_BUDGETS.forEach((b) => createBudget(b));
    notification("success"); // Success
  };

  const handleClearData = () => {
    impact();
    resetAll();
    notification("success"); // Success
  };

  return (
    <ScreenContainer scrollable={true} edges={["top", "left", "right"]}>
      {/* Title */}
      <View className="mb-6">
        <Text className="text-text-secondary text-xs font-semibold uppercase tracking-wider">
          Preferences
        </Text>
        <Text className="text-text-primary text-2xl font-black mt-0.5">
          Settings.
        </Text>
      </View>

      {/* Profile summary mock */}
      <Card variant="outline" className="p-4 mb-6 flex-row items-center justify-between">
        <View className="flex-row items-center">
          <View className="w-12 h-12 rounded-full bg-primary/20 items-center justify-center mr-3 border border-primary/30">
            <Text className="text-primary text-lg font-bold">U</Text>
          </View>
          <View>
            <Text className="text-text-primary text-base font-bold">Offline Client</Text>
            <Text className="text-text-secondary text-xs mt-0.5">Local MVP Sandbox</Text>
          </View>
        </View>
        <View className="bg-primary/10 border border-primary/25 rounded-sm px-2 py-0.5">
          <Text className="text-primary text-[10px] font-bold uppercase tracking-wide">Offline-First</Text>
        </View>
      </Card>

      {/* General Settings Card */}
      <Text className="text-text-primary text-sm font-bold mb-3 pl-1">
        General Configuration
      </Text>
      
      <Card variant="default" className="p-0 mb-6 overflow-hidden">
        {/* Currency Row */}
        <View className="flex-row items-center justify-between p-4 border-b border-border">
          <View className="flex-row items-center flex-1 pr-4">
            <Globe size={18} color="#A1A1AA" />
            <View className="ml-3">
              <Text className="text-text-primary text-sm font-semibold">Active Currency</Text>
              <Text className="text-text-secondary text-xs mt-0.5">Primary pricing format</Text>
            </View>
          </View>
          
          {/* Quick select buttons */}
          <View className="flex-row gap-1 bg-elevated p-0.5 rounded-sm">
            {CURRENCIES.map((cur) => {
              const isSelected = preferences.currency === cur;
              return (
                <Pressable
                  key={cur}
                  onPress={() => {
                    selection();
                    setCurrency(cur);
                  }}
                  className={`px-2 py-1 rounded-sm ${
                    isSelected ? "bg-surface" : ""
                  }`}
                >
                  <Text
                    className={`text-[10px] font-bold ${
                      isSelected ? "text-primary" : "text-text-secondary"
                    }`}
                  >
                    {cur}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Haptics Row */}
        <View className="flex-row items-center justify-between p-4">
          <View className="flex-row items-center flex-1 pr-4">
            <Volume2 size={18} color="#A1A1AA" />
            <View className="ml-3">
              <Text className="text-text-primary text-sm font-semibold">Haptic Feedback</Text>
              <Text className="text-text-secondary text-xs mt-0.5">Vibrations on taps & actions</Text>
            </View>
          </View>
          
          <Switch
            value={preferences.hapticsEnabled}
            onValueChange={handleToggleHaptics}
            trackColor={{ false: "#27272A", true: "#059669" }}
            thumbColor={preferences.hapticsEnabled ? "#10B981" : "#A1A1AA"}
          />
        </View>
      </Card>

      {/* Developer Settings Card */}
      <Text className="text-text-primary text-sm font-bold mb-3 pl-1">
        Developer Sandbox
      </Text>
      
      <Card variant="default" className="p-4 mb-6">
        <View className="flex-row items-center mb-3">
          <Database size={18} color="#A1A1AA" />
          <Text className="text-text-primary text-sm font-semibold ml-3">Database Seeding</Text>
        </View>
        
        <Text className="text-text-secondary text-xs mb-4">
          Quickly test charts, layouts, and limits by loading pre-populated mock records or wiping out local storage.
        </Text>

        <View className="flex-row gap-3">
          <Button
            label="Seed Mock Records"
            onPress={handleSeedData}
            variant="secondary"
            size="sm"
            className="flex-1"
          />
          <Button
            label="Wipe Store"
            onPress={handleClearData}
            variant="outline"
            size="sm"
            className="flex-1 border-danger/30"
            // Custom text style is handled by theme danger variant, but button className overlays layout
          />
        </View>
      </Card>

      {/* Version Card */}
      <View className="items-center py-6">
        <Text className="text-text-muted text-xs">
          Vault Wallet • Version 1.0.0 (MVP)
        </Text>
        <Text className="text-text-muted text-[10px] mt-1">
          Offline-First React Native Architecture
        </Text>
      </View>
    </ScreenContainer>
  );
}
