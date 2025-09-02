import { create } from 'zustand';

import type { ErrorEntry } from '@/types/error.types';

interface ErrorsState {
  selectedErrors: ErrorEntry[];
  setSelectedErrors: (_errors: ErrorEntry[]) => void;
}

export const useErrorsStore = create<ErrorsState>(set => ({
  selectedErrors: [],
  setSelectedErrors: _errors => set({ selectedErrors: _errors }),
}));
