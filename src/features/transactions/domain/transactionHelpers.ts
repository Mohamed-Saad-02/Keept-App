import { Transaction, Category, TransactionFilters } from "../../../types";

export type ListItem =
  | { type: "header"; title: string; id: string }
  | { type: "transaction"; data: Transaction; id: string };

/**
 * Filter transactions based on active filter params.
 */
export const filterTransactions = (
  transactions: Transaction[],
  filters: TransactionFilters,
  categories: Category[]
): Transaction[] => {
  return transactions.filter((tx) => {
    // 1. Filter by transaction type
    if (filters.type !== "all" && tx.type !== filters.type) {
      return false;
    }

    // 2. Filter by category
    if (filters.categoryId && tx.categoryId !== filters.categoryId) {
      return false;
    }

    // 3. Filter by date range
    if (filters.startDate && tx.date < filters.startDate) {
      return false;
    }
    if (filters.endDate && tx.date > filters.endDate) {
      return false;
    }

    // 4. Filter by search query (case-insensitive title, note, or category name match)
    if (filters.searchQuery.trim()) {
      const query = filters.searchQuery.toLowerCase();
      const titleMatch = tx.title.toLowerCase().includes(query);
      const noteMatch = tx.note?.toLowerCase().includes(query) || false;
      
      const category = categories.find((c) => c.id === tx.categoryId);
      const categoryMatch = category?.name.toLowerCase().includes(query) || false;
      
      return titleMatch || noteMatch || categoryMatch;
    }

    return true;
  });
};

/**
 * Sort transactions descending by date.
 */
export const sortTransactions = (transactions: Transaction[]): Transaction[] => {
  return [...transactions].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    // Stable tie-breaker
    return b.id.localeCompare(a.id);
  });
};

/**
 * Group transactions into semantic date buckets: Today, Yesterday, This Week, Older.
 */
export const groupTransactionsByDate = (
  transactions: Transaction[]
): {
  today: Transaction[];
  yesterday: Transaction[];
  thisWeek: Transaction[];
  older: Transaction[];
} => {
  const sorted = sortTransactions(transactions);
  
  const todayStr = new Date().toISOString().split("T")[0];
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterdayStr = yesterdayDate.toISOString().split("T")[0];
  
  // Calculate boundary for "This Week" (7 days ago)
  const weekAgoDate = new Date();
  weekAgoDate.setDate(weekAgoDate.getDate() - 7);
  const weekAgoStr = weekAgoDate.toISOString().split("T")[0];

  const today: Transaction[] = [];
  const yesterday: Transaction[] = [];
  const thisWeek: Transaction[] = [];
  const older: Transaction[] = [];

  sorted.forEach((tx) => {
    if (tx.date === todayStr) {
      today.push(tx);
    } else if (tx.date === yesterdayStr) {
      yesterday.push(tx);
    } else if (tx.date >= weekAgoStr) {
      thisWeek.push(tx);
    } else {
      older.push(tx);
    }
  });

  return { today, yesterday, thisWeek, older };
};

/**
 * Flatten grouped sections into a linear array of ListItems with interleaved headers.
 */
export const flattenGroupedTransactions = (grouped: {
  today: Transaction[];
  yesterday: Transaction[];
  thisWeek: Transaction[];
  older: Transaction[];
}): ListItem[] => {
  const list: ListItem[] = [];

  if (grouped.today.length > 0) {
    list.push({ type: "header", title: "Today", id: "h-today" });
    grouped.today.forEach((tx) =>
      list.push({ type: "transaction", data: tx, id: tx.id })
    );
  }

  if (grouped.yesterday.length > 0) {
    list.push({ type: "header", title: "Yesterday", id: "h-yesterday" });
    grouped.yesterday.forEach((tx) =>
      list.push({ type: "transaction", data: tx, id: tx.id })
    );
  }

  if (grouped.thisWeek.length > 0) {
    list.push({ type: "header", title: "This Week", id: "h-week" });
    grouped.thisWeek.forEach((tx) =>
      list.push({ type: "transaction", data: tx, id: tx.id })
    );
  }

  if (grouped.older.length > 0) {
    list.push({ type: "header", title: "Older", id: "h-older" });
    grouped.older.forEach((tx) =>
      list.push({ type: "transaction", data: tx, id: tx.id })
    );
  }

  return list;
};

/**
 * Get indices of headers inside the flattened list for FlatList's stickyHeaderIndices.
 */
export const getHeaderIndices = (list: ListItem[]): number[] => {
  return list
    .map((item, index) => (item.type === "header" ? index : -1))
    .filter((index) => index !== -1);
};
