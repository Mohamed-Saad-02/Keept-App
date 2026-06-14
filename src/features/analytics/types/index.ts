import { Transaction } from "../../../types";

export interface DashboardSummary {
  totalBalance: number;
  totalIncome: number;
  totalExpenses: number;
  currentMonthIncome: number;
  currentMonthExpenses: number;
  savingsRate: number;
}

export interface CategoryAnalytics {
  categoryId: string;
  categoryName: string;
  color: string;
  icon: string;
  amount: number;
  percentage: number;
}

export interface MonthlyAnalytics {
  month: string; // e.g. "Jan 2026" or "Jan"
  income: number;
  expense: number;
}

export interface Insight {
  id: string;
  title: string;
  message: string;
  type: "positive" | "warning" | "neutral";
  icon: string; // Lucide icon component name
}

export interface TrendDataPoint {
  label: string;
  value: number;
}
