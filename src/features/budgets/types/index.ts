import { Category, Budget } from "../../../types";

export type BudgetStatus = "safe" | "warning" | "danger" | "exceeded";

export interface BudgetProgress {
  budget: Budget;
  category?: Category;
  spentAmount: number;
  remainingAmount: number;
  percentage: number;
  status: BudgetStatus;
}

export interface BudgetSummary {
  totalBudgetLimit: number;
  totalSpent: number;
  totalRemaining: number;
  healthScore: number;
}

export interface BudgetInsight {
  id: string;
  title: string;
  description: string;
  type: "positive" | "warning" | "danger";
}
