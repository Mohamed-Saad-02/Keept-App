import { Transaction, Category, Budget } from "../../../types";
import { CategoryAnalytics, MonthlyAnalytics, Insight } from "../types";

import { formatCurrency } from "../../../utils/formatters";

// Helper to check if a transaction date falls in the current calendar month
const isCurrentMonth = (dateStr: string, referenceDate: Date = new Date()): boolean => {
  const prefix = `${referenceDate.getFullYear()}-${(referenceDate.getMonth() + 1)
    .toString()
    .padStart(2, "0")}`;
  return dateStr.startsWith(prefix);
};

export const getTotalBalance = (transactions: Transaction[]): number => {
  return transactions.reduce((sum, tx) => {
    return tx.type === "income" ? sum + tx.amount : sum - tx.amount;
  }, 0);
};

export const getTotalIncome = (transactions: Transaction[]): number => {
  return transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
};

export const getTotalExpenses = (transactions: Transaction[]): number => {
  return transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);
};

export const getCurrentMonthIncome = (
  transactions: Transaction[],
  referenceDate: Date = new Date()
): number => {
  return transactions
    .filter((t) => t.type === "income" && isCurrentMonth(t.date, referenceDate))
    .reduce((sum, t) => sum + t.amount, 0);
};

export const getCurrentMonthExpenses = (
  transactions: Transaction[],
  referenceDate: Date = new Date()
): number => {
  return transactions
    .filter((t) => t.type === "expense" && isCurrentMonth(t.date, referenceDate))
    .reduce((sum, t) => sum + t.amount, 0);
};

export const getSavingsRate = (income: number, expense: number): number => {
  if (income <= 0) return 0;
  return ((income - expense) / income) * 100;
};

export const getCategoryBreakdown = (
  transactions: Transaction[],
  categories: Category[],
  filterCurrentMonth: boolean = false
): CategoryAnalytics[] => {
  const totalsMap: Record<string, number> = {};
  let totalExpenses = 0;

  const targetTxs = transactions.filter((tx) => {
    if (tx.type !== "expense") return false;
    if (filterCurrentMonth && !isCurrentMonth(tx.date)) return false;
    return true;
  });

  // Sum expenses per category
  targetTxs.forEach((tx) => {
    totalsMap[tx.categoryId] = (totalsMap[tx.categoryId] || 0) + tx.amount;
    totalExpenses += tx.amount;
  });

  const breakdown: CategoryAnalytics[] = Object.entries(totalsMap).map(([catId, amount]) => {
    const categoryObj = categories.find((c) => c.id === catId);
    return {
      categoryId: catId,
      categoryName: categoryObj?.name || "Other",
      color: categoryObj?.color || "#6B7280",
      icon: categoryObj?.icon || "credit-card",
      amount,
      percentage: totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0,
    };
  });

  // Sort descending by amount
  return breakdown.sort((a, b) => b.amount - a.amount);
};

export const getMonthlyTrend = (
  transactions: Transaction[],
  referenceDate: Date = new Date()
): MonthlyAnalytics[] => {
  const months: MonthlyAnalytics[] = [];
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  for (let i = 5; i >= 0; i--) {
    const d = new Date(referenceDate.getFullYear(), referenceDate.getMonth() - i, 1);
    const year = d.getFullYear();
    const monthIndex = d.getMonth();
    const monthLabel = `${monthNames[monthIndex]} ${year.toString().slice(-2)}`;
    const prefix = `${year}-${(monthIndex + 1).toString().padStart(2, "0")}`;

    let income = 0;
    let expense = 0;

    transactions.forEach((tx) => {
      if (tx.date.startsWith(prefix)) {
        if (tx.type === "income") {
          income += tx.amount;
        } else {
          expense += tx.amount;
        }
      }
    });

    months.push({
      month: monthLabel,
      income,
      expense,
    });
  }

  return months;
};

export const getTopSpendingCategory = (
  transactions: Transaction[],
  categories: Category[]
): CategoryAnalytics | null => {
  const breakdown = getCategoryBreakdown(transactions, categories, true);
  return breakdown.length > 0 ? breakdown[0] : null;
};

