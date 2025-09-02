import { create } from 'zustand';

import type { Report } from '@/types/report.types';

interface ReportsState {
  _reports: Report[];
  setReports: (_reports: Report[]) => void;
}

export const useReportsStore = create<ReportsState>(set => ({
  _reports: [],
  setReports: _reports => set({ _reports }),
}));
