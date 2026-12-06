"use client";
import { useModal } from "@/app/providers/modalProvider";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  BarChartWidgetT,
  ReportLayoutT,
  WidgetsT,
  WidgetTypeT,
} from "./Report.types";
import { makeId, useChangeListener } from "@/lib/utils";
import GridLayout from "react-grid-layout";
import {
  addWidgetData,
  getSampleWidget,
  layoutUpdater,
  renderLayoutWidth,
  WidgetNameByWidgetType,
} from "./helpers";
import { produce } from "immer";
import { useDrawer } from "@/app/providers/drawerProvider";

import {
  getReportDetails,
  onUpdateReportDetails,
} from "@/lib/pg/queries";
import { useParams } from "next/navigation";
import { useToast } from "@/components/ui/use-toast";
import { CommonChartSettingsHeader } from "./widgetSettings/SettingsHeader";
import {
  BarChartSettingsContent,
  LineChartSettingsContent,
  MetricSettingsContent,
  PieChartSettingsContent,
} from "./widgetSettings";
import { Button } from "@/components/ui/button";
import { ZtDrawerPropsT } from "@/components/zt-components/ZtDrawer";
import WidgetsList from "./WidgetsList";

export type ReportStateT = {
  widgets: WidgetsT[];
  layouts: ReportLayoutT[];
};
export type ReportEditorLoadersT = {
  pageLoading: boolean;
  entitiesLoading: boolean;
  draftLoader: boolean;
  publishLoader: boolean;
};
export type ReportDetailsT = {
  reportName: string;
  reportUrl: string;
  mainState: ReportStateT;
};
export const useReportEditorState = () => {
  const params = useParams();
  const [currentWidgetFocusId, setCurrentWidgetFocusId] = useState("");
  const [saveWatcher, recordSaveWatcher] = useChangeListener(500);

  const [reportDetails, setReportDetails] = useState<ReportDetailsT>({
    reportName: "",
    reportUrl: "",
    mainState: {
      widgets: [],
      layouts: [],
    },
  });
  const [draftState, setDraftState] = useState<ReportStateT>({
    widgets: [],
    layouts: [],
  });
  const { toast } = useToast();
  const [loaders, setLoaders] = useState<ReportEditorLoadersT>({
    pageLoading: true,
    entitiesLoading: true,
    draftLoader: false,
    publishLoader: false,
  });
  const { handleState: handleModalState } = useModal();
  const [drawerState, setDrawer] = useState<ZtDrawerPropsT>({
    open: false,
    content: <></>,
    onClose: () => {
      handleDrawerState({ open: false });
    },
  });

  const handleDrawerState = useCallback((payload: Partial<ZtDrawerPropsT>) => {
    setDrawer((prev) => ({ ...prev, ...payload }));
  }, []);
  const saveWidgetRef = useRef<() => void>(() => {});
  const bindSave = useCallback((save: () => void) => {
    saveWidgetRef.current = save;
  }, []);
  const settingsFooter = (
    <div className="flex items-center justify-end gap-2">
      <Button variant="outline" onClick={() => handleDrawerState({ open: false })}>
        Cancel
      </Button>
      <Button onClick={() => saveWidgetRef.current()}>Save</Button>
    </div>
  );
  const onOpenWidgets = () => {
    handleDrawerState({
      open: true,
      hideOverlay: true,
      direction: "right",
      title: "Widgets",
      footer: (
        <div className="flex items-center justify-end">
          <Button
            onClick={() => {
              handleDrawerState({ open: false });
            }}
          >
            Close
          </Button>
        </div>
      ),
      content: <WidgetsList handleDrawerState={handleDrawerState} />,
    });
  };
  useEffect(() => {
    getStateDetails();
  }, []);

  useEffect(() => {
    if (saveWatcher) {
      updateDraftSave();
    }
  }, [saveWatcher]);
  const updateDraftSave = async () => {
    handleLoaders({ draftLoader: true });
    const response = await onUpdateReportDetails(reportDetails.reportUrl, {
      draftState,
    });
    if (response?.error) {
      toast({
        title: "Failed to Save data.",
        variant: "destructive",
      });
    }
    handleLoaders({ draftLoader: false });
  };
  const getStateDetails = async () => {
    try {
      const response = await getReportDetails(`${params?.id}`);
      if (!response?.error && response?.data) {
        setReportDetails({
          mainState: {
            layouts: response?.data?.mainState?.layouts || [],
            widgets: response?.data?.mainState?.widgets || [],
          },
          reportName: response?.data?.reportName,
          reportUrl: response?.data?.reportUrl,
        });
        setDraftState({
          layouts: response?.data?.draftState?.layouts || [],
          widgets: response?.data?.draftState?.widgets || [],
        });
      }
      handleLoaders({ pageLoading: false });
    } catch (e) {
      console.log(e);
    }
  };
  const handleLoaders = useCallback(
    (payload: Partial<ReportEditorLoadersT>) => {
      setLoaders((prev) => ({ ...prev, ...payload }));
    },
    []
  );
  const handleDraftState = useCallback((payload: Partial<ReportStateT>) => {
    setDraftState((prev) => ({ ...prev, ...payload }));
  }, []);
  const onCloseDrawer = () => {
    handleDrawerState({ open: false });
  };

  const handleFocusWidget = useCallback(
    (widgetId: string) => {
      if (widgetId) {
        const widgetDetails = draftState.widgets.find((e) => e.id === widgetId);
        if (widgetDetails) {
          let widgetContent = null;

          switch (widgetDetails.type) {
            case "BAR_CHART":
              widgetContent = (
                <BarChartSettingsContent
                  widgetDetails={widgetDetails}
                  onBindSave={bindSave}
                  onClose={onCloseDrawer}
                  onSaveWidget={(updatedWidget) => {
                    setDraftState((prev) => ({
                      ...prev,
                      widgets: prev.widgets.map((e) =>
                        e.id === updatedWidget.id ? updatedWidget : e
                      ),
                    }));
                  }}
                />
              );
              break;
            case "PIE_CHART":
              widgetContent = (
                <PieChartSettingsContent
                  onClose={onCloseDrawer}
                  onBindSave={bindSave}
                  widgetDetails={widgetDetails}
                  onSaveWidget={(updatedWidget) => {
                    setDraftState((prev) => ({
                      ...prev,
                      widgets: prev.widgets.map((e) =>
                        e.id === updatedWidget.id ? updatedWidget : e
                      ),
                    }));
                  }}
                />
              );
              break;
            case "LINE_CHART":
              widgetContent = (
                <LineChartSettingsContent
                  onClose={onCloseDrawer}
                  onBindSave={bindSave}
                  widgetDetails={widgetDetails}
                  onSaveWidget={(updatedWidget) => {
                    setDraftState((prev) => ({
                      ...prev,
                      widgets: prev.widgets.map((e) =>
                        e.id === updatedWidget.id ? updatedWidget : e
                      ),
                    }));
                  }}
                />
              );
              break;
            case "METRIC":
              widgetContent = (
                <MetricSettingsContent
                  onClose={onCloseDrawer}
                  onBindSave={bindSave}
                  widgetDetails={widgetDetails}
                  onSaveWidget={(updatedWidget) => {
                    setDraftState((prev) => ({
                      ...prev,
                      widgets: prev.widgets.map((e) =>
                        e.id === updatedWidget.id ? updatedWidget : e
                      ),
                    }));
                  }}
                />
              );
              break;
            default:
              break;
          }

          if (widgetContent) {
            handleDrawerState({
              hideOverlay: true,
              direction: "right",
              open: true,
              footer: settingsFooter,
              onClose: () => {
                handleDrawerState({ open: false });
              },
              title: (
                <CommonChartSettingsHeader
                  removeItem={removeItem} // Assuming removeItem is defined elsewhere
                  widgetDetails={widgetDetails}
                />
              ),
              content: widgetContent,
            });
          }
        }
      } else {
        handleDrawerState({ open: false });
      }
      setCurrentWidgetFocusId(widgetId);
    },
    [draftState.widgets]
  );

  const removeItem = useCallback((widgetId: string) => {
    setDraftState((prev) => {
      const data = produce(prev, (draft) => {
        const tempData = draft["layouts"];
        const widgetData = draft["widgets"];
        draft["layouts"] = tempData?.filter((widget) => widget.i !== widgetId);
        draft["widgets"] = widgetData?.filter((e) => e.id !== widgetId);
      });
      return data;
    });

    handleFocusWidget("");
  }, []);

  const onDrop = useCallback((payload: { widgetType: WidgetTypeT }) => {
    var widgetType: WidgetTypeT = payload?.widgetType;

    if (!widgetType) return;
    let itemId = makeId({ prefixText: `${widgetType}-item`, length: 8 });
    const widgetData: WidgetsT = getSampleWidget(widgetType);
    setDraftState((prev) => {
      const layoutSizeData = renderLayoutWidth(
        itemId,
        widgetType,
        prev?.layouts || []
      );
      const data = produce(prev, (draft) => {
        draft["layouts"] = [...draft["layouts"], layoutSizeData];
        draft["widgets"] = [
          ...(draft["widgets"] || []),
          { ...widgetData, id: itemId },
        ];
      });
      return data;
    });
    recordSaveWatcher();
    handleFocusWidget(itemId);
  }, []);

  const updateLayout = useCallback(
    (layoutStack: GridLayout.Layout[]) => {
      if (layoutStack?.length) {
        const updatedData = layoutUpdater(layoutStack);

        const updatedPageData = produce(draftState, (draft) => {
          draft["layouts"] = updatedData || [];
        });
        setDraftState(updatedPageData);
        recordSaveWatcher();
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [draftState?.widgets]
  );

  return {
    handleModalState,
    handleLoaders,
    handleDraftState,
    draftState,
    loaders,
    reportDetails,
    currentWidgetFocusId,
    removeItem,
    onDrop,
    updateLayout,
    handleFocusWidget,
    updateDraftSave,
    onOpenWidgets,
    drawerState,
    updateReportIdentity: (next: { reportName: string; reportUrl: string }) => {
      setReportDetails((prev) => ({
        ...prev,
        reportName: next.reportName,
        reportUrl: next.reportUrl,
      }));
    },
  };
};
