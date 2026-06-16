import { BarChart3, TrendingUp } from "lucide-react-native";
import React, { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { MiniChart } from "../../components/charts/MiniChart";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ScreenContainer } from "../../components/ui/ScreenContainer";
import { useHaptics } from "../../hooks/useHaptics";
import { useTranslation } from "../../lib/i18n";
import { useSettingsStore } from "../../store/settingsStore";
import { useTransactionStore } from "../../store/transactionStore";
import { formatCurrency } from "../../utils/formatters";

export default function AnalyticsScreen() {
  const { transactions, categories } = useTransactionStore();
  const { preferences } = useSettingsStore();
  const { selection } = useHaptics();
  const [activeTab, setActiveTab] = useState<"expense" | "income">("expense");
  const { t } = useTranslation();

  // Handle filter tap
  const handleTabChange = (type: "expense" | "income") => {
    selection();
    setActiveTab(type);
  };

  // 1. Calculate Daily Spending over the last 7 days
  const chartData = useMemo(() => {
    const data: number[] = [];
    const labels: string[] = [];
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];

      // Sum transactions for this day
      const dailySum = transactions
        .filter((t) => t.date === dateStr && t.type === activeTab)
        .reduce((sum, t) => sum + t.amount, 0);

      data.push(dailySum);
      labels.push(dayNames[d.getDay()]);
    }

    return { data, labels };
  }, [transactions, activeTab]);

  // 2. Calculate Category Breakdown
  const categoryBreakdown = useMemo(() => {
    const totalsMap: Record<string, number> = {};
    let grandTotal = 0;

    // Filter transactions by active tab
    const filteredTxs = transactions.filter((t) => t.type === activeTab);

    // Sum totals by category ID
    filteredTxs.forEach((tx) => {
      totalsMap[tx.categoryId] = (totalsMap[tx.categoryId] || 0) + tx.amount;
      grandTotal += tx.amount;
    });

    // Map to list item structures
    const breakdown = Object.entries(totalsMap)
      .map(([catId, amount]) => {
        const catObj = categories.find((c) => c.id === catId);
        return {
          id: catId,
          name: catObj?.name || "Uncategorized",
          color: catObj?.color || "#6B7280",
          amount,
          percentage: grandTotal > 0 ? (amount / grandTotal) * 100 : 0,
        };
      })
      .sort((a, b) => b.amount - a.amount); // Sort highest first

    return { items: breakdown, grandTotal };
  }, [transactions, categories, activeTab]);

  const hasTransactions =
    transactions.filter((t) => t.type === activeTab).length > 0;

  return (
    <ScreenContainer scrollable={true} edges={["top", "left", "right"]}>
      {/* Title */}
      <View className="mb-5">
        <Text className="text-text-secondary text-xs font-semibold uppercase tracking-wider">
          {t("tabs.analytics")}
        </Text>
        <Text className="text-text-primary text-2xl font-black mt-0.5">
          {t("analytics.title")}
        </Text>
      </View>

      {/* Segmented Filter Control */}
      <View className="flex-row bg-surface p-1 rounded-md border border-border mb-5">
        <Pressable
          onPress={() => handleTabChange("expense")}
          className={`flex-1 py-2.5 rounded-sm items-center ${
            activeTab === "expense" ? "bg-elevated" : ""
          }`}
        >
          <Text
            className={`text-sm font-semibold ${
              activeTab === "expense" ? "text-danger" : "text-text-secondary"
            }`}
          >
            {t("common.expenses")}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => handleTabChange("income")}
          className={`flex-1 py-2.5 rounded-sm items-center ${
            activeTab === "income" ? "bg-elevated" : ""
          }`}
        >
          <Text
            className={`text-sm font-semibold ${
              activeTab === "income" ? "text-primary" : "text-text-secondary"
            }`}
          >
            {t("common.income")}
          </Text>
        </Pressable>
      </View>

      {hasTransactions ? (
        <React.Fragment>
          {/* Daily Trend Sparkline */}
          <MiniChart
            data={chartData.data}
            labels={chartData.labels}
            color={activeTab === "expense" ? "#F43F5E" : "#10B981"}
            title={`${t("analytics.monthlyFlow")} (${
              activeTab === "expense" ? t("common.spent") : t("common.income")
            })`}
          />

          {/* Grand Total display */}
          <Card
            variant="outline"
            className="p-4 mb-6 flex-row items-center justify-between"
          >
            <View>
              <Text className="text-text-secondary text-xs font-medium">
                {activeTab === "expense"
                  ? t("analytics.totalSpent")
                  : t("common.income")}
              </Text>
              <Text className="text-text-primary text-xl font-bold mt-1">
                {formatCurrency(
                  categoryBreakdown.grandTotal,
                  preferences.currency,
                )}
              </Text>
            </View>
            <View
              className={`w-10 h-10 rounded-full items-center justify-center ${
                activeTab === "expense" ? "bg-danger/10" : "bg-primary/10"
              }`}
            >
              <TrendingUp
                size={20}
                color={activeTab === "expense" ? "#F43F5E" : "#10B981"}
              />
            </View>
          </Card>

          {/* Category breakdown listing */}
          <Text className="text-text-primary text-base font-bold mb-3">
            {t("analytics.breakdownTitle")}
          </Text>

          <View className="space-y-4 mb-8">
            {categoryBreakdown.items.map((item) => (
              <View
                key={item.id}
                className="bg-surface border border-border p-3.5 rounded-md mb-3"
              >
                <View className="flex-row justify-between items-center mb-2">
                  <View className="flex-row items-center flex-1 pr-2">
                    {/* Circle color indicator */}
                    <View
                      style={{ backgroundColor: item.color }}
                      className="w-3 h-3 rounded-full mr-2"
                    />
                    <Text className="text-text-primary text-sm font-semibold">
                      {item.name}
                    </Text>
                  </View>

                  <View className="items-end">
                    <Text className="text-text-primary text-sm font-bold">
                      {formatCurrency(item.amount, preferences.currency)}
                    </Text>
                    <Text className="text-text-muted text-[10px] font-medium mt-0.5">
                      {Math.round(item.percentage)}% {t("analytics.ofTotalExpenses")}
                    </Text>
                  </View>
                </View>

                {/* Progress bar */}
                <View className="w-full bg-elevated h-1.5 rounded-full overflow-hidden">
                  <View
                    style={{
                      width: `${item.percentage}%`,
                      backgroundColor: item.color,
                    }}
                    className="h-full rounded-full"
                  />
                </View>
              </View>
            ))}
          </View>
        </React.Fragment>
      ) : (
        <EmptyState
          title={t("analytics.emptyState.title")}
          description={t("analytics.emptyState.description")}
          icon={BarChart3}
        />
      )}
    </ScreenContainer>
  );
}
