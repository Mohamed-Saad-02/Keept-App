import { create } from "zustand";

interface UIState {
  isAddTransactionOpen: boolean;
  selectedTransactionId: string | null;
  
  openAddTransaction: () => void;
  closeAddTransaction: () => void;
  setSelectedTransactionId: (id: string | null) => void;
}

export const useUIStore = create<UIState>()((set) => ({
  isAddTransactionOpen: false,
  selectedTransactionId: null,
  
  openAddTransaction: () => set({ isAddTransactionOpen: true }),
  closeAddTransaction: () => set({ isAddTransactionOpen: false }),
  setSelectedTransactionId: (id) => set({ selectedTransactionId: id }),
}));
