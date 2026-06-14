import { Transaction, Budget } from "../types";

export const MOCK_TRANSACTIONS = [
  { title: "Monthly Salary", amount: 5200, type: "income" as const, categoryId: "cat-salary", date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], note: "Primary Tech Job" },
  { title: "Whole Foods Groceries", amount: 184.5, type: "expense" as const, categoryId: "cat-food", date: new Date().toISOString().split("T")[0], note: "Weekly stock" },
  { title: "Tesla Supercharger", amount: 32.0, type: "expense" as const, categoryId: "cat-transport", date: new Date().toISOString().split("T")[0] },
  { title: "Netflix Subscription", amount: 19.99, type: "expense" as const, categoryId: "cat-entertainment", date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { title: "Gym Membership", amount: 85.0, type: "expense" as const, categoryId: "cat-health", date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { title: "Freelance Logo Design", amount: 950, type: "income" as const, categoryId: "cat-freelance", date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { title: "Rent Payment", amount: 1400, type: "expense" as const, categoryId: "cat-housing", date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
  { title: "Gas Bill", amount: 64.2, type: "expense" as const, categoryId: "cat-utilities", date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] },
];

export const MOCK_BUDGETS = [
  {
    categoryId: "cat-food",
    amount: 600,
    month: new Date().getMonth(),
    year: new Date().getFullYear(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    categoryId: "cat-transport",
    amount: 200,
    month: new Date().getMonth(),
    year: new Date().getFullYear(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    categoryId: "cat-entertainment",
    amount: 150,
    month: new Date().getMonth(),
    year: new Date().getFullYear(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];
