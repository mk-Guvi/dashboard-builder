"use client";
import { useEffect, useRef, useState } from "react";
import  { Responsive } from "react-grid-layout";

import "/node_modules/react-grid-layout/css/styles.css";
import "/node_modules/react-resizable/css/styles.css";

import { RenderWidgets } from "./edit/RenderWidgets";
import { useParams } from "next/navigation";
import { ReportDetailsT } from "./edit/useReportEditorState";
import { getReportDetails } from "@/lib/pg/queries";
import { SkeletonLoader } from "../home/loaders";

function ReportBuilderViewer() {
  const containerRef = useRef<HTMLElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(([entry]) => {
      setContainerWidth(entry.contentRect.width);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);
  const [loading,setLoading]=useState(true)
  const params = useParams();
  const [reportDetails, setReportDetails] = useState<ReportDetailsT>({
    reportName: "",
    reportUrl: "",
    mainState: {
      widgets: [],
      layouts: [],
    },
  });
useEffect(()=>{
  getStateDetails()
},[])
  const getStateDetails = async () => {
    try {
      const response = await getReportDetails(`${params?.id}`);
      if (!response?.error && response?.data) {
        setReportDetails({
          mainState: {
            layouts: response?.data?.draftState?.layouts || [],
            widgets: response?.data?.draftState?.widgets || [],
          },
          reportName: response?.data?.reportName,
          reportUrl: response?.data?.reportUrl,
        });
      }
      setLoading(false)
    } catch (e) {
      console.log(e);
    }
  };
  return (
    <main className="flex h-full flex-col gap-3 bg-background ">
      <header className="inline-flex justify-between gap-2 px-2 flex-wrap">
        <h1 className="font-semibold tracking-wide text-2xl">{reportDetails?.reportName||'Dashboard'}</h1>
      </header>
      <section ref={containerRef} className="w-full min-w-0 flex-1 h-full rounded flex overflow-y-auto">
        {containerWidth > 0 && <Responsive
          width={containerWidth}
          breakpoints={{ lg: 1100, md: 896, sm: 668, xs: 380, xxs: 0 }}
          rowHeight={30}
          margin={[10, 40]}
          containerPadding={[0, 0]}
          className="layout "
          cols={{
            lg: 12,
            md: 10,
            sm: 6,
            xs: 4,
            xxs: 2,
          }}
          layouts={{ lg: reportDetails?.mainState?.layouts||[] }}
          style={{
            width: `100%`,
            height: `100%`,
          }}
          autoSize={true}
          isResizable={false}
          isDraggable={false}
          isDroppable={false}
          allowOverlap={false}
          preventCollision={false}
          useCSSTransforms={true}
        >
          {loading?<SkeletonLoader/>:!reportDetails?.mainState?.widgets?.length ? (
            <h1 className="flex h-full w-full items-center justify-center">
              No Widgets Found
            </h1>
          ) : (
            reportDetails?.mainState?.widgets?.map((item) => {
              return (
                <div
                  key={item.id}
                  className="z-0 py-1 sm:py-0.5 px-2 sm:px-1"
                >
                  <RenderWidgets widget={item} isView={true} />
                </div>
              );
            })
          )}
        </Responsive>}
      </section>
    </main>
  );
}

export default ReportBuilderViewer;
