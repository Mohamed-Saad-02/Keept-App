import { ChevronLeft, ChevronRight, Plus, Wallet } from "lucide-react-native";
import { useState } from "react";
import { FlatList, Pressable, RefreshControl, Text, View } from "react-native";
import { Button } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/EmptyState";
import { ScreenContainer } from "../../components/ui/ScreenContainer";
import { BudgetCard } from "../../features/budgets/components/BudgetCard";
import { BudgetInsightsCard } from "../../features/budgets/components/BudgetInsightsCard";
import { BudgetModal } from "../../features/budgets/components/BudgetModal";
import { BudgetOverview } from "../../features/budgets/components/BudgetOverview";
import { useBudgets } from "../../features/budgets/hooks/useBudgets";
import { useHaptics } from "../../hooks/useHaptics";
import { useTranslation } from "../../lib/i18n";
import { Budget } from "../../types";

export default function BudgetsScreen() {
  const { impact, selection } = useHaptics();
  const { t, language } = useTranslation();

  // Active calendar cycle navigation
  const [activeDate, setActiveDate] = useState(new Date());
  const activeMonth = activeDate.getMonth();
  const activeYear = activeDate.getFullYear();

  // Modal control states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBudget, setSelectedBudget] = useState<Budget | undefined>(
    undefined,
  );
  const [refreshing, setRefreshing] = useState(false);

  // Retrieve calculated budget progress, summary, and insights reactively
  const { budgets, budgetSummary, budgetInsights } = useBudgets(
    activeMonth,
    activeYear,
  );

  const handlePrevMonth = () => {
    selection();
    setActiveDate(new Date(activeYear, activeMonth - 1, 1));
  };

  const handleNextMonth = () => {
    selection();
    setActiveDate(new Date(activeYear, activeMonth + 1, 1));
  };

  const handleOpenCreateModal = () => {
    setSelectedBudget(undefined);
    setIsModalOpen(true);
    impact("light");
  };

  const handleOpenEditModal = (budget: Budget) => {
    setSelectedBudget(budget);
    setIsModalOpen(true);
    impact("light");
  };

  const handleRefresh = () => {
    setRefreshing(true);
    selection();
    setTimeout(() => {
      setRefreshing(false);
    }, 800);
  };

  const getMonthName = (monthIdx: number) => {
    const monthsEn = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    const monthsAr = [
      "يناير",
      "فبراير",
      "مارس",
      "أبريل",
      "مايو",
      "يونيو",
      "يوليو",
      "أغسطس",
      "سبتمبر",
      "أكتوبر",
      "نوفمبر",
      "ديسمبر",
    ];
    return language === "ar" ? monthsAr[monthIdx] : monthsEn[monthIdx];
  };

  const renderHeader = () => (
    <View className="mb-4">
      {/* Title & Add CTA */}
      <View className="flex-row items-center justify-between mb-5">
        <View>
          <Text className="text-text-secondary text-xs font-semibold uppercase tracking-wider">
            {t("settings.preferences")}
          </Text>
          <Text className="text-text-primary text-2xl font-black mt-0.5">
            {t("budgets.title")}
          </Text>
        </View>

        <Button
          label={t("budgets.newBudget")}
          onPress={handleOpenCreateModal}
          variant="primary"
          size="sm"
          leftIcon={<Plus size={14} color="#09090B" className="mr-1" />}
        />
      </View>

      {/* Cycle Month Selector */}
      <View className="flex-row items-center justify-between bg-elevated border border-border p-2.5 rounded-md mb-6">
        <Pressable
          onPress={handlePrevMonth}
          className="w-10 h-10 rounded-sm bg-surface items-center justify-center border border-border/20 active:opacity-75"
        >
          <ChevronLeft size={20} color="#F4F4F5" />
        </Pressable>

        <Text className="text-text-primary text-base font-extrabold">
          {getMonthName(activeMonth)} {activeYear}
        </Text>

        <Pressable
          onPress={handleNextMonth}
          className="w-10 h-10 rounded-sm bg-surface items-center justify-center border border-border/20 active:opacity-75"
        >
          <ChevronRight size={20} color="#F4F4F5" />
        </Pressable>
      </View>

      {/* Overview Analytics Dashboard */}
      {budgets.length > 0 && <BudgetOverview summary={budgetSummary} />}

      {/* Dynamic Pacing & Warning Insights Feed */}
      {budgetInsights.length > 0 && (
        <View className="mb-4">
          <Text className="text-text-primary text-base font-bold mb-3.5">
            {t("budgets.budgetInsights")}
          </Text>
          {budgetInsights.map((insight, idx) => (
            <BudgetInsightsCard
              key={insight.id}
              insight={insight}
              index={idx}
            />
          ))}
        </View>
      )}

      {/* Header List Title */}
      {budgets.length > 0 && (
        <Text className="text-text-primary text-base font-bold mb-4">
          {t("budgets.categoryBudgets")}
        </Text>
      )}
    </View>
  );

  return (
    <ScreenContainer scrollable={false} edges={["top", "left", "right"]}>
      <FlatList
        data={budgets}
        keyExtractor={(item) => item.budget.id}
        renderItem={({ item }) => (
          <BudgetCard
            progress={item}
            onPress={() => handleOpenEditModal(item.budget)}
          />
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          <View className="mt-8">
            <EmptyState
              title={t("budgets.emptyState.title")}
              description={t("budgets.emptyState.descriptionCycle", {
                month: getMonthName(activeMonth),
                year: activeYear,
              })}
              icon={Wallet}
              actionLabel={t("budgets.emptyState.action")}
              onAction={handleOpenCreateModal}
            />
          </View>
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#8B5CF6"
            colors={["#8B5CF6"]}
          />
        }
      />

      {/* Create / Edit Budget Sheet Modal */}
      <BudgetModal
        visible={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        budget={selectedBudget}
        activeMonth={activeMonth}
        activeYear={activeYear}
      />
    </ScreenContainer>
  );
}
