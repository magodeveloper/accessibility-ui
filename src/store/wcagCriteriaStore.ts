import { create } from 'zustand';
import type { WCAGCriterion } from '@/types/wcagCriteria.types';

interface WCAGCriteriaState {
  criteria: WCAGCriterion[];
  setCriteria: (criteria: WCAGCriterion[]) => void;
}

export const useWCAGCriteriaStore = create<WCAGCriteriaState>((set) => ({
  criteria: [],
  setCriteria: (criteria) => set({ criteria }),
}));