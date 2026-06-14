import React, { useEffect } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { router, useLocalSearchParams } from "expo-router";
import { X } from "lucide-react-native";
import { useTransactionStore } from "../store/transactionStore";
import { ScreenContainer } from "../components/ui/ScreenContainer";
import { Input } from "../components/ui/Input";
import { Button } from "../components/ui/Button";
import { Header } from "../components/ui/Header";
import { CategorySelector } from "../features/transactions/components/CategorySelector";
import { useHaptics } from "../hooks/useHaptics";

// Zod Schema definition
const transactionFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(40, "Title is too long"),
  amount: z
    .string()
    .min(1, "Amount is required")
    .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
      message: "Amount must be a positive number",
    }),
  type: z.enum(["income", "expense"]),
  categoryId: z.string().min(1, "Please select a category"),
  note: z.string().max(100, "Note is too long").optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
});

type TransactionFormValues = z.infer<typeof transactionFormSchema>;

export default function AddTransactionModal() {
  const { categories, transactions, addTransaction, updateTransaction } = useTransactionStore();
  const { impact, notification, selection } = useHaptics();
  
  // Expo Router search parameters check if opening in Edit mode or Quick Action trigger
  const { id, type } = useLocalSearchParams<{ id?: string; type?: "income" | "expense" }>();
  const isEditing = !!id;

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: {
      title: "",
      amount: "",
      type: "expense",
      categoryId: "",
      note: "",
      date: new Date().toISOString().split("T")[0],
    },
  });

  const activeType = watch("type");
  const selectedCategoryId = watch("categoryId");

  // Pre-set transaction flow type from Quick Action triggers
  useEffect(() => {
    if (!isEditing && type && (type === "income" || type === "expense")) {
      setValue("type", type);
    }
  }, [isEditing, type]);

  // Fetch editing transaction values on load if present
  useEffect(() => {
    if (isEditing && id) {
      const editingTx = transactions.find((t) => t.id === id);
      if (editingTx) {
        setValue("title", editingTx.title);
        setValue("amount", editingTx.amount.toString());
        setValue("type", editingTx.type);
        setValue("categoryId", editingTx.categoryId);
        setValue("note", editingTx.note || "");
        setValue("date", editingTx.date);
      }
    }
  }, [isEditing, id, transactions]);

  // Filter categories by selected type (income/expense)
  const filteredCategories = categories.filter((c) => c.type === activeType);

  // Auto-select first category when switching transaction types (Only if not in initial edit loading phase)
  const handleTypeSelect = (type: "expense" | "income") => {
    selection();
    setValue("type", type);
    const cats = categories.filter((c) => c.type === type);
    if (cats.length > 0) {
      setValue("categoryId", cats[0].id);
    } else {
      setValue("categoryId", "");
    }
  };

  const onSubmit = (data: TransactionFormValues) => {
    const payload = {
      title: data.title.trim(),
      amount: parseFloat(data.amount),
      type: data.type,
      categoryId: data.categoryId,
      note: data.note?.trim() || undefined,
      date: data.date,
    };

    if (isEditing && id) {
      updateTransaction(id, payload);
      notification("success");
    } else {
      addTransaction(payload);
      notification("success");
    }

    router.back();
  };

  return (
    <ScreenContainer scrollable={true} edges={["top", "left", "right", "bottom"]}>
      {/* Custom Modal Navigation Header */}
      <Header
        title={isEditing ? "Edit Transaction" : "Add Transaction"}
        rightAction={
          <Pressable
            onPress={() => {
              impact();
              router.back();
            }}
            className="p-1 rounded-sm active:bg-surface"
            accessibilityLabel="Close modal"
          >
            <X size={22} color="#A1A1AA" />
          </Pressable>
        }
      />

      <View className="flex-1 mt-4">
        {/* Toggle between Expense and Income */}
        <View className="flex-row bg-surface p-1 rounded-md border border-border mb-6">
          <Pressable
            onPress={() => handleTypeSelect("expense")}
            className={`flex-1 py-2.5 rounded-sm items-center ${
              activeType === "expense" ? "bg-elevated" : ""
            }`}
          >
            <Text
              className={`text-sm font-semibold ${
                activeType === "expense" ? "text-danger" : "text-text-secondary"
              }`}
            >
              Expense
            </Text>
          </Pressable>
          
          <Pressable
            onPress={() => handleTypeSelect("income")}
            className={`flex-1 py-2.5 rounded-sm items-center ${
              activeType === "income" ? "bg-elevated" : ""
            }`}
          >
            <Text
              className={`text-sm font-semibold ${
                activeType === "income" ? "text-primary" : "text-text-secondary"
              }`}
            >
              Income
            </Text>
          </Pressable>
        </View>

        {/* Input Fields */}
        <Controller
          control={control}
          name="amount"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Amount"
              placeholder="0.00"
              keyboardType="numeric"
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              error={errors.amount?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="title"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Payee / Description"
              placeholder="e.g. Starbucks, Client Salary"
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              error={errors.title?.message}
            />
          )}
        />

        {/* Reusable Grid Category Selector Component */}
        <Text className="text-text-secondary text-sm font-medium mb-3 pl-0.5">
          Category
        </Text>
        <CategorySelector
          categories={filteredCategories}
          selectedId={selectedCategoryId}
          onSelect={(catId) => setValue("categoryId", catId)}
        />
        {errors.categoryId && (
          <Text className="text-danger text-xs mt-2 mb-4 pl-0.5 font-medium">
            {errors.categoryId.message}
          </Text>
        )}

        <View className="mt-4">
          <Controller
            control={control}
            name="date"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Transaction Date"
                placeholder="YYYY-MM-DD"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.date?.message}
                helperText="Date must match YYYY-MM-DD format"
              />
            )}
          />
        </View>

        <Controller
          control={control}
          name="note"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Memo / Notes (Optional)"
              placeholder="e.g. Birthday dinner celebration"
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              error={errors.note?.message}
            />
          )}
        />

        {/* Save Button */}
        <Button
          label={isEditing ? "Save Changes" : "Save Transaction"}
          onPress={handleSubmit(onSubmit)}
          variant="primary"
          className="w-full mt-6 mb-8"
        />
      </View>
    </ScreenContainer>
  );
}
