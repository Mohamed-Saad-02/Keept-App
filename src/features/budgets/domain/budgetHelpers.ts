import { Budget, Transaction, Category } from "../../../types";
import { BudgetProgress, BudgetStatus, BudgetSummary, BudgetInsight } from "../types";

/**
 * Calculates spending for a specific category, month, and year.
 */
export const calculateCategorySpend = (
  categoryId: string,
  month: number,
  year: number,
  transactions: Transaction[]
): number => {
  return transactions
    .filter((t) => {
      if (t.type !== "expense" || t.categoryId !== categoryId) return false;
      const tDate = new Date(t.date);
      return tDate.getMonth() === month && tDate.getFullYear() === year;
    })
    .reduce((sum, t) => sum + t.amount, 0);
};

/**
 * Calculates progress details for a single budget based on transactions.
 */
export const calculateBudgetProgress = (
  budget: Budget,
  transactions: Transaction[],
  category?: Category
): BudgetProgress => {
  const spentAmount = calculateCategorySpend(
    budget.categoryId,
    budget.month,
    budget.year,
    transactions
  );
  
  const remainingAmount = budget.amount - spentAmount;
  const percentage = budget.amount > 0 ? (spentAmount / budget.amount) * 100 : 0;
  const status = getBudgetStatus(percentage);

  return {
    budget,
    category,
    spentAmount,
    remainingAmount,
    percentage,
    status,
  };
};

/**
 * Returns remaining amount.
 */
export const calculateRemainingBudget = (amount: number, spentAmount: number): number => {
  return amount - spentAmount;
};

/**
 * Returns percentage of budget spent.
 */
export const calculateBudgetPercentage = (amount: number, spentAmount: number): number => {
  return amount > 0 ? (spentAmount / amount) * 100 : 0;
};

/**
 * Evaluates the BudgetStatus based on percentage spent.
 */
export const getBudgetStatus = (percentage: number): BudgetStatus => {
  if (percentage >= 100) return "exceeded";
  if (percentage >= 90) return "danger";
  if (percentage >= 70) return "warning";
  return "safe";
};

/**
 * Aggregates all category budgets into an overall summary and health score.
 */
export const getBudgetSummary = (progresses: BudgetProgress[]): BudgetSummary => {
  if (progresses.length === 0) {
    return {
      totalBudgetLimit: 0,
      totalSpent: 0,
      totalRemaining: 0,
      healthScore: 100,
    };
  }

  let totalBudgetLimit = 0;
  let totalSpent = 0;
  let totalRemaining = 0;
  let scoreSum = 0;

  progresses.forEach((p) => {
    totalBudgetLimit += p.budget.amount;
    totalSpent += p.spentAmount;
    totalRemaining += p.remainingAmount;

    // Health score contribution calculation per category
    if (p.percentage <= 70) {
      scoreSum += 100;
    } else if (p.percentage <= 90) {
      scoreSum += 80;
    } else if (p.percentage <= 100) {
      scoreSum += 50;
    } else {
      // Degrades linearly if exceeded, hitting 0 at 150%
      const excess = p.percentage - 100;
      scoreSum += Math.max(0, 50 - excess * 2);
    }
  });

  const healthScore = Math.round(scoreSum / progresses.length);

  return {
    totalBudgetLimit,
    totalSpent,
    totalRemaining,
    healthScore,
  };
};

/**
 * Retrieves budgets that are exceeded.
 */
export const getExceededBudgets = (progresses: BudgetProgress[]): BudgetProgress[] => {
  return progresses.filter((p) => p.status === "exceeded");
};

/**
 * Retrieves budgets nearing their limit (warning or danger statuses).
 */
export const getNearLimitBudgets = (progresses: BudgetProgress[]): BudgetProgress[] => {
  return progresses.filter((p) => p.status === "warning" || p.status === "danger");
};

import { formatCurrency } from "../../../utils/formatters";

/**
 * Generates rule-based financial insights based on budget progress.
 */
export const generateBudgetInsights = (
  progresses: BudgetProgress[],
  currency: string,
  t: (key: string, replace?: Record<string, string | number>) => string
): BudgetInsight[] => {
  const insights: BudgetInsight[] = [];
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const currentDay = now.getDate();
  
  // Total days in the current month
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  progresses.forEach((p) => {
    const catKey = `categories.${p.budget.categoryId}`;
    const localizedCatName = t(catKey);
    const categoryName = localizedCatName === catKey ? (p.category?.name || "Category") : localizedCatName;

    const formattedLimit = formatCurrency(p.budget.amount, currency);
    const formattedSpent = formatCurrency(p.spentAmount, currency);
    const formattedOver = formatCurrency(p.spentAmount - p.budget.amount, currency);
    const formattedRemaining = formatCurrency(Math.abs(p.remainingAmount), currency);

    if (p.status === "exceeded") {
      insights.push({
        id: `insight-exceeded-${p.budget.id}`,
        title: t("budgets.insights.exceededTitle", { category: categoryName }),
        description: t("budgets.insights.exceededDesc", {
          limit: formattedLimit,
          over: formattedOver,
        }),
        type: "danger",
      });
    } else if (p.status === "danger") {
      insights.push({
        id: `insight-danger-${p.budget.id}`,
        title: t("budgets.insights.dangerTitle", { category: categoryName }),
        description: t("budgets.insights.dangerDesc", {
          percent: Math.round(p.percentage),
          limit: formattedLimit,
          remaining: formattedRemaining,
        }),
        type: "danger",
      });
    } else if (p.status === "warning") {
      insights.push({
        id: `insight-warning-${p.budget.id}`,
        title: t("budgets.insights.warningTitle", { category: categoryName }),
        description: t("budgets.insights.warningDesc", {
          percent: Math.round(p.percentage),
          remaining: formattedRemaining,
        }),
        type: "warning",
      });
    } else if (p.status === "safe" && p.percentage > 0) {
      // Velocity run-rate check for current month
      if (p.budget.month === currentMonth && p.budget.year === currentYear && currentDay < daysInMonth) {
        const dailyRate = p.spentAmount / currentDay;
        const projectedSpend = dailyRate * daysInMonth;
        
        if (projectedSpend > p.budget.amount) {
          const projectedOver = Math.round(projectedSpend - p.budget.amount);
          insights.push({
            id: `insight-projection-${p.budget.id}`,
            title: t("budgets.insights.projectionTitle", { category: categoryName }),
            description: t("budgets.insights.projectionDesc", {
              over: formatCurrency(projectedOver, currency),
            }),
            type: "warning",
          });
          return; // Skip normal safe message to show projection warning
        }
      }

      insights.push({
        id: `insight-safe-${p.budget.id}`,
        title: t("budgets.insights.safeTitle", { category: categoryName }),
        description: t("budgets.insights.safeDesc", {
          category: categoryName,
          remaining: formattedRemaining,
          limit: formattedLimit,
        }),
        type: "positive",
      });
    }
  });

  return insights;
};
