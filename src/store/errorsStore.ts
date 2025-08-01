import { create } from 'zustand';
import type { ErrorEntry } from '@/types/error.types';

interface ErrorsState {
  selectedErrors: ErrorEntry[];
  setSelectedErrors: (errors: ErrorEntry[]) => void;
}

export const useErrorsStore = create<ErrorsState>((set) => ({
  selectedErrors: [],
  setSelectedErrors: (errors) => set({ selectedErrors: errors }),
}));