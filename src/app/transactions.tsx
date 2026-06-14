import React, { useState, useMemo, useEffect, useCallback } from "react";
import { View, Text, FlatList, Pressable, ScrollView, TextInput } from "react-native";
import { router } from "expo-router";
import { Search, SlidersHorizontal, ArrowLeft, RotateCcw, Calendar, Check, AlertCircle, X } from "lucide-react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { useTransactionStore } from "../store/transactionStore";
import { useSettingsStore } from "../store/settingsStore";
import { ScreenContainer } from "../components/ui/ScreenContainer";
import { TransactionCard } from "../components/cards/TransactionCard";
import { EmptyState } from "../components/ui/EmptyState";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Modal } from "../components/ui/Modal";
import { Input } from "../components/ui/Input";
import { useHaptics } from "../hooks/useHaptics";
import { formatCurrency } from "../utils/formatters";
import {
  filterTransactions,
  groupTransactionsByDate,
  flattenGroupedTransactions,
  getHeaderIndices,
  ListItem,
} from "../features/transactions/domain/transactionHelpers";

export default function TransactionsScreen() {
  const {
    transactions,
    categories,
    filters,
    setFilters,
    resetFilters,
    deleteTransaction,
    lastDeletedTransaction,
    undoDelete,
    clearLastDeleted,
  } = useTransactionStore();
  const { preferences } = useSettingsStore();
  const { impact, selection, notification } = useHaptics();

  // Search input state for debouncing
  const [searchVal, setSearchVal] = useState(filters.searchQuery);
  const [prevSearchQuery, setPrevSearchQuery] = useState(filters.searchQuery);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  // Sync internal search input with store filter state (e.g. if reset is clicked)
  if (filters.searchQuery !== prevSearchQuery) {
    setPrevSearchQuery(filters.searchQuery);
    setSearchVal(filters.searchQuery);
  }

  // Debounce search query updates
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      setFilters({ searchQuery: searchVal });
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchVal]);

  // Animated Y position for slide-up Undo Toast
  const toastY = useSharedValue(120);

  useEffect(() => {
    let timer: any;
    if (lastDeletedTransaction) {
      // Slide up
      toastY.value = withSpring(0, { damping: 15, stiffness: 120 });
      // Clear toast and finalize delete after 4 seconds
      timer = setTimeout(() => {
        toastY.value = withTiming(120, { duration: 200 }, () => {
          runOnJS(clearLastDeleted)();
        });
      }, 4000);
    } else {
      // Slide down
      toastY.value = withTiming(120, { duration: 200 });
    }
    return () => clearTimeout(timer);
  }, [lastDeletedTransaction]);

  const animatedToastStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: toastY.value }],
  }));

  // Perform filtering and grouping
  const filteredAndFlattenedList = useMemo(() => {
    const filtered = filterTransactions(transactions, filters, categories);
    const grouped = groupTransactionsByDate(filtered);
    const flattened = flattenGroupedTransactions(grouped);
    const stickyIndices = getHeaderIndices(flattened);
    
    return { list: flattened, stickyIndices };
  }, [transactions, filters, categories]);

  const handleCategoryPillPress = (catId: string) => {
    selection();
    // Toggle filter
    if (filters.categoryId === catId) {
      setFilters({ categoryId: "" });
    } else {
      setFilters({ categoryId: catId });
    }
  };

  const handleEditPress = (txId: string) => {
    impact();
    // Navigate to add-transaction-modal with query parameters
    router.push({
      pathname: "/add-transaction-modal" as any,
      params: { id: txId },
    });
  };

  const handleUndoPress = () => {
    selection();
    undoDelete();
    notification("success");
  };

  // Advanced Filter bottom sheet options
  const handleTypeFilterSelect = (type: "expense" | "income" | "all") => {
    selection();
    setFilters({ type });
  };

  const renderFilterModal = () => (
    <Modal
      visible={isFilterModalOpen}
      onClose={() => setIsFilterModalOpen(false)}
      title="Filter Transactions"
    >
      <ScrollView showsVerticalScrollIndicator={false} className="space-y-5">
        {/* Transaction Type Filter */}
        <Text className="text-text-secondary text-sm font-semibold mb-2">
          Flow Type
        </Text>
        <View className="flex-row bg-surface p-1 rounded-md border border-border mb-4">
          {(["all", "expense", "income"] as const).map((t) => {
            const isSelected = filters.type === t;
            return (
              <Pressable
                key={t}
                onPress={() => handleTypeFilterSelect(t)}
                className={`flex-1 py-2 rounded-sm items-center ${
                  isSelected ? "bg-elevated" : ""
                }`}
              >
                <Text
                  className={`text-xs capitalize font-semibold ${
                    isSelected ? "text-primary" : "text-text-secondary"
                  }`}
                >
                  {t}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Date Filters */}
        <Text className="text-text-secondary text-sm font-semibold mb-2">
          Date Scope
        </Text>
        <View className="flex-row gap-3 mb-4">
          <View className="flex-1">
            <Input
              label="Start Date"
              placeholder="YYYY-MM-DD"
              value={filters.startDate || ""}
              onChangeText={(txt) => setFilters({ startDate: txt || null })}
              helperText="Format YYYY-MM-DD"
            />
          </View>
          <View className="flex-1">
            <Input
              label="End Date"
              placeholder="YYYY-MM-DD"
              value={filters.endDate || ""}
              onChangeText={(txt) => setFilters({ endDate: txt || null })}
              helperText="Format YYYY-MM-DD"
            />
          </View>
        </View>

        {/* Reset Buttons */}
        <View className="flex-row gap-3 mt-4">
          <Button
            label="Clear All"
            onPress={() => {
              selection();
              resetFilters();
            }}
            variant="outline"
            className="flex-1 border-border-light"
          />
          <Button
            label="Apply Filters"
            onPress={() => {
              impact();
              setIsFilterModalOpen(false);
            }}
            variant="primary"
            className="flex-1"
          />
        </View>
      </ScrollView>
    </Modal>
  );

  return (
    <ScreenContainer scrollable={false} edges={["top", "left", "right"]}>
      {/* Search and Filters Header */}
      <View className="flex-row items-center justify-between mb-4 mt-2">
        <Pressable
          onPress={() => {
            impact();
            router.back();
          }}
          className="p-1 rounded-sm active:bg-surface"
        >
          <ArrowLeft size={24} color="#F4F4F5" />
        </Pressable>
        
        <Text className="text-text-primary text-lg font-bold">
          Transactions
        </Text>
        
        <Pressable
          onPress={() => {
            impact();
            setIsFilterModalOpen(true);
          }}
          className={`p-2 rounded-sm active:bg-surface ${
            filters.type !== "all" || filters.startDate || filters.endDate
              ? "bg-primary/10 border border-primary/20"
              : ""
          }`}
        >
          <SlidersHorizontal
            size={18}
            color={
              filters.type !== "all" || filters.startDate || filters.endDate
                ? "#10B981"
                : "#F4F4F5"
            }
          />
        </Pressable>
      </View>

      {/* Search Input and quick shortcuts */}
      <View className="mb-4 flex-row items-center border border-border bg-surface rounded-md px-3 h-12">
        <Search size={18} color="#71717A" />
        <TextInput
          placeholder="Search note, payee, or category..."
          placeholderTextColor="#71717A"
          value={searchVal}
          onChangeText={setSearchVal}
          className="flex-1 text-text-primary ml-2.5 text-sm font-normal"
        />
        {searchVal.length > 0 && (
          <Pressable
            onPress={() => setSearchVal("")}
            className="p-1"
          >
            <X size={16} color="#71717A" />
          </Pressable>
        )}
      </View>

      {/* Categories slider shortcut */}
      <View className="mb-5">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 2 }}
        >
          {/* All category pill */}
          <Pressable
            onPress={() => {
              selection();
              setFilters({ categoryId: "" });
            }}
            className={`px-4 py-2 rounded-sm border mr-2 ${
              !filters.categoryId
                ? "bg-primary/10 border-primary"
                : "bg-surface border-border"
            }`}
          >
            <Text
              className={`text-xs font-semibold ${
                !filters.categoryId ? "text-primary" : "text-text-secondary"
              }`}
            >
              All Categories
            </Text>
          </Pressable>

          {/* Individual Category pills */}
          {categories.map((cat) => {
            const isSelected = filters.categoryId === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => handleCategoryPillPress(cat.id)}
                style={{
                  borderColor: isSelected ? cat.color : "#27272A",
                  backgroundColor: isSelected ? `${cat.color}15` : "#18181B",
                }}
                className={`px-4 py-2 rounded-sm border mr-2`}
              >
                <Text
                  style={{ color: isSelected ? cat.color : "#A1A1AA" }}
                  className="text-xs font-semibold"
                >
                  {cat.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Transaction List */}
      <FlatList
        data={filteredAndFlattenedList.list}
        keyExtractor={(item) => item.id}
        stickyHeaderIndices={filteredAndFlattenedList.stickyIndices}
        renderItem={({ item }) => {
          if (item.type === "header") {
            return (
              <View className="bg-background py-2 px-1 border-b border-border/10">
                <Text className="text-text-secondary text-xs font-bold uppercase tracking-widest">
                  {item.title}
                </Text>
              </View>
            );
          }
          
          const category = categories.find((c) => c.id === item.data.categoryId);
          return (
            <TransactionCard
              transaction={item.data}
              category={category}
              onPress={() => handleEditPress(item.id)}
              onDelete={() => deleteTransaction(item.id)}
            />
          );
        }}
        ListEmptyComponent={
          <EmptyState
            title="No Matching Transactions"
            description="Adjust your search keywords or reset active filters to view records."
            icon={SlidersHorizontal}
            actionLabel="Reset Search Filters"
            onAction={() => {
              selection();
              resetFilters();
              setSearchVal("");
            }}
          />
        }
        showsVerticalScrollIndicator={false}
        // FlatList optimization properties
        removeClippedSubviews={true}
        maxToRenderPerBatch={8}
        windowSize={5}
        initialNumToRender={10}
        contentContainerStyle={{ paddingBottom: 100 }}
      />

      {/* Revolut-style Animated Undo Toast Banner */}
      <Animated.View
        style={[animatedToastStyle]}
        className="absolute bottom-6 left-4 right-4 bg-surface border border-border-light rounded-md p-4 flex-row items-center justify-between shadow-premium z-50"
      >
        <View className="flex-row items-center flex-1 pr-4">
          <AlertCircle size={20} color="#F59E0B" />
          <Text
            numberOfLines={1}
            className="text-text-primary text-sm font-semibold ml-3 flex-1"
          >
            Deleted: {lastDeletedTransaction?.title}
          </Text>
        </View>
        
        <Pressable
          onPress={handleUndoPress}
          className="bg-primary px-4 py-2 rounded-sm active:opacity-90"
        >
          <Text className="text-background font-bold text-xs">Undo</Text>
        </Pressable>
      </Animated.View>

      {renderFilterModal()}
    </ScreenContainer>
  );
}
