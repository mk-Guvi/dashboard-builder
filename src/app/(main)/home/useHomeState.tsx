"use client";
import { useModal } from "@/app/providers/modalProvider";
import { useCallback, useEffect, useState } from "react";
import { CreateReportContent } from "./CreateReportModalContent";
import useReportsListStore from "@/store/reportsListStore";
import { EditReportContent } from "./EditReportModalContent";
import { DeleteReportContent } from "./DeleteReportModalContent";
import { TemplatesModalContent } from "./TemplatesModalContent";
import { getAllReportList } from "@/lib/pg/queries";

export type ReportListEntityT = {
  reportName: string;
  reportUrl: string;
};
export type HomeStateT = {
  reports: ReportListEntityT[];
  loading: boolean;
};

export const useHomeState = () => {
  const reportsStore = useReportsListStore((state) => state);
  const [homeState, setHomeState] = useState<HomeStateT>({
    loading: true,
    reports: reportsStore.reports,
  });
  const { handleState } = useModal();

  const handleHomeState = useCallback((payload: Partial<HomeStateT>) => {
    setHomeState((prev) => ({ ...prev, ...payload }));
  }, []);

  const onOpenCreateReportModal = () => {
    const onAddSuccess = (entity: ReportListEntityT) => {
      reportsStore.addReport(entity);
      setHomeState((prev) => ({ ...prev, reports: [...prev.reports, entity] }));
    };
    handleState({
      open: true,
      title: "Create Dashboard",
      description: "Your customized dashboard.",
      content: <CreateReportContent onAddSuccess={onAddSuccess} />,
    });
  };

  const onOpenTemplatesModal = () => {
    const onAddSuccess = (entity: ReportListEntityT) => {
      reportsStore.addReport(entity);
      setHomeState((prev) => ({ ...prev, reports: [...prev.reports, entity] }));
    };
    handleState({
      open: true,
      title: "Templates",
      description:
        "Preconfigured dashboards for the services usage review. Use adds a copy, and each widget can be filtered by service or date.",
      containerClassName: "max-w-xl sm:max-w-xl",
      content: (
        <TemplatesModalContent
          takenUrls={homeState.reports?.map((report) => report.reportUrl) ?? []}
          onAddSuccess={onAddSuccess}
        />
      ),
    });
  };

  useEffect(() => {
    if (reportsStore?.reports?.length) {
      handleHomeState({
        reports: reportsStore?.reports,
        loading: false,
      });
    } else {
      callReports();
    }
  }, []);

  const callReports = async () => {
    try {
      const response = await getAllReportList();
      const reports = response?.reportList as ReportListEntityT[];
      handleHomeState({
        loading: false,
        reports,
      });
      reportsStore.addReports(reports);
    } catch (e) {
      handleHomeState({ loading: false });
    }
  };

  const onOpenDeleteReportModal = useCallback((report: ReportListEntityT) => {
    const onDeleteSuccess = () => {
      reportsStore.deleteReport(report?.reportUrl);
      setHomeState((prev) => {
        return {
          ...prev,
          reports: prev.reports.filter((e) => e.reportUrl != report?.reportUrl),
        };
      });
    };
    handleState({
      open: true,
      title: "Delete Dashboard",
      description: "",
      content: (
        <DeleteReportContent
          report={report}
          onDeleteSuccess={onDeleteSuccess}
        />
      ),
    });
  }, []);

  const onOpenEditReportModal = useCallback((report: ReportListEntityT) => {
    const onUpdateSuccess = (reportUrl: string, report: ReportListEntityT) => {
      reportsStore.updateReport(reportUrl, report);
      setHomeState((prev) => {
        return {
          ...prev,
          reports: prev.reports.map((e) => {
            if (e?.reportUrl == reportUrl) {
              return report;
            } else {
              return e;
            }
          }),
        };
      });
    };
    handleState({
      open: true,
      title: "Edit Dashboard",
      description: "Edit your dashboard details.",
      content: (
        <EditReportContent report={report} onUpdateSuccess={onUpdateSuccess} />
      ),
    });
  }, []);
  return {
    homeState,
    handleHomeState,
    onOpenCreateReportModal,
    onOpenTemplatesModal,
    onOpenEditReportModal,
    onOpenDeleteReportModal,
  };
};
