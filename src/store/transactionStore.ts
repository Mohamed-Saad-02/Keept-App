import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { Transaction, Budget, Category, TransactionFilters } from "../types";
import { mmkvStorage } from "../services/storage";
import { DEFAULT_CATEGORIES } from "../constants/categories";

interface TransactionState {
  transactions: Transaction[];
  budgets: Budget[];
  categories: Category[];
  
  // Filters
  filters: TransactionFilters;
  setFilters: (updates: Partial<TransactionFilters>) => void;
  resetFilters: () => void;
  
  // Deletion Undo buffer
  lastDeletedTransaction: Transaction | null;
  
  // Transactions CRUD
  addTransaction: (tx: Omit<Transaction, "id">) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  undoDelete: () => void;
  clearLastDeleted: () => void;
  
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

const DEFAULT_FILTERS: TransactionFilters = {
  searchQuery: "",
  categoryId: "",
  type: "all",
  startDate: null,
  endDate: null,
};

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
        
        // Filters
        filters: DEFAULT_FILTERS,
        setFilters: (updates) =>
          set((state) => ({
            filters: { ...state.filters, ...updates },
          })),
        resetFilters: () =>
          set({
            filters: DEFAULT_FILTERS,
          }),

        // Undo buffers
        lastDeletedTransaction: null,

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
          const targetTx = get().transactions.find((t) => t.id === id);
          if (!targetTx) return;

          set((state) => {
            const nextTxs = state.transactions.filter((t) => t.id !== id);
            return {
              lastDeletedTransaction: targetTx,
              transactions: nextTxs,
              budgets: syncBudgets(nextTxs, state.budgets),
            };
          });
        },

        undoDelete: () => {
          const targetTx = get().lastDeletedTransaction;
          if (!targetTx) return;

          set((state) => {
            const nextTxs = [targetTx, ...state.transactions];
            return {
              transactions: nextTxs,
              budgets: syncBudgets(nextTxs, state.budgets),
              lastDeletedTransaction: null,
            };
          });
        },

        clearLastDeleted: () => {
          set({ lastDeletedTransaction: null });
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
            filters: DEFAULT_FILTERS,
            lastDeletedTransaction: null,
          });
        },
      };
    },
    {
      name: "transactions-storage",
      storage: createJSONStorage(() => mmkvStorage),
      // Senior choice: serialize and persist only data models, excluding UI state filters & buffers
      partialize: (state) => ({
        transactions: state.transactions,
        budgets: state.budgets,
        categories: state.categories,
      }),
    }
  )
);
