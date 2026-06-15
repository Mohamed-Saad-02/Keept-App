import { router } from "expo-router";
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  List,
  Percent,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react-native";
import { useMemo, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { TransactionCard } from "../../components/cards/TransactionCard";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ScreenContainer } from "../../components/ui/ScreenContainer";
import { CategoryBreakdown } from "../../features/analytics/components/CategoryBreakdown";
import { InsightsCard } from "../../features/analytics/components/InsightsCard";
import { MonthlyTrendChart } from "../../features/analytics/components/MonthlyTrendChart";
import { useAnalytics } from "../../features/analytics/hooks/useAnalytics";
import { useHaptics } from "../../hooks/useHaptics";
import { useSettingsStore } from "../../store/settingsStore";
import { useTransactionStore } from "../../store/transactionStore";
import { formatCurrency } from "../../utils/formatters";

import { cn } from "@/utils/helper";
import { useTranslation } from "../../lib/i18n";

export default function HomeDashboard() {
  const { transactions, categories, addTransaction, createBudget, resetAll } =
    useTransactionStore();
  const { preferences } = useSettingsStore();
  const { impact, selection } = useHaptics();
  const [refreshing, setRefreshing] = useState(false);
  const { t } = useTranslation();

  // Aggregate all metrics and insights using custom hook
  const { summary, categoryBreakdown, monthlyTrend, insights } = useAnalytics();

  // Dynamic greetings based on hours of day
  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return t("dashboard.greetings.morning");
    if (hr < 18) return t("dashboard.greetings.afternoon");
    return t("dashboard.greetings.evening");
  };

  // Pull-to-refresh emulation
  const handleRefresh = () => {
    setRefreshing(true);
    selection();
    setTimeout(() => {
      setRefreshing(false);
    }, 800);
  };

  // Seeding tool for reviewing UI foundation
  // const seedMockData = () => {
  //   impact();
  //   resetAll();

  //   // Seed Transactions
  //   MOCK_TRANSACTIONS.forEach((tx) => {
  //     addTransaction(tx);
  //   });

  //   // Seed Budgets
  //   MOCK_BUDGETS.forEach((b) => {
  //     createBudget(b);
  //   });
  // };

  const recentTransactions = useMemo(() => {
    return transactions.slice(0, 3); // Display top 3 recent entries on dashboard
  }, [transactions]);

  const renderQuickActions = () => (
    <View className="flex-row items-center justify-between mb-6 mt-2">
      {/* Quick Add Expense */}
      <Pressable
        onPress={() => {
          impact();
          router.push({
            pathname: "/add-transaction-modal",
            params: { type: "expense" },
          });
        }}
        className="items-center flex-1"
      >
        {({ pressed }) => (
          <>
            <View
              className={cn(
                "w-12 h-12 rounded-full items-center justify-center mb-1.5",
                pressed
                  ? "bg-danger/20 border-danger/25"
                  : "bg-danger/10 border-danger/25",
              )}
            >
              <ArrowDownRight size={22} color="#F43F5E" />
            </View>
            <Text className="text-[10px] text-text-secondary font-semibold text-center">
              {t("common.expenses")}
            </Text>
          </>
        )}
      </Pressable>

      {/* Quick Add Income */}
      <Pressable
        onPress={() => {
          impact();
          router.push({
            pathname: "/add-transaction-modal",
            params: { type: "income" },
          });
        }}
        className="items-center flex-1"
      >
        {({ pressed }) => (
          <>
            <View
              className={cn(
                "w-12 h-12 rounded-full items-center justify-center mb-1.5",
                pressed
                  ? "bg-primary/20 border-primary/25"
                  : "bg-primary/10 border-primary/25",
              )}
            >
              <ArrowUpRight size={22} color="#10B981" />
            </View>
            <Text className="text-[10px] text-text-secondary font-semibold text-center">
              {t("common.income")}
            </Text>
          </>
        )}
      </Pressable>

      {/* View History */}
      <Pressable
        onPress={() => {
          impact();
          router.push("/transactions");
        }}
        className="items-center flex-1"
      >
        {({ pressed }) => (
          <>
            <View
              className={cn(
                "w-12 h-12 rounded-full items-center justify-center mb-1.5",
                pressed
                  ? "bg-blue-500/20 border-blue-500/25"
                  : "bg-blue-500/10 border-blue-500/25",
              )}
            >
              <List size={22} color="#3B82F6" />
            </View>
            <Text className="text-[10px] text-text-secondary font-semibold text-center">
              {t("dashboard.actions.history")}
            </Text>
          </>
        )}
      </Pressable>

      {/* View Stats Tab */}
      <Pressable
        onPress={() => {
          impact();
          router.push("/analytics");
        }}
        className="items-center flex-1"
      >
        {({ pressed }) => (
          <>
            <View
              className={cn(
                "w-12 h-12 rounded-full items-center justify-center mb-1.5",
                pressed
                  ? "bg-violet-500/20 border-violet-500/25"
                  : "bg-violet-500/10 border-violet-500/25",
              )}
            >
              <BarChart3 size={22} color="#8B5CF6" />
            </View>
            <Text className="text-[10px] text-text-secondary font-semibold text-center">
              {t("dashboard.actions.viewStats")}
            </Text>
          </>
        )}
      </Pressable>
    </View>
  );

  const renderDashboardHeader = () => (
    <View className="mb-6">
      {/* Greetings Block */}
      <View className="flex-row items-center justify-between mb-5">
        <View>
          <Text className="text-text-secondary text-xs font-semibold uppercase tracking-wider">
            {getGreeting()}
          </Text>
          <Text className="text-text-primary text-2xl font-black mt-0.5">
            Vault.
          </Text>
        </View>

        {/* Seed mock data button - only visible when there are no transactions */}
        {/* {transactions.length > 0 && (
          <Pressable
            onPress={seedMockData}
            className="flex-row items-center bg-surface border border-border px-3 py-1.5 rounded-sm active:bg-elevated"
          >
            <RefreshCcw size={12} color="#A1A1AA" />
            <Text className="text-text-secondary text-xs ml-1.5 font-medium">
              {t("settings.seeding.seedBtn")}
            </Text>
          </Pressable>
        )} */}
      </View>

      {/* Financial Overview Summary Card Layout */}
      {/* Card 1: Total Balance */}
      <Card
        variant="elevated"
        className="p-5 bg-surface border-border-light relative overflow-hidden mb-3"
      >
        <View className="absolute -top-10 -right-10 w-24 h-24 rounded-full bg-primary/10 blur-xl" />
        <View className="flex-row items-center justify-between mb-1.5">
          <Text className="text-text-secondary text-xs font-medium">
            {t("dashboard.netWorth")}
          </Text>
          <Wallet size={16} color="#10B981" />
        </View>
        <Text
          numberOfLines={1}
          className="text-text-primary text-3xl font-black tracking-tight"
        >
          {formatCurrency(summary.totalBalance, preferences.currency)}
        </Text>
      </Card>

      {/* Card 2 & 3: Monthly Cashflow split */}
      <View className="flex-row gap-3 mb-3">
        <Card variant="default" className="flex-1 p-4">
          <View className="flex-row items-center mb-1">
            <TrendingUp size={14} color="#10B981" />
            <Text className="text-text-secondary text-[10px] ml-1 font-semibold uppercase tracking-wider">
              {t("common.income")}
            </Text>
          </View>
          <Text numberOfLines={1} className="text-primary text-base font-bold">
            {formatCurrency(summary.currentMonthIncome, preferences.currency)}
          </Text>
        </Card>

        <Card variant="default" className="flex-1 p-4">
          <View className="flex-row items-center mb-1">
            <TrendingDown size={14} color="#F43F5E" />
            <Text className="text-text-secondary text-[10px] ml-1 font-semibold uppercase tracking-wider">
              {t("common.expenses")}
            </Text>
          </View>
          <Text numberOfLines={1} className="text-danger text-base font-bold">
            {formatCurrency(summary.currentMonthExpenses, preferences.currency)}
          </Text>
        </Card>
      </View>

      {/* Card 4: Savings Rate Card */}
      <Card
        variant="default"
        className="p-4 mb-5 flex-row items-center justify-between"
      >
        <View className="flex-1 pr-4">
          <View className="flex-row items-center mb-1">
            <Percent size={13} color="#3B82F6" />
            <Text className="text-text-secondary text-[10px] ml-1 font-semibold uppercase tracking-wider">
              {t("dashboard.savingsRate")}
            </Text>
          </View>
          <Text className="text-text-secondary text-xs mt-1">
            {summary.savingsRate > 0
              ? t("dashboard.savedPercentage", {
                  percent: Math.round(summary.savingsRate),
                })
              : t("dashboard.noSavings")}
          </Text>
        </View>
        <View className="bg-blue-500/10 border border-blue-500/25 px-3 py-2 rounded-md">
          <Text className="text-blue-500 text-base font-extrabold text-center">
            {Math.max(Math.round(summary.savingsRate), 0)}%
          </Text>
        </View>
      </Card>

      {/* Quick Action pads */}
      {renderQuickActions()}

      {/* Dynamic Rule-based Insights feed */}
      {insights.length > 0 && (
        <View className="mb-4">
          <Text className="text-text-primary text-base font-bold mb-3">
            {t("dashboard.financialInsights")}
          </Text>
          {insights.slice(0, 3).map((ins, idx) => (
            <InsightsCard key={ins.id} insight={ins} index={idx} />
          ))}
        </View>
      )}

      {/* Comparative Monthly trends double-bar chart */}
      <MonthlyTrendChart trendData={monthlyTrend} />

      {/* Category breakdown rows (max 3 items) */}
      <View className="mb-4">
        <Text className="text-text-primary text-base font-bold mb-3">
          {t("analytics.topCategories")}
        </Text>
        <CategoryBreakdown breakdown={categoryBreakdown} limit={3} />
      </View>

      {/* Recent Activity title */}
      <View className="flex-row items-center justify-between mt-4 mb-2">
        <Text className="text-text-primary text-base font-bold">
          {t("dashboard.recentActivity")}
        </Text>
        {transactions.length > 0 && (
          <Pressable
            onPress={() => {
              impact();
              router.push("/transactions");
            }}
            className="px-2 py-1 active:opacity-75"
          >
            <Text className="text-primary text-xs font-semibold">
              {t("dashboard.seeAll")}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );

  return (
    <ScreenContainer scrollable={false} edges={["top", "left", "right"]}>
      <FlatList
        data={recentTransactions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const category = categories.find((c) => c.id === item.categoryId);
          return (
            <TransactionCard
              transaction={item}
              category={category}
              onPress={() => {
                impact();
                router.push({
                  pathname: "/add-transaction-modal",
                  params: { id: item.id },
                });
              }}
            />
          );
        }}
        ListHeaderComponent={renderDashboardHeader}
        ListEmptyComponent={
          <EmptyState
            title={t("dashboard.emptyState.title")}
            description={t("dashboard.emptyState.description")}
            icon={Wallet}
            actionLabel={t("dashboard.emptyState.action")}
            onAction={() => {
              impact();
              router.push({
                pathname: "/add-transaction-modal",
                params: { type: "expense" },
              });
            }}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
        refreshing={refreshing}
        onRefresh={handleRefresh}
      />
    </ScreenContainer>
  );
}
