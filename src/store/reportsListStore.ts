import { ReportListEntityT } from '@/app/(main)/home/useHomeState';
import create from 'zustand';

// Define the store's state and actions
interface ReportsListState {
  reports: ReportListEntityT[];
  addReport: (report: ReportListEntityT) => void;
  addReports: (newReports: ReportListEntityT[]) => void;
  updateReport: (reportUrl: string, updatedReport: Partial<ReportListEntityT>) => void;
  deleteReport: (reportUrl: string) => void;
  getReport: (reportUrl: string) => ReportListEntityT | undefined;
}

// Create the Zustand store
const useReportsListStore = create<ReportsListState>((set, get) => ({
  reports: [],

  addReport: (report) =>
    set((state) => ({
      reports: [...state.reports, report],
    })),

  addReports: (newReports) =>
    set((state) => ({
      reports: [...state.reports, ...newReports],
    })),

  updateReport: (reportUrl, updatedReport) =>
    set((state) => ({
      reports: state.reports.map((report) =>
        report.reportUrl === reportUrl
          ? { ...report, ...updatedReport }
          : report
      ),
    })),

  deleteReport: (reportUrl) =>
    set((state) => ({
      reports: state.reports.filter((report) => report.reportUrl !== reportUrl),
    })),

  getReport: (reportUrl) =>
    get().reports.find((report) => report.reportUrl === reportUrl),
}));

export default useReportsListStore;
