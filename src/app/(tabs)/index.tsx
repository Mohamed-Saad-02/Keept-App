import React, { useMemo, useState } from "react";
import { View, Text, FlatList, Pressable } from "react-native";
import { Wallet, TrendingUp, TrendingDown, RefreshCcw } from "lucide-react-native";
import { useTransactionStore } from "../../store/transactionStore";
import { useSettingsStore } from "../../store/settingsStore";
import { ScreenContainer } from "../../components/ui/ScreenContainer";
import { TransactionCard } from "../../components/cards/TransactionCard";
import { EmptyState } from "../../components/ui/EmptyState";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { formatCurrency } from "../../utils/formatters";
import { useHaptics } from "../../hooks/useHaptics";
import { MOCK_TRANSACTIONS, MOCK_BUDGETS } from "../../utils/mockData";

export default function HomeDashboard() {
  const { transactions, categories, budgets, addTransaction, addBudget, resetAll } = useTransactionStore();
  const { preferences } = useSettingsStore();
  const { impact, selection } = useHaptics();
  const [refreshing, setRefreshing] = useState(false);

  // Memoized cashflow calculations
  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    
    transactions.forEach((tx) => {
      if (tx.type === "income") {
        income += tx.amount;
      } else {
        expense += tx.amount;
      }
    });

    return {
      income,
      expense,
      balance: income - expense,
    };
  }, [transactions]);

  // Pull-to-refresh emulation
  const handleRefresh = () => {
    setRefreshing(true);
    selection();
    setTimeout(() => {
      setRefreshing(false);
    }, 800);
  };

  // Seeding tool for reviewing UI foundation
  const seedMockData = () => {
    impact();
    resetAll();
    
    // Seed Transactions
    MOCK_TRANSACTIONS.forEach((tx) => {
      addTransaction(tx);
    });

    // Seed Budgets
    MOCK_BUDGETS.forEach((b) => {
      addBudget(b);
    });
  };

  const recentTransactions = useMemo(() => {
    return transactions.slice(0, 5); // Display top 5 recent entries
  }, [transactions]);

  const renderDashboardHeader = () => (
    <View className="mb-6">
      {/* Greetings Block */}
      <View className="flex-row items-center justify-between mb-5">
        <View>
          <Text className="text-text-secondary text-xs font-semibold uppercase tracking-wider">
            Overview
          </Text>
          <Text className="text-text-primary text-2xl font-black mt-0.5">
            Vault.
          </Text>
        </View>
        
        {transactions.length > 0 && (
          <Pressable
            onPress={seedMockData}
            className="flex-row items-center bg-surface border border-border px-3 py-1.5 rounded-sm active:bg-elevated"
          >
            <RefreshCcw size={12} color="#A1A1AA" />
            <Text className="text-text-secondary text-xs ml-1.5 font-medium">
              Reload Mock
            </Text>
          </Pressable>
        )}
      </View>

      {/* Main Net-Worth Display */}
      <Card variant="elevated" className="p-5 bg-surface border-border-light relative overflow-hidden mb-4">
        {/* Glow tint backdrop */}
        <View className="absolute -top-10 -right-10 w-24 h-24 rounded-full bg-primary/10 blur-xl" />
        
        <View className="flex-row items-center justify-between mb-1.5">
          <Text className="text-text-secondary text-xs font-medium">
            Total Balance
          </Text>
          <Wallet size={16} color="#10B981" />
        </View>

        <Text
          numberOfLines={1}
          className="text-text-primary text-3xl font-black tracking-tight mb-5"
        >
          {formatCurrency(totals.balance, preferences.currency)}
        </Text>

        <View className="flex-row items-center justify-between border-t border-border pt-4">
          {/* Income block */}
          <View className="flex-1 border-r border-border pr-2">
            <View className="flex-row items-center mb-1">
              <TrendingUp size={14} color="#10B981" />
              <Text className="text-text-secondary text-xs ml-1 font-medium">
                Income
              </Text>
            </View>
            <Text
              numberOfLines={1}
              className="text-primary text-base font-bold"
            >
              {formatCurrency(totals.income, preferences.currency)}
            </Text>
          </View>

          {/* Expense block */}
          <View className="flex-1 pl-4">
            <View className="flex-row items-center mb-1">
              <TrendingDown size={14} color="#F43F5E" />
              <Text className="text-text-secondary text-xs ml-1 font-medium">
                Expenses
              </Text>
            </View>
            <Text
              numberOfLines={1}
              className="text-danger text-base font-bold"
            >
              {formatCurrency(totals.expense, preferences.currency)}
            </Text>
          </View>
        </View>
      </Card>

      <Text className="text-text-primary text-base font-bold mt-4 mb-2">
        Recent Activity
      </Text>
    </View>
  );

  return (
    <ScreenContainer scrollable={false} edges={["top", "left", "right"]}>
      <FlatList
        data={recentTransactions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const category = categories.find((c) => c.id === item.categoryId);
          return <TransactionCard transaction={item} category={category} />;
        }}
        ListHeaderComponent={renderDashboardHeader}
        ListEmptyComponent={
          <EmptyState
            title="No Transactions Logged"
            description="Start managing your budgets effectively by adding your incomes or expenses."
            icon={Wallet}
            actionLabel="Seed Realistic Mock Data"
            onAction={seedMockData}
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
