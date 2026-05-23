import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { Transaction, Budget, Category } from "../types";
import { mmkvStorage } from "../services/storage";
import { DEFAULT_CATEGORIES } from "../constants/categories";

interface TransactionState {
  transactions: Transaction[];
  budgets: Budget[];
  categories: Category[];
  
  // Transactions
  addTransaction: (tx: Omit<Transaction, "id">) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  
  // Budgets
  addBudget: (budget: Omit<Budget, "id" | "spentAmount">) => void;
  updateBudgetLimit: (id: string, amountLimit: number) => void;
  deleteBudget: (id: string) => void;
  
  // Categories
  addCategory: (category: Omit<Category, "id">) => void;
  
  // Utilities
  recalculateBudgets: () => void;
  resetAll: () => void;
}

export const useTransactionStore = create<TransactionState>()(
  persist(
    (set, get) => {
      // Helper function to calculate spendings for a category
      const calculateSpentAmount = (categoryId: string, txs: Transaction[]): number => {
        return txs
          .filter((t) => t.categoryId === categoryId && t.type === "expense")
          .reduce((sum, t) => sum + t.amount, 0);
      };

      const syncBudgets = (txs: Transaction[], bgts: Budget[]): Budget[] => {
        return bgts.map((b) => ({
          ...b,
          spentAmount: calculateSpentAmount(b.categoryId, txs),
        }));
      };

      return {
        transactions: [],
        budgets: [],
        categories: DEFAULT_CATEGORIES,

        addTransaction: (tx) => {
          const newTx: Transaction = {
            ...tx,
            id: `tx-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          };
          
          set((state) => {
            const nextTxs = [newTx, ...state.transactions];
            return {
              transactions: nextTxs,
              budgets: syncBudgets(nextTxs, state.budgets),
            };
          });
        },

        updateTransaction: (id, updates) => {
          set((state) => {
            const nextTxs = state.transactions.map((t) =>
              t.id === id ? { ...t, ...updates } : t
            );
            return {
              transactions: nextTxs,
              budgets: syncBudgets(nextTxs, state.budgets),
            };
          });
        },

        deleteTransaction: (id) => {
          set((state) => {
            const nextTxs = state.transactions.filter((t) => t.id !== id);
            return {
              transactions: nextTxs,
              budgets: syncBudgets(nextTxs, state.budgets),
            };
          });
        },

        addBudget: (budget) => {
          const newBudget: Budget = {
            ...budget,
            id: `bgt-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            spentAmount: calculateSpentAmount(budget.categoryId, get().transactions),
          };
          
          set((state) => ({
            budgets: [...state.budgets, newBudget],
          }));
        },

        updateBudgetLimit: (id, amountLimit) => {
          set((state) => ({
            budgets: state.budgets.map((b) =>
              b.id === id ? { ...b, amountLimit } : b
            ),
          }));
        },

        deleteBudget: (id) => {
          set((state) => ({
            budgets: state.budgets.filter((b) => b.id !== id),
          }));
        },

        addCategory: (category) => {
          const newCat: Category = {
            ...category,
            id: `cat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          };
          set((state) => ({
            categories: [...state.categories, newCat],
          }));
        },

        recalculateBudgets: () => {
          set((state) => ({
            budgets: syncBudgets(state.transactions, state.budgets),
          }));
        },

        resetAll: () => {
          set({
            transactions: [],
            budgets: [],
            categories: DEFAULT_CATEGORIES,
          });
        },
      };
    },
    {
      name: "transactions-storage",
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
);
