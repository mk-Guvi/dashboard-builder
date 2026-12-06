"use client";

import { Button } from "@/components/ui/button";
import { SkeletonLoader } from "./loaders";
import { useHomeState } from "./useHomeState";
import ReportsPlaceholder from "../../../../public/images/reports-placeholder.svg";
import { lazy, Suspense } from "react";

const LazyReportListCard = lazy(() => import("./ReportListCard"));
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";

export default function HomePage() {
  const {
    handleHomeState,
    onOpenDeleteReportModal,
    onOpenEditReportModal,
    homeState,
    onOpenCreateReportModal,
    onOpenTemplatesModal,
  } = useHomeState();

  return (
    <main className="flex h-full flex-col gap-3 bg-background ">
      <header className="inline-flex justify-between gap-2 px-2 flex-wrap">
        <h1 className="font-semibold tracking-wide text-2xl">My Dashboards</h1>
        {!homeState.loading && homeState.reports.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={onOpenTemplatesModal}>
              Templates
            </Button>
            <Button onClick={onOpenCreateReportModal}>Create Dashboard</Button>
          </div>
        )}
      </header>
      <section className="w-full flex-1 overflow-auto p-1 py-3">
        {homeState?.loading ? (
          <SkeletonLoader />
        ) : !homeState?.reports?.length ? (
          <div className="flex items-center flex-col gap-3 justify-center h-full w-full">
            <Image
              src={ReportsPlaceholder.src}
              height={200}
              width={200}
              alt="No Dashboards"
            />
            <h2 className="font-medium text-sm">
              Create Your Customized Dashboards.
            </h2>
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="outline" onClick={onOpenTemplatesModal}>
                Templates
              </Button>
              <Button onClick={onOpenCreateReportModal}>Create Dashboard</Button>
            </div>
          </div>
        ) : (
          <div className="h-full w-full flex flex-wrap gap-6">
            {homeState?.reports?.map((e) => {
              return (
                <Suspense
                  fallback={
                    <Skeleton className="h-48 w-full sm:w-80 rounded-md" />
                  }
                  key={e?.reportUrl}
                >
                  <LazyReportListCard
                    report={e}
                    onOpenEditReportModal={onOpenEditReportModal}
                    onOpenDeleteReportModal={onOpenDeleteReportModal}
                  />
                </Suspense>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
