import { create } from 'zustand';
import type { Report } from '@/types/report.types';

interface ReportsState {
  reports: Report[];
  setReports: (reports: Report[]) => void;
}

export const useReportsStore = create<ReportsState>((set) => ({
  reports: [],
  setReports: (reports) => set({ reports }),
}));