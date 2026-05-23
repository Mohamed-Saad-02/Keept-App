import { Category } from "../types";

export const DEFAULT_CATEGORIES: Category[] = [
  // Expenses
  { id: "cat-housing", name: "Housing", icon: "home", color: "#3B82F6", type: "expense" },
  { id: "cat-food", name: "Groceries", icon: "shopping-bag", color: "#F59E0B", type: "expense" },
  { id: "cat-transport", name: "Transport", icon: "car", color: "#10B981", type: "expense" },
  { id: "cat-entertainment", name: "Entertainment", icon: "film", color: "#8B5CF6", type: "expense" },
  { id: "cat-health", name: "Health", icon: "heart", color: "#EF4444", type: "expense" },
  { id: "cat-utilities", name: "Utilities", icon: "zap", color: "#06B6D4", type: "expense" },
  { id: "cat-shopping", name: "Shopping", icon: "credit-card", color: "#EC4899", type: "expense" },
  
  // Income
  { id: "cat-salary", name: "Salary", icon: "briefcase", color: "#10B981", type: "income" },
  { id: "cat-investments", name: "Investments", icon: "trending-up", color: "#14B8A6", type: "income" },
  { id: "cat-freelance", name: "Freelance", icon: "laptop", color: "#6366F1", type: "income" },
  { id: "cat-gift", name: "Gifts / Other", icon: "gift", color: "#6B7280", type: "income" },
];
