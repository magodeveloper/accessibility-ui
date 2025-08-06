import { create } from 'zustand';
import type { WCAGCriterion } from '@/types/wcagCriteria.types';

export interface WCAGCriteriaState {
  criteria: WCAGCriterion[];
  setCriteria: (data: WCAGCriterion[]) => void;
  resetCriteria: () => void;
}

export const useWCAGCriteriaStore = create<WCAGCriteriaState>()((set) => ({
  criteria: [],

  setCriteria: (data) => {
    set({ criteria: data });
  },

  resetCriteria: () => {
    set({ criteria: [] });
  },
}));