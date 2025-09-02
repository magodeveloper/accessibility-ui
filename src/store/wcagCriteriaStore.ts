import { create } from 'zustand';

import type { WCAGCriterion } from '@/types/wcagCriteria.types';

export interface WCAGCriteriaState {
  criteria: WCAGCriterion[];
  setCriteria: (_data: WCAGCriterion[]) => void;
  resetCriteria: () => void;
}

export const useWCAGCriteriaStore = create<WCAGCriteriaState>()(set => ({
  criteria: [],

  setCriteria: _data => {
    set({ criteria: _data });
  },

  resetCriteria: () => {
    set({ criteria: [] });
  },
}));
