import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2 } from "lucide-react-native";
import React, { useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable, ScrollView, Text, View } from "react-native";
import * as z from "zod";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { useHaptics } from "../../../hooks/useHaptics";
import { useTransactionStore } from "../../../store/transactionStore";
import { Budget } from "../../../types";

import { useTranslation } from "../../../lib/i18n";

export interface BudgetModalProps {
  visible: boolean;
  onClose: () => void;
  budget?: Budget; // If provided, we are in EDIT mode
  activeMonth: number;
  activeYear: number;
}

type BudgetFormData = {
  amount: string;
  categoryId: string;
};

export const BudgetModal: React.FC<BudgetModalProps> = ({
  visible,
  onClose,
  budget,
  activeMonth,
  activeYear,
}) => {
  const { categories, budgets, createBudget, updateBudget, deleteBudget } =
    useTransactionStore();
  const { impact, notification, selection } = useHaptics();
  const { t, language } = useTranslation();

  const isEditMode = !!budget;

  // Filter only expense categories
  const expenseCategories = useMemo(() => {
    return categories.filter((c) => c.type === "expense");
  }, [categories]);

  // Dynamically memoized validation schema for language-aware error messages
  const budgetFormSchema = useMemo(() => {
    return z.object({
      amount: z
        .string()
        .min(1, language === "ar" ? "المبلغ مطلوب" : "Amount is required")
        .refine(
          (val) => {
            const num = parseFloat(val);
            return !isNaN(num) && num > 0;
          },
          language === "ar"
            ? "يجب أن يكون المبلغ رقماً موجباً"
            : "Please enter a valid amount greater than 0",
        ),
      categoryId: z
        .string()
        .min(
          1,
          language === "ar" ? "برجاء اختيار الفئة" : "Please select a category",
        ),
    });
  }, [language]);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<BudgetFormData>({
    resolver: zodResolver(budgetFormSchema),
    defaultValues: {
      amount: "",
      categoryId: "",
    },
  });

  // Reset form when modal visibility changes or mode changes
  useEffect(() => {
    if (visible) {
      if (budget) {
        reset({
          amount: budget.amount.toString(),
          categoryId: budget.categoryId,
        });
      } else {
        reset({
          amount: "",
          categoryId:
            expenseCategories.length > 0 ? expenseCategories[0].id : "",
        });
      }
      clearErrors();
    }
  }, [visible, budget, reset, expenseCategories]);

  const onSubmit = (data: BudgetFormData) => {
    const amountVal = parseFloat(data.amount);

    if (isEditMode && budget) {
      updateBudget(budget.id, { amount: amountVal });
      notification("success");
      onClose();
    } else {
      // Check duplicate budget for the same category in the active cycle
      const duplicate = budgets.some(
        (b) =>
          b.categoryId === data.categoryId &&
          b.month === activeMonth &&
          b.year === activeYear,
      );

      if (duplicate) {
        setError("categoryId", {
          type: "manual",
          message: t("modals.budget.duplicateError"),
        });
        notification("warning");
        return;
      }

      createBudget({
        categoryId: data.categoryId,
        amount: amountVal,
        month: activeMonth,
        year: activeYear,
      });

      notification("success");
      onClose();
    }
  };

  const handleDelete = () => {
    if (budget) {
      impact("medium");
      deleteBudget(budget.id);
      notification("success");
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      onClose={onClose}
      title={
        isEditMode
          ? t("modals.budget.editTitle")
          : t("modals.budget.createTitle")
      }
    >
      <ScrollView showsVerticalScrollIndicator={false} className="space-y-4">
        {/* Limit Amount Input */}
        <Controller
          control={control}
          name="amount"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label={t("modals.budget.amountLabel")}
              placeholder="e.g. 500"
              keyboardType="numeric"
              value={value}
              onChangeText={(txt) => {
                onChange(txt);
                clearErrors("amount");
              }}
              onBlur={onBlur}
              error={errors.amount?.message}
            />
          )}
        />

        {/* Category Selector */}
        <View className="mb-4">
          <Text className="text-text-secondary text-sm font-medium mb-2 px-0.5">
            {t("modals.budget.categoryLabel")}
          </Text>

          {isEditMode ? (
            // In Edit Mode, Category is read-only
            <View className="flex-row items-center border border-border/40 bg-elevated/40 px-3.5 py-3 rounded-md">
              <View
                style={{
                  backgroundColor:
                    expenseCategories.find((c) => c.id === budget?.categoryId)
                      ?.color || "#27272A",
                }}
                className="w-2.5 h-2.5 rounded-full mr-2.5"
              />
              <Text className="text-text-primary text-sm font-bold">
                {expenseCategories.find((c) => c.id === budget?.categoryId)
                  ?.name || "Uncategorized"}
              </Text>
            </View>
          ) : (
            // In Create Mode, Category is selectable
            <Controller
              control={control}
              name="categoryId"
              render={({ field: { value } }) => (
                <View>
                  <View className="flex-row flex-wrap gap-2">
                    {expenseCategories.map((cat) => {
                      const isSelected = value === cat.id;
                      return (
                        <Pressable
                          key={cat.id}
                          onPress={() => {
                            selection();
                            setValue("categoryId", cat.id);
                            clearErrors("categoryId");
                          }}
                          style={{
                            borderColor: isSelected ? cat.color : "#27272A",
                            backgroundColor: isSelected
                              ? `${cat.color}15`
                              : "#18181B",
                          }}
                          className="px-3.5 py-2.5 rounded-md border flex-row items-center mb-1 active:opacity-90"
                        >
                          <View
                            style={{ backgroundColor: cat.color }}
                            className="w-2.5 h-2.5 rounded-full mr-2"
                          />
                          <Text
                            style={{
                              color: isSelected ? cat.color : "#A1A1AA",
                            }}
                            className="text-xs font-extrabold"
                          >
                            {(() => {
                              const key = `categories.${cat.id}`;
                              const trans = t(key);
                              return trans === key ? cat.name : trans;
                            })()}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                  {errors.categoryId?.message && (
                    <Text className="text-danger text-xs mt-1.5 px-0.5 font-medium">
                      {errors.categoryId.message}
                    </Text>
                  )}
                </View>
              )}
            />
          )}
        </View>

        {/* Action Buttons */}
        <View className="mt-6 flex-row gap-3">
          {isEditMode && (
            <Pressable
              onPress={handleDelete}
              className="bg-danger/10 border border-danger/25 rounded-md px-4 justify-center items-center active:bg-danger/20"
              accessibilityLabel="Remove budget"
            >
              <Trash2 size={20} color="#F43F5E" />
            </Pressable>
          )}

          <View className="flex-1">
            <Button
              label={
                isEditMode
                  ? t("modals.budget.submitEdit")
                  : t("modals.budget.submitCreate")
              }
              onPress={handleSubmit(onSubmit)}
              variant="primary"
              loading={isSubmitting}
              className="w-full"
            />
          </View>
        </View>
      </ScrollView>
    </Modal>
  );
};

export default BudgetModal;
