import React, { useEffect } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { router } from "expo-router";
import { X, Calendar } from "lucide-react-native";
import { useTransactionStore } from "../store/transactionStore";
import { ScreenContainer } from "../components/ui/ScreenContainer";
import { Input } from "../components/ui/Input";
import { Button } from "../components/ui/Button";
import { Header } from "../components/ui/Header";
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
  const { categories, addTransaction } = useTransactionStore();
  const { impact, notification, selection } = useHaptics();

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

  // Filter categories by selected type (income/expense)
  const filteredCategories = categories.filter((c) => c.type === activeType);

  // Auto-select first category when switching transaction types
  useEffect(() => {
    if (filteredCategories.length > 0) {
      setValue("categoryId", filteredCategories[0].id);
    } else {
      setValue("categoryId", "");
    }
  }, [activeType]);

  const onSubmit = (data: TransactionFormValues) => {
    addTransaction({
      title: data.title.trim(),
      amount: parseFloat(data.amount),
      type: data.type,
      categoryId: data.categoryId,
      note: data.note?.trim() || undefined,
      date: data.date,
    });

    notification("success"); // Haptic success
    router.back();
  };

  const handleTypeSelect = (type: "expense" | "income") => {
    selection();
    setValue("type", type);
  };

  return (
    <ScreenContainer scrollable={true} edges={["top", "left", "right", "bottom"]}>
      {/* Custom Modal Navigation Header */}
      <Header
        title="Add Transaction"
        rightAction={
          <Pressable
            onPress={() => {
              impact();
              router.back();
            }}
            className="p-1 rounded-sm active:bg-surface"
            accessibilityLabel="Close transaction modal"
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

        {/* Category Picker */}
        <Text className="text-text-secondary text-sm font-medium mb-2 pl-0.5">
          Category
        </Text>
        <View className="flex-row flex-wrap gap-2 mb-4">
          {filteredCategories.map((cat) => {
            const isSelected = selectedCategoryId === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => {
                  selection();
                  setValue("categoryId", cat.id);
                }}
                style={{
                  borderColor: isSelected ? cat.color : "#27272A",
                  backgroundColor: isSelected ? `${cat.color}15` : "#18181B",
                }}
                className="px-3.5 py-2.5 rounded-md border flex-row items-center mb-1"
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
        {errors.categoryId && (
          <Text className="text-danger text-xs -mt-2 mb-4 pl-0.5 font-medium">
            {errors.categoryId.message}
          </Text>
        )}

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
          label="Save Transaction"
          onPress={handleSubmit(onSubmit)}
          variant="primary"
          className="w-full mt-6 mb-8"
        />
      </View>
    </ScreenContainer>
  );
}
