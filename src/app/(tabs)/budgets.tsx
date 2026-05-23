import React, { useState, useMemo } from "react";
import { View, Text, FlatList, ScrollView, Pressable } from "react-native";
import { Plus, Wallet, Trash2 } from "lucide-react-native";
import { useTransactionStore } from "../../store/transactionStore";
import { ScreenContainer } from "../../components/ui/ScreenContainer";
import { BudgetCard } from "../../components/cards/BudgetCard";
import { EmptyState } from "../../components/ui/EmptyState";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { Input } from "../../components/ui/Input";
import { useHaptics } from "../../hooks/useHaptics";
import { Category, BudgetPeriod } from "../../types";

export default function BudgetsScreen() {
  const { budgets, categories, addBudget, deleteBudget } = useTransactionStore();
  const { impact, notification, selection } = useHaptics();

  // Create Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCatId, setSelectedCatId] = useState<string>("");
  const [limitAmount, setLimitAmount] = useState<string>("");
  const [period, setPeriod] = useState<BudgetPeriod>("monthly");
  const [error, setError] = useState<string>("");

  const handleOpenModal = () => {
    // Select first expense category by default
    const expenseCats = categories.filter((c) => c.type === "expense");
    if (expenseCats.length > 0) {
      setSelectedCatId(expenseCats[0].id);
    }
    setLimitAmount("");
    setPeriod("monthly");
    setError("");
    setIsModalOpen(true);
    impact();
  };

  const handleCreateBudget = () => {
    const amountNum = parseFloat(limitAmount);
    
    if (isNaN(amountNum) || amountNum <= 0) {
      setError("Please enter a valid amount greater than 0");
      notification("warning"); // Haptic warning
      return;
    }

    // Check if budget for category already exists
    const exists = budgets.some((b) => b.categoryId === selectedCatId && b.period === period);
    if (exists) {
      setError("A budget already exists for this category and period");
      notification("warning");
      return;
    }

    // Success
    addBudget({
      categoryId: selectedCatId,
      amountLimit: amountNum,
      period,
    });
    
    setIsModalOpen(false);
    notification("success"); // Haptic success
  };

  // Filter categories available to create budgets for (typically expenses)
  const expenseCategories = useMemo(() => {
    return categories.filter((c) => c.type === "expense");
  }, [categories]);

  const renderBudgetHeader = () => (
    <View className="mb-6 flex-row items-center justify-between">
      <View>
        <Text className="text-text-secondary text-xs font-semibold uppercase tracking-wider">
          Limits
        </Text>
        <Text className="text-text-primary text-2xl font-black mt-0.5">
          Budgets.
        </Text>
      </View>
      
      {budgets.length > 0 && (
        <Button
          label="New Budget"
          onPress={handleOpenModal}
          variant="primary"
          size="sm"
          leftIcon={<Plus size={14} color="#09090B" className="mr-1.5" />}
        />
      )}
    </View>
  );

  return (
    <ScreenContainer scrollable={false} edges={["top", "left", "right"]}>
      <FlatList
        data={budgets}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const category = categories.find((c) => c.id === item.categoryId);
          return (
            <View className="relative mb-1">
              <BudgetCard budget={item} category={category} />
              
              {/* Overlay delete button on press or details */}
              <Pressable
                onPress={() => {
                  impact();
                  deleteBudget(item.id);
                }}
                className="absolute right-4 top-4 w-7 h-7 bg-danger/10 border border-danger/20 rounded-sm items-center justify-center active:bg-danger/20"
                accessibilityLabel="Delete budget"
              >
                <Trash2 size={12} color="#F43F5E" />
              </Pressable>
            </View>
          );
        }}
        ListHeaderComponent={renderBudgetHeader}
        ListEmptyComponent={
          <EmptyState
            title="No Active Budgets"
            description="Set monthly caps on specific categories (like Food or Shopping) to keep your finances in check."
            icon={Wallet}
            actionLabel="Create Spending Budget"
            onAction={handleOpenModal}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      />

      {/* Create Budget Bottom Sheet */}
      <Modal
        visible={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Set Spending Limit"
      >
        <ScrollView showsVerticalScrollIndicator={false} className="space-y-4">
          
          {/* Limit Amount input */}
          <Input
            label="Limit Amount"
            placeholder="e.g. 500"
            keyboardType="numeric"
            value={limitAmount}
            onChangeText={(txt) => {
              setLimitAmount(txt);
              if (error) setError("");
            }}
            error={error || undefined}
          />

          {/* Category selection */}
          <Text className="text-text-secondary text-sm font-medium mb-2">
            Select Category
          </Text>
          <View className="flex-row flex-wrap gap-2 mb-4">
            {expenseCategories.map((cat) => {
              const isSelected = selectedCatId === cat.id;
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => {
                    selection();
                    setSelectedCatId(cat.id);
                    if (error) setError("");
                  }}
                  style={{
                    borderColor: isSelected ? cat.color : "#27272A",
                    backgroundColor: isSelected ? `${cat.color}15` : "#18181B",
                  }}
                  className="px-3.5 py-2 rounded-md border flex-row items-center mb-1"
                >
                  <View
                    style={{ backgroundColor: cat.color }}
                    className="w-2.5 h-2.5 rounded-full mr-2"
                  />
                  <Text
                    style={{ color: isSelected ? cat.color : "#A1A1AA" }}
                    className="text-xs font-semibold"
                  >
                    {cat.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Period Selection */}
          <Text className="text-text-secondary text-sm font-medium mb-2">
            Budget Cycle
          </Text>
          <View className="flex-row bg-elevated p-1 rounded-md border border-border mb-6">
            {(["weekly", "monthly", "yearly"] as BudgetPeriod[]).map((p) => {
              const isSelected = period === p;
              return (
                <Pressable
                  key={p}
                  onPress={() => {
                    selection();
                    setPeriod(p);
                  }}
                  className={`flex-1 py-2 rounded-sm items-center ${
                    isSelected ? "bg-surface" : ""
                  }`}
                >
                  <Text
                    className={`text-xs capitalize font-semibold ${
                      isSelected ? "text-primary" : "text-text-secondary"
                    }`}
                  >
                    {p}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Action CTA */}
          <Button
            label="Establish Budget"
            onPress={handleCreateBudget}
            variant="primary"
            className="w-full mt-4"
          />
        </ScrollView>
      </Modal>
    </ScreenContainer>
  );
}
