import { useMemo } from "react";
import { useTransactionStore } from "../../../store/transactionStore";
import { useSettingsStore } from "../../../store/settingsStore";
import {
  calculateBudgetProgress,
  getBudgetSummary,
  getExceededBudgets,
  getNearLimitBudgets,
  generateBudgetInsights,
} from "../domain/budgetHelpers";
import { BudgetProgress, BudgetSummary, BudgetInsight } from "../types";

import { useTranslation } from "../../../lib/i18n";

export interface UseBudgetsResult {
  budgets: BudgetProgress[];
  budgetSummary: BudgetSummary;
  exceededBudgets: BudgetProgress[];
  nearLimitBudgets: BudgetProgress[];
  budgetInsights: BudgetInsight[];
}

/**
 * Custom hook to manage budget progress computations reactively.
 * Re-runs calculations only when transactions, budgets, categories, month, year, or currency change.
 *
 * @param month 0-indexed month (0 = January, 11 = December)
 * @param year full year (e.g. 2026)
 */
export const useBudgets = (month: number, year: number): UseBudgetsResult => {
  const { transactions, categories, budgets: allBudgets } = useTransactionStore();
  const currency = useSettingsStore((state) => state.preferences.currency);
  const { t, language } = useTranslation();

  return useMemo(() => {
    // 1. Filter budgets for the active month and year
    const activeBudgets = allBudgets.filter(
      (b) => b.month === month && b.year === year
    );

    // 2. Compute progress for each budget
    const progresses: BudgetProgress[] = activeBudgets.map((budget) => {
      const category = categories.find((c) => c.id === budget.categoryId);
      return calculateBudgetProgress(budget, transactions, category);
    });

    // Sort progresses by percentage consumed descending so hot budgets are highlighted
    progresses.sort((a, b) => b.percentage - a.percentage);

    // 3. Compute summaries and insights
    const budgetSummary = getBudgetSummary(progresses);
    const exceededBudgets = getExceededBudgets(progresses);
    const nearLimitBudgets = getNearLimitBudgets(progresses);
    const budgetInsights = generateBudgetInsights(progresses, currency, t);

    return {
      budgets: progresses,
      budgetSummary,
      exceededBudgets,
      nearLimitBudgets,
      budgetInsights,
    };
  }, [allBudgets, transactions, categories, month, year, currency, language, t]);
};
