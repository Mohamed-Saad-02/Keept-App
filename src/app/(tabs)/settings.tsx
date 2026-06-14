import React from "react";
import { View, Text, Switch, Pressable, ScrollView } from "react-native";
import { Settings as SettingsIcon, Globe, Languages, Volume2, Database } from "lucide-react-native";
import { useSettingsStore } from "../../store/settingsStore";
import { useTransactionStore } from "../../store/transactionStore";
import { ScreenContainer } from "../../components/ui/ScreenContainer";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { useHaptics } from "../../hooks/useHaptics";
import { MOCK_TRANSACTIONS, MOCK_BUDGETS } from "../../utils/mockData";
import { useTranslation } from "../../lib/i18n";

export default function SettingsScreen() {
  const { preferences, setCurrency, setLanguage, setHapticsEnabled } = useSettingsStore();
  const { resetAll, addTransaction, createBudget } = useTransactionStore();
  const { impact, notification, selection } = useHaptics();
  const { t } = useTranslation();

  // Currencies list including Egyptian Pound
  const CURRENCIES = ["EGP", "USD", "EUR", "GBP", "PKR", "JPY"];

  const handleToggleHaptics = (val: boolean) => {
    selection();
    setHapticsEnabled(val);
  };

  const handleSeedData = () => {
    impact();
    resetAll();
    MOCK_TRANSACTIONS.forEach((tx) => addTransaction(tx));
    MOCK_BUDGETS.forEach((b) => createBudget(b));
    notification("success");
  };

  const handleClearData = () => {
    impact();
    resetAll();
    notification("success");
  };

  return (
    <ScreenContainer scrollable={true} edges={["top", "left", "right"]}>
      {/* Title */}
      <View className="mb-6">
        <Text className="text-text-secondary text-xs font-semibold uppercase tracking-wider">
          {t("settings.preferences")}
        </Text>
        <Text className="text-text-primary text-2xl font-black mt-0.5">
          {t("settings.title")}
        </Text>
      </View>

      {/* Profile summary mock */}
      <Card variant="outline" className="p-4 mb-6 flex-row items-center justify-between">
        <View className="flex-row items-center">
          <View className="w-12 h-12 rounded-full bg-primary/20 items-center justify-center mr-3 border border-primary/30">
            <Text className="text-primary text-lg font-bold">
              {preferences.language === "ar" ? "م" : "U"}
            </Text>
          </View>
          <View>
            <Text className="text-text-primary text-base font-bold">
              {t("settings.profile.name")}
            </Text>
            <Text className="text-text-secondary text-xs mt-0.5">
              {t("settings.profile.subtitle")}
            </Text>
          </View>
        </View>
        <View className="bg-primary/10 border border-primary/25 rounded-sm px-2 py-0.5">
          <Text className="text-primary text-[10px] font-bold uppercase tracking-wide">
            {t("settings.profile.badge")}
          </Text>
        </View>
      </Card>

      {/* General Settings Card */}
      <Text className="text-text-primary text-sm font-bold mb-3 pl-1">
        {t("settings.general")}
      </Text>
      
      <Card variant="default" className="p-0 mb-6 overflow-hidden">
        {/* Currency Row */}
        <View className="flex-row items-center justify-between p-4 border-b border-border">
          <View className="flex-row items-center flex-1 pr-4">
            <Globe size={18} color="#A1A1AA" />
            <View className="ml-3">
              <Text className="text-text-primary text-sm font-semibold">
                {t("settings.currency.title")}
              </Text>
              <Text className="text-text-secondary text-xs mt-0.5">
                {t("settings.currency.desc")}
              </Text>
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

        {/* Language Row */}
        <View className="flex-row items-center justify-between p-4 border-b border-border">
          <View className="flex-row items-center flex-1 pr-4">
            <Languages size={18} color="#A1A1AA" />
            <View className="ml-3">
              <Text className="text-text-primary text-sm font-semibold">
                {t("settings.language.title")}
              </Text>
              <Text className="text-text-secondary text-xs mt-0.5">
                {t("settings.language.desc")}
              </Text>
            </View>
          </View>
          
          <View className="flex-row gap-1 bg-elevated p-0.5 rounded-sm">
            {[
              { code: "en", label: "English" },
              { code: "ar", label: "العربية" },
            ].map((lang) => {
              const isSelected = preferences.language === lang.code;
              return (
                <Pressable
                  key={lang.code}
                  onPress={() => {
                    selection();
                    setLanguage(lang.code as "en" | "ar");
                  }}
                  className={`px-2.5 py-1 rounded-sm ${
                    isSelected ? "bg-surface" : ""
                  }`}
                >
                  <Text
                    className={`text-[10px] font-bold ${
                      isSelected ? "text-primary" : "text-text-secondary"
                    }`}
                  >
                    {lang.label}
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
              <Text className="text-text-primary text-sm font-semibold">
                {t("settings.haptics.title")}
              </Text>
              <Text className="text-text-secondary text-xs mt-0.5">
                {t("settings.haptics.desc")}
              </Text>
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
        {t("settings.developer")}
      </Text>
      
      <Card variant="default" className="p-4 mb-6">
        <View className="flex-row items-center mb-3">
          <Database size={18} color="#A1A1AA" />
          <Text className="text-text-primary text-sm font-semibold ml-3">
            {t("settings.seeding.title")}
          </Text>
        </View>
        
        <Text className="text-text-secondary text-xs mb-4">
          {t("settings.seeding.desc")}
        </Text>

        <View className="flex-row gap-3">
          <Button
            label={t("settings.seeding.seedBtn")}
            onPress={handleSeedData}
            variant="secondary"
            size="sm"
            className="flex-1"
          />
          <Button
            label={t("settings.seeding.clearBtn")}
            onPress={handleClearData}
            variant="outline"
            size="sm"
            className="flex-1 border-danger/30"
          />
        </View>
      </Card>

      {/* Version Card */}
      <View className="items-center py-6">
        <Text className="text-text-muted text-xs">
          {t("settings.version", { version: "1.0.0" })}
        </Text>
        <Text className="text-text-muted text-[10px] mt-1">
          {t("settings.footerNote")}
        </Text>
      </View>
    </ScreenContainer>
  );
}
