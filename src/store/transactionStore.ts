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
  
  // Budgets CRUD
  createBudget: (budget: Omit<Budget, "id" | "createdAt" | "updatedAt">) => void;
  updateBudget: (id: string, updates: Partial<Omit<Budget, "id" | "createdAt" | "updatedAt">>) => void;
  deleteBudget: (id: string) => void;
  getBudgetByCategory: (categoryId: string) => Budget | undefined;
  
  // Categories
  addCategory: (category: Omit<Category, "id">) => void;
  
  // Utilities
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
              lastDeletedTransaction: null,
            };
          });
        },

        clearLastDeleted: () => {
          set({ lastDeletedTransaction: null });
        },

        createBudget: (budget) => {
          const newBudget: Budget = {
            ...budget,
            id: `bgt-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          
          set((state) => ({
            budgets: [...state.budgets, newBudget],
          }));
        },

        updateBudget: (id, updates) => {
          set((state) => ({
            budgets: state.budgets.map((b) =>
              b.id === id
                ? {
                    ...b,
                    ...updates,
                    updatedAt: new Date().toISOString(),
                  }
                : b
            ),
          }));
        },

        deleteBudget: (id) => {
          set((state) => ({
            budgets: state.budgets.filter((b) => b.id !== id),
          }));
        },

        getBudgetByCategory: (categoryId) => {
          const now = new Date();
          const currentMonth = now.getMonth();
          const currentYear = now.getFullYear();
          return get().budgets.find(
            (b) => b.categoryId === categoryId && b.month === currentMonth && b.year === currentYear
          );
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
