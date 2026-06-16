import { useMemo } from "react";
import { useTranslation } from "../../../lib/i18n";
import { useSettingsStore } from "../../../store/settingsStore";
import { useTransactionStore } from "../../../store/transactionStore";
import {
  getTotalBalance,
  getTotalIncome,
  getTotalExpenses,
  getCurrentMonthIncome,
  getCurrentMonthExpenses,
  getSavingsRate,
  getCategoryBreakdown,
  getMonthlyTrend,
  getTopSpendingCategory,
  getSpendingVelocity,
  generateFinancialInsights,
} from "../domain/analyticsHelpers";
import { DashboardSummary } from "../types";

export const useAnalytics = () => {
  const transactions = useTransactionStore((state) => state.transactions);
  const categories = useTransactionStore((state) => state.categories);
  const budgets = useTransactionStore((state) => state.budgets);
  const currency = useSettingsStore((state) => state.preferences.currency);
  const { t } = useTranslation();

  return useMemo(() => {
    // 1. Calculate general balances
    const totalBalance = getTotalBalance(transactions);
    const totalIncome = getTotalIncome(transactions);
    const totalExpenses = getTotalExpenses(transactions);
    
    // 2. Monthly metrics
    const currentMonthIncome = getCurrentMonthIncome(transactions);
    const currentMonthExpenses = getCurrentMonthExpenses(transactions);
    const savingsRate = getSavingsRate(currentMonthIncome, currentMonthExpenses);

    const summary: DashboardSummary = {
      totalBalance,
      totalIncome,
      totalExpenses,
      currentMonthIncome,
      currentMonthExpenses,
      savingsRate,
    };

    // 3. Category distribution breakdowns
    const categoryBreakdown = getCategoryBreakdown(transactions, categories, true);

    // 4. Monthly history trends (last 6 months)
    const monthlyTrend = getMonthlyTrend(transactions);

    // 5. High-cost categories
    const topCategory = getTopSpendingCategory(transactions, categories);

    // 6. Spending velocity and trends
    const spendingVelocity = getSpendingVelocity(transactions);

    // 7. Dynamic local rule-based insights feed
    const insights = generateFinancialInsights(transactions, categories, budgets, currency, t);

    return {
      summary,
      categoryBreakdown,
      monthlyTrend,
      topCategory,
      insights,
      spendingVelocity,
      savingsRate,
    };
  }, [transactions, categories, budgets, currency, t]);
};

export default useAnalytics;
