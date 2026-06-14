export type TransactionType = "income" | "expense";

export interface Category {
  id: string;
  name: string;
  icon: string; // Lucide icon name string
  color: string; // Tailwind-friendly color or hex value
  type: TransactionType;
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  note?: string;
  date: string; // ISO date string (YYYY-MM-DD)
  paymentMethod?: string; // e.g. "cash", "card", "bank_transfer"
}

export interface TransactionFilters {
  searchQuery: string;
  categoryId: string;
  type: TransactionType | "all";
  startDate: string | null;
  endDate: string | null;
}

export type BudgetPeriod = "weekly" | "monthly" | "yearly";

export interface Budget {
  id: string;
  categoryId: string; // Link to Category (or "all" for global)
  amountLimit: number;
  spentAmount: number;
  period: BudgetPeriod;
}

export type ThemePreference = "light" | "dark" | "system";

export interface UserPreferences {
  currency: string; // e.g. "USD", "EUR", "PKR"
  theme: ThemePreference;
  hapticsEnabled: boolean;
  biometricsEnabled: boolean;
  locale: string; // e.g. "en-US"
}
