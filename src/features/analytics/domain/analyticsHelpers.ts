import { Transaction, Category } from "../../../types";
import { DashboardSummary, CategoryAnalytics, MonthlyAnalytics, Insight } from "../types";

// Helper to format currency values inside text statements
const formatInsightAmount = (amount: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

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

export const getMostExpensiveDay = (transactions: Transaction[]): string => {
  const expenses = transactions.filter((t) => t.type === "expense");
  if (expenses.length === 0) return "None";

  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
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

  return maxSum > 0 ? dayNames[maxDay] : "None";
};

export const getSpendingVelocity = (
  transactions: Transaction[],
  referenceDate: Date = new Date()
): number => {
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

  if (previousExpenses === 0) return currentExpenses > 0 ? 100 : 0;
  return ((currentExpenses - previousExpenses) / previousExpenses) * 100;
};

export const generateFinancialInsights = (
  transactions: Transaction[],
  categories: Category[]
): Insight[] => {
  const insights: Insight[] = [];
  const curMonthIncome = getCurrentMonthIncome(transactions);
  const curMonthExpense = getCurrentMonthExpenses(transactions);
  const rate = getSavingsRate(curMonthIncome, curMonthExpense);

  // 1. Savings Rate Insight
  if (curMonthIncome > 0) {
    if (rate > 40) {
      insights.push({
        id: "insight-savings-positive",
        title: "Excellent Savings Habits",
        message: `You saved ${Math.round(rate)}% of your income this month. Keep it up!`,
        type: "positive",
        icon: "ShieldCheck",
      });
    } else if (rate < 10 && rate >= 0) {
      insights.push({
        id: "insight-savings-warning",
        title: "Tight Savings Buffer",
        message: `Your savings rate is at ${Math.round(rate)}% this month. Consider checking your discretionary expenses.`,
        type: "warning",
        icon: "AlertTriangle",
      });
    } else if (rate < 0) {
      insights.push({
        id: "insight-savings-negative",
        title: "Negative Cashflow",
        message: "Warning: You spent more than you earned this month. Your net cashflow is negative.",
        type: "warning",
        icon: "TrendingDown",
      });
    }
  }

  // 2. High Category Cost Insight
  const topCat = getTopSpendingCategory(transactions, categories);
  if (topCat && topCat.percentage > 30) {
    insights.push({
      id: "insight-top-cat",
      title: `High Spending in ${topCat.categoryName}`,
      message: `${topCat.categoryName} represents ${Math.round(
        topCat.percentage
      )}% of your total expenses this month. Consider establishing a cap.`,
      type: "warning",
      icon: "PieChart",
    });
  }

  // 3. Spending Velocity
  const velocity = getSpendingVelocity(transactions);
  if (Math.abs(velocity) > 20) {
    if (velocity > 20) {
      insights.push({
        id: "insight-velocity-up",
        title: "Speeding Up Expenses",
        message: `Your weekly spending increased by ${Math.round(velocity)}% compared to the previous week.`,
        type: "warning",
        icon: "Zap",
      });
    } else {
      insights.push({
        id: "insight-velocity-down",
        title: "Savings Efficiency",
        message: `Excellent! Your weekly spending decreased by ${Math.round(
          Math.abs(velocity)
        )}% compared to the week before.`,
        type: "positive",
        icon: "ZapOff",
      });
    }
  }

  // 4. Most Expensive Day Peak
  const expensiveDay = getMostExpensiveDay(transactions);
  if (expensiveDay !== "None") {
    insights.push({
      id: "insight-expensive-day",
      title: "Weekly Spending Peak",
      message: `${expensiveDay} is your highest spending day of the week. Planning ahead might help reduce peaks.`,
      type: "neutral",
      icon: "Calendar",
    });
  }

  // 5. Major Purchase Alert
  const largestExpense = getLargestExpense(transactions, true);
  if (largestExpense) {
    insights.push({
      id: "insight-largest-purchase",
      title: "Major Purchase Logged",
      message: `Your largest expense this month was ${formatInsightAmount(
        largestExpense.amount
      )} for "${largestExpense.title}".`,
      type: "neutral",
      icon: "CreditCard",
    });
  }

  return insights;
};
