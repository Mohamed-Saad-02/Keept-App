import { Tabs, router } from "expo-router";
import {
  BarChart3,
  Home,
  Plus,
  Settings as SettingsIcon,
  Wallet,
} from "lucide-react-native";
import { Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHaptics } from "../../hooks/useHaptics";
import { useTranslation } from "../../lib/i18n";

export default function TabLayout() {
  const { impact } = useHaptics();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#10B981", // Emerald 500
        tabBarInactiveTintColor: "#71717A", // Zinc 500
        tabBarStyle: {
          backgroundColor: "#18181B", // Zinc 900
          borderTopWidth: 1,
          borderTopColor: "#27272A", // Zinc 800
          height: (Platform.OS === "ios" ? 88 : 64) + insets.bottom,
          paddingBottom: (Platform.OS === "ios" ? 30 : 12) + insets.bottom,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "500",
        },
      }}
    >
      {/* Home Tab */}
      <Tabs.Screen
        name="index"
        options={{
          title: t("tabs.home"),
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
        }}
      />

      {/* Analytics Tab */}
      <Tabs.Screen
        name="analytics"
        options={{
          title: t("tabs.analytics"),
          tabBarIcon: ({ color, size }) => (
            <BarChart3 size={size} color={color} />
          ),
        }}
      />

      {/* Intercepted central Add Transaction Button */}
      <Tabs.Screen
        name="add-placeholder"
        options={{
          title: t("common.add"),
          tabBarButton: () => (
            <Pressable
              onPress={() => {
                impact();
                router.push("/add-transaction-modal");
              }}
              className="flex-1 items-center justify-center -mt-5"
            >
              <View className="w-14 h-14 rounded-full bg-primary items-center justify-center shadow-glow border-4 border-background">
                <Plus size={26} color="#09090B" strokeWidth={2.5} />
              </View>
            </Pressable>
          ),
        }}
      />

      {/* Budgets Tab */}
      <Tabs.Screen
        name="budgets"
        options={{
          title: t("tabs.budgets"),
          tabBarIcon: ({ color, size }) => <Wallet size={size} color={color} />,
        }}
      />

      {/* Settings Tab */}
      <Tabs.Screen
        name="settings"
        options={{
          title: t("tabs.settings"),
          tabBarIcon: ({ color, size }) => (
            <SettingsIcon size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
