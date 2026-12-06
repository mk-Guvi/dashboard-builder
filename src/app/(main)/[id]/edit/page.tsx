"use client";
import { Button } from "@/components/ui/button";
import { useParams, useRouter } from "next/navigation";
import React, { ReactNode, useCallback, useEffect, useState } from "react";
import { useModal } from "@/app/providers/modalProvider";
import useReportsListStore from "@/store/reportsListStore";
import { ReportActionsMenu } from "../../home/ReportActionsMenu";
import { EditReportContent } from "../../home/EditReportModalContent";
import { DeleteReportContent } from "../../home/DeleteReportModalContent";
import GridEditorLayout from "./GridEditorLayout";
import { useReportEditorState } from "./useReportEditorState";
import WidgetsList from "./WidgetsList";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { TouchBackend } from "react-dnd-touch-backend";
import ZtDrawer, { ZtDrawerPropsT } from "@/components/zt-components/ZtDrawer";
import { isMobile } from "react-device-detect";
import { SkeletonLoader } from "../../home/loaders";

const DndWrapper: React.FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <DndProvider backend={isMobile ? TouchBackend : HTML5Backend}>
      {children}
    </DndProvider>
  );
};

function ReportEditPage() {
  const {
    onOpenWidgets,
    updateLayout,
    handleFocusWidget,
    reportDetails,
    currentWidgetFocusId,
    draftState,
    removeItem,
    onDrop,
    loaders,
    updateDraftSave,
    drawerState,
    updateReportIdentity,
  } = useReportEditorState();
  const params = useParams();
  const router = useRouter();
  const { handleState } = useModal();
  const reportsStore = useReportsListStore();
  const reportUrl = reportDetails?.reportUrl || String(params?.id ?? "");
  const reportName = reportDetails?.reportName || "Dashboard";
  const report = { reportName, reportUrl };

  const onEditReport = () => {
    handleState({
      open: true,
      title: "Edit Dashboard",
      description: "Edit your dashboard details.",
      content: (
        <EditReportContent
          report={report}
          onUpdateSuccess={(previousUrl, next) => {
            reportsStore.updateReport(previousUrl, next);
            updateReportIdentity(next);
            if (next.reportUrl !== previousUrl) {
              router.replace(`/${next.reportUrl}/edit`);
            }
          }}
        />
      ),
    });
  };

  const onDeleteReport = () => {
    handleState({
      open: true,
      title: "Delete Dashboard",
      description: "",
      content: (
        <DeleteReportContent
          report={report}
          onDeleteSuccess={() => {
            reportsStore.deleteReport(report.reportUrl);
            router.push("/");
          }}
        />
      ),
    });
  };

  return (
    <main className="flex h-full  overflow-x-hidden flex-col gap-3 bg-background ">
      <header className="inline-flex items-center  gap-2 px-2 flex-wrap">
        <h1 className="font-semibold flex-1 tracking-wide text-2xl">
          {reportDetails?.reportName || "Dashboard"}
        </h1>
        <Button variant={"link"} onClick={onOpenWidgets}>
          Widgets
        </Button>
        <Button onClick={updateDraftSave} disabled={loaders.draftLoader}>
          {loaders?.draftLoader ? "Saving" : "Save"}
        </Button>
        <ReportActionsMenu
          reportName={reportName}
          viewHref={`/${reportUrl}`}
          onEdit={onEditReport}
          onDelete={onDeleteReport}
        />
      </header>
      <section className="w-full flex-1 flex overflow-auto p-1 py-3">
        <DndWrapper>
          {loaders?.pageLoading ? (
            <SkeletonLoader />
          ) : (
            <GridEditorLayout
              widgets={draftState?.widgets || []}
              removeItem={removeItem}
              handleFocusWidget={handleFocusWidget}
              onDrop={onDrop}
              currentWidgetFocusId={currentWidgetFocusId}
              gridLayoutProps={{
                onLayoutChange: updateLayout,
                layout: draftState?.layouts || [],
              }}
            />
          )}

          <ZtDrawer {...drawerState} />
        </DndWrapper>
      </section>
    </main>
  );
}

export default ReportEditPage;
