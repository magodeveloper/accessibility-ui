import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

import type { ReportFormat } from '../types/common.types';
import type { Report, ReportFilter } from '../types/report.types';

interface ReportsState {
  // Data state
  reports: Report[];
  filteredReports: Report[];
  recentReports: Report[];
  currentFilter: ReportFilter | null;
  selectedFormat: ReportFormat | null;

  // Loading states
  isLoading: boolean;
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  isGenerating: boolean;
  isDownloading: boolean;

  // Pagination
  currentPage: number;
  pageSize: number;
  totalItems: number;

  // Actions
  setReports: (reports: Report[]) => void;
  addReport: (report: Report) => void;
  updateReport: (id: number, report: Partial<Report>) => void;
  removeReport: (id: number) => void;
  clearReports: () => void;

  // Filtered data actions
  setFilteredReports: (reports: Report[]) => void;
  setRecentReports: (reports: Report[]) => void;
  setCurrentFilter: (filter: ReportFilter | null) => void;
  setSelectedFormat: (format: ReportFormat | null) => void;

  // Loading actions
  setLoading: (isLoading: boolean) => void;
  setCreating: (isCreating: boolean) => void;
  setUpdating: (isUpdating: boolean) => void;
  setDeleting: (isDeleting: boolean) => void;
  setGenerating: (isGenerating: boolean) => void;
  setDownloading: (isDownloading: boolean) => void;

  // Pagination actions
  setCurrentPage: (page: number) => void;
  setPageSize: (size: number) => void;
  setTotalItems: (total: number) => void;

  // Utility actions
  getReportsByAnalysisId: (analysisId: number) => Report[];
  getReportsByFormat: (format: ReportFormat) => Report[];
  getReportById: (id: number) => Report | undefined;
  resetPagination: () => void;
}

export const useReportsStore = create<ReportsState>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        reports: [],
        filteredReports: [],
        recentReports: [],
        currentFilter: null,
        selectedFormat: null,

        // Loading states
        isLoading: false,
        isCreating: false,
        isUpdating: false,
        isDeleting: false,
        isGenerating: false,
        isDownloading: false,

        // Pagination
        currentPage: 1,
        pageSize: 10,
        totalItems: 0,

        // Data actions
        setReports: (reports: Report[]) => set({ reports }, false, 'setReports'),

        addReport: (report: Report) =>
          set(state => ({ reports: [...state.reports, report] }), false, 'addReport'),

        updateReport: (id: number, updatedReport: Partial<Report>) =>
          set(
            state => ({
              reports: state.reports.map(report =>
                report.id === id ? { ...report, ...updatedReport } : report,
              ),
            }),
            false,
            'updateReport',
          ),

        removeReport: (id: number) =>
          set(
            state => ({ reports: state.reports.filter(report => report.id !== id) }),
            false,
            'removeReport',
          ),

        clearReports: () =>
          set({ reports: [], filteredReports: [], recentReports: [] }, false, 'clearReports'),

        // Filtered data actions
        setFilteredReports: (filteredReports: Report[]) =>
          set({ filteredReports }, false, 'setFilteredReports'),

        setRecentReports: (recentReports: Report[]) =>
          set({ recentReports }, false, 'setRecentReports'),

        setCurrentFilter: (currentFilter: ReportFilter | null) =>
          set({ currentFilter }, false, 'setCurrentFilter'),

        setSelectedFormat: (selectedFormat: ReportFormat | null) =>
          set({ selectedFormat }, false, 'setSelectedFormat'),

        // Loading actions
        setLoading: (isLoading: boolean) => set({ isLoading }, false, 'setLoading'),
        setCreating: (isCreating: boolean) => set({ isCreating }, false, 'setCreating'),
        setUpdating: (isUpdating: boolean) => set({ isUpdating }, false, 'setUpdating'),
        setDeleting: (isDeleting: boolean) => set({ isDeleting }, false, 'setDeleting'),
        setGenerating: (isGenerating: boolean) => set({ isGenerating }, false, 'setGenerating'),
        setDownloading: (isDownloading: boolean) => set({ isDownloading }, false, 'setDownloading'),

        // Pagination actions
        setCurrentPage: (currentPage: number) => set({ currentPage }, false, 'setCurrentPage'),
        setPageSize: (pageSize: number) => set({ pageSize }, false, 'setPageSize'),
        setTotalItems: (totalItems: number) => set({ totalItems }, false, 'setTotalItems'),

        resetPagination: () => set({ currentPage: 1, totalItems: 0 }, false, 'resetPagination'),

        // Utility actions
        getReportsByAnalysisId: (analysisId: number): Report[] => {
          return get().reports.filter((report: Report) => report.analysisId === analysisId);
        },

        getReportsByFormat: (format: ReportFormat): Report[] => {
          return get().reports.filter((report: Report) => report.format === format);
        },

        getReportById: (id: number): Report | undefined => {
          return get().reports.find((report: Report) => report.id === id);
        },
      }),
      {
        name: 'reports-storage',
        partialize: state => ({
          // Solo persistir datos esenciales, no estados de loading
          currentFilter: state.currentFilter,
          selectedFormat: state.selectedFormat,
          currentPage: state.currentPage,
          pageSize: state.pageSize,
        }),
      },
    ),
    {
      name: 'reports-store',
    },
  ),
);
