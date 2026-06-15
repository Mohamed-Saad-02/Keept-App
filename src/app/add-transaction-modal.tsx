import { zodResolver } from "@hookform/resolvers/zod";
import { router, useLocalSearchParams } from "expo-router";
import { X } from "lucide-react-native";
import { useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable, Text, View } from "react-native";
import { z } from "zod";
import { Button } from "../components/ui/Button";
import { Header } from "../components/ui/Header";
import { Input } from "../components/ui/Input";
import { ScreenContainer } from "../components/ui/ScreenContainer";
import { CategorySelector } from "../features/transactions/components/CategorySelector";
import { useHaptics } from "../hooks/useHaptics";
import { useTransactionStore } from "../store/transactionStore";

import { useTranslation } from "../lib/i18n";

export default function AddTransactionModal() {
  const { categories, transactions, addTransaction, updateTransaction } =
    useTransactionStore();
  const { impact, notification, selection } = useHaptics();
  const { t, language } = useTranslation();

  // Expo Router search parameters check if opening in Edit mode or Quick Action trigger
  const { id, type } = useLocalSearchParams<{
    id?: string;
    type?: "income" | "expense";
  }>();
  const isEditing = !!id;

  // Dynamically memoized validation schema for language-aware error messages
  const transactionFormSchema = useMemo(() => {
    return z.object({
      title: z
        .string()
        .min(1, language === "ar" ? "الوصف مطلوب" : "Title is required")
        .max(40, language === "ar" ? "الوصف طويل جداً" : "Title is too long"),
      amount: z
        .string()
        .min(1, language === "ar" ? "المبلغ مطلوب" : "Amount is required")
        .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
          message:
            language === "ar"
              ? "يجب أن يكون المبلغ رقماً موجباً"
              : "Amount must be a positive number",
        }),
      type: z.enum(["income", "expense"]),
      categoryId: z
        .string()
        .min(
          1,
          language === "ar" ? "برجاء اختيار الفئة" : "Please select a category",
        ),
      note: z
        .string()
        .max(
          100,
          language === "ar" ? "الملاحظة طويلة جداً" : "Note is too long",
        )
        .optional(),
      date: z
        .string()
        .regex(
          /^\d{4}-\d{2}-\d{2}$/,
          language === "ar"
            ? "يجب أن يكون التاريخ بتنسيق YYYY-MM-DD"
            : "Date must be YYYY-MM-DD",
        ),
    });
  }, [language]);

  type TransactionFormValues = z.infer<typeof transactionFormSchema>;

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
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
        reset({
          title: editingTx.title,
          amount: editingTx.amount.toString(),
          type: editingTx.type,
          categoryId: editingTx.categoryId,
          note: editingTx.note || "",
          date: editingTx.date,
        });
      }
    }
  }, [isEditing, id, transactions, reset]);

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
    <ScreenContainer
      scrollable={true}
      edges={["top", "left", "right", "bottom"]}
    >
      {/* Custom Modal Navigation Header */}
      <Header
        title={
          isEditing
            ? t("modals.transaction.editTitle")
            : t("modals.transaction.createTitle")
        }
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
              {t("common.expenses")}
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
              {t("common.income")}
            </Text>
          </Pressable>
        </View>

        {/* Input Fields */}
        <Controller
          control={control}
          name="amount"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label={t("modals.transaction.amountLabel")}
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
              label={t("modals.transaction.titleLabel")}
              placeholder={t("modals.transaction.titlePlaceholder")}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              error={errors.title?.message}
            />
          )}
        />

        {/* Reusable Grid Category Selector Component */}
        <Text className="text-text-secondary text-sm font-medium mb-3 pl-0.5">
          {t("modals.transaction.categoryLabel")}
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
                label={t("modals.transaction.dateLabel")}
                placeholder="YYYY-MM-DD"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.date?.message}
                helperText={
                  language === "ar"
                    ? "يجب أن يتطابق التاريخ مع تنسيق YYYY-MM-DD"
                    : "Date must match YYYY-MM-DD format"
                }
              />
            )}
          />
        </View>

        <Controller
          control={control}
          name="note"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label={t("modals.transaction.noteLabel")}
              placeholder={t("modals.transaction.notePlaceholder")}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              error={errors.note?.message}
            />
          )}
        />

        {/* Save Button */}
        <Button
          label={
            isEditing
              ? t("modals.transaction.submitEdit")
              : t("modals.transaction.submitCreate")
          }
          onPress={handleSubmit(onSubmit)}
          variant="primary"
          className="w-full mt-6 mb-8"
        />
      </View>
    </ScreenContainer>
  );
}