export const getLargestExpense = (
  transactions: Transaction[],
  filterCurrentMonth: boolean = false
): Transaction | null => {
  const expenses = transactions.filter((t) => {
    if (t.type !== "expense") return false;
    if (filterCurrentMonth && !isCurrentMonth(t.date)) return false;
    return true;
  });

  if (expenses.length === 0) return null;
  return expenses.reduce((max, tx) => (tx.amount > max.amount ? tx : max), expenses[0]);
};

export const getLargestIncome = (
  transactions: Transaction[],
  filterCurrentMonth: boolean = false
): Transaction | null => {
  const incomes = transactions.filter((t) => {
    if (t.type !== "income") return false;
    if (filterCurrentMonth && !isCurrentMonth(t.date)) return false;
    return true;
  });

  if (incomes.length === 0) return null;
  return incomes.reduce((max, tx) => (tx.amount > max.amount ? tx : max), incomes[0]);
};

export const getAverageDailySpending = (
  transactions: Transaction[],
  days: number = 30,
  referenceDate: Date = new Date()
): number => {
  const boundaryDate = new Date(referenceDate.getTime() - days * 24 * 60 * 60 * 1000);
  const boundaryStr = boundaryDate.toISOString().split("T")[0];

  const recentExpenses = transactions.filter(
    (tx) => tx.type === "expense" && tx.date >= boundaryStr
  );

  const totalSpent = recentExpenses.reduce((sum, tx) => sum + tx.amount, 0);
  return totalSpent / days;
};

export const getMostExpensiveDay = (transactions: Transaction[]): number | null => {
  const expenses = transactions.filter((t) => t.type === "expense");
  if (expenses.length === 0) return null;

  const sumsByDay: Record<number, number> = {};

  expenses.forEach((tx) => {
    const day = new Date(tx.date).getDay();
    sumsByDay[day] = (sumsByDay[day] || 0) + tx.amount;
  });

  let maxDay = 0;
  let maxSum = 0;

  Object.entries(sumsByDay).forEach(([day, sum]) => {
    if (sum > maxSum) {
      maxSum = sum;
      maxDay = parseInt(day);
    }
  });

  return maxSum > 0 ? maxDay : null;
};

export const getSpendingVelocity = (
  transactions: Transaction[],
  referenceDate: Date = new Date()
): number | null => {
  // Guard: if total transactions count is too low, skip velocity checks
  if (transactions.length < 5) {
    return null;
  }

  // Current 7 days sum
  const startOfCurrent = new Date(referenceDate.getTime() - 6 * 24 * 60 * 60 * 1000);
  const startOfCurrentStr = startOfCurrent.toISOString().split("T")[0];

  // Previous 7 days sum
  const startOfPrevious = new Date(referenceDate.getTime() - 13 * 24 * 60 * 60 * 1000);
  const startOfPreviousStr = startOfPrevious.toISOString().split("T")[0];

  let currentExpenses = 0;
  let previousExpenses = 0;

  transactions.forEach((tx) => {
    if (tx.type !== "expense") return;
    if (tx.date >= startOfCurrentStr) {
      currentExpenses += tx.amount;
    } else if (tx.date >= startOfPreviousStr) {
      previousExpenses += tx.amount;
    }
  });

  // Guard: if previous 7 days spending is 0, skip to avoid infinity/100% misleading increase spike warnings
  if (previousExpenses === 0) {
    return null;
  }

  return ((currentExpenses - previousExpenses) / previousExpenses) * 100;
};

export const generateFinancialInsights = (
  transactions: Transaction[],
  categories: Category[],
  budgets: Budget[],
  currency: string,
  t: (key: string, replace?: Record<string, string | number>) => string,
  referenceDate: Date = new Date()
): Insight[] => {
  const insights: Insight[] = [];
  const curMonthIncome = getCurrentMonthIncome(transactions, referenceDate);
  const curMonthExpense = getCurrentMonthExpenses(transactions, referenceDate);
  const rate = getSavingsRate(curMonthIncome, curMonthExpense);

  // 1. Savings Rate Insight
  if (curMonthIncome > 0) {
    if (rate > 40) {
      insights.push({
        id: "insight-savings-positive",
        title: t("analytics.insights.savingsPositiveTitle"),
        message: t("analytics.insights.savingsPositiveDesc", { percent: Math.round(rate) }),
        type: "positive",
        icon: "ShieldCheck",
      });
    } else if (rate < 10 && rate >= 0) {
      insights.push({
        id: "insight-savings-warning",
        title: t("analytics.insights.savingsWarningTitle"),
        message: t("analytics.insights.savingsWarningDesc", { percent: Math.round(rate) }),
        type: "warning",
        icon: "AlertTriangle",
      });
    } else if (rate < 0) {
      insights.push({
        id: "insight-savings-negative",
        title: t("analytics.insights.savingsNegativeTitle"),
        message: t("analytics.insights.savingsNegativeDesc"),
        type: "warning",
        icon: "TrendingDown",
      });
    }
  }

  // 2. High Category Cost Insight
  const topCat = getTopSpendingCategory(transactions, categories);
  if (topCat && topCat.percentage > 30) {
    const currentMonth = referenceDate.getMonth();
    const currentYear = referenceDate.getFullYear();
    const categoryBudget = budgets.find(
      (b) =>
        b.categoryId === topCat.categoryId &&
        b.month === currentMonth &&
        b.year === currentYear
    );

    let shouldWarn = false;
    if (categoryBudget) {
      // triggers warning IF the expense exceeds a specific percentage (e.g., 80%) of the user's defined Budget
      shouldWarn = topCat.amount >= categoryBudget.amount * 0.8;
    } else {
      // If no budget exists for that category, use currency-agnostic percentage-based thresholds:
      if (curMonthIncome > 0) {
        shouldWarn = topCat.amount > curMonthIncome * 0.15;
      } else {
        shouldWarn = topCat.amount > curMonthExpense * 0.20;
      }
    }

    if (shouldWarn) {
      const catKey = `categories.${topCat.categoryId}`;
      const localizedCatName = t(catKey);
      const categoryName = localizedCatName === catKey ? topCat.categoryName : localizedCatName;

      insights.push({
        id: "insight-top-cat",
        title: t("analytics.insights.topCatTitle", { category: categoryName }),
        message: t("analytics.insights.topCatDesc", {
          category: categoryName,
          percent: Math.round(topCat.percentage),
        }),
        type: "warning",
        icon: "PieChart",
      });
    }
  }

  // 3. Spending Velocity
  const velocity = getSpendingVelocity(transactions, referenceDate);
  if (velocity !== null && Math.abs(velocity) > 20) {
    if (velocity > 20) {
      insights.push({
        id: "insight-velocity-up",
        title: t("analytics.insights.velocityUpTitle"),
        message: t("analytics.insights.velocityUpDesc", { percent: Math.round(velocity) }),
        type: "warning",
        icon: "Zap",
      });
    } else {
      insights.push({
        id: "insight-velocity-down",
        title: t("analytics.insights.velocityDownTitle"),
        message: t("analytics.insights.velocityDownDesc", { percent: Math.round(Math.abs(velocity)) }),
        type: "positive",
        icon: "ZapOff",
      });
    }
  }

  // 4. Most Expensive Day Peak
  const expensiveDayIndex = getMostExpensiveDay(transactions);
  if (expensiveDayIndex !== null) {
    const daysKeys = [
      "common.days.sunday",
      "common.days.monday",
      "common.days.tuesday",
      "common.days.wednesday",
      "common.days.thursday",
      "common.days.friday",
      "common.days.saturday"
    ];
    const expensiveDayName = t(daysKeys[expensiveDayIndex]);
    insights.push({
      id: "insight-expensive-day",
      title: t("analytics.insights.expensiveDayTitle"),
      message: t("analytics.insights.expensiveDayDesc", { day: expensiveDayName }),
      type: "neutral",
      icon: "Calendar",
    });
  }

  // 5. Major Purchase Alert
  const largestExpense = getLargestExpense(transactions, true);
  if (largestExpense) {
    insights.push({
      id: "insight-largest-purchase",
      title: t("analytics.insights.largestPurchaseTitle"),
      message: t("analytics.insights.largestPurchaseDesc", {
        amount: formatCurrency(largestExpense.amount, currency),
        title: largestExpense.title,
      }),
      type: "neutral",
      icon: "CreditCard",
    });
  }

  return insights;
};
