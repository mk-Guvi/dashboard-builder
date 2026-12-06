import { Fragment, useEffect, useRef } from "react";
import GridLayout, { ReactGridLayoutProps } from "react-grid-layout";
import AutoSizer from "react-virtualized-auto-sizer";

import "/node_modules/react-grid-layout/css/styles.css";
import "/node_modules/react-resizable/css/styles.css";
import { preventDragBounce } from "@/lib/utils";
import { WidgetsT, WidgetTypeT } from "./Report.types";
import { RenderWidgets } from "./RenderWidgets";
import { Delete, DeleteIcon, Trash2Icon } from "lucide-react";
import { useDrop } from "react-dnd";
import {  WidgetNameByWidgetType } from "./helpers";

type Props = {
  widgets: WidgetsT[];
  removeItem: (itemId: string) => void;
  
  gridLayoutProps: ReactGridLayoutProps;
  currentWidgetFocusId: string;
  handleFocusWidget: (widgetId: string) => void;
  onDrop: (payload: { widgetType: WidgetTypeT }) => void;
};

function GridEditorLayout(props: Props) {
  const ref = useRef(null);
  const [{ isOver, isDragging}, drop] = useDrop({
    accept: "WIDGET",
    drop: (item) => {
      const wd = item as Record<string, any>;
      props?.onDrop({ widgetType: wd?.widgetType });
    },
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
      isDragging: !!monitor.getItem(),
      
    }),
  });
 
  drop(ref);
 
  return (
    <div
      ref={ref}
      className={`h-full w-full relative rounded  overflow-x-hidden ${isOver||isDragging ? 'bg-blue-100' : 'bg-gray-100'}`}
      onDragOver={preventDragBounce}
    >
      {props?.widgets?.length > 0 ? (
        <AutoSizer>
          {({ width, height }) => {
            if (width === 0) {
              return <Fragment> </Fragment>;
            }
            return (
              <GridLayout
                className="layout  droppable"
                
                preventCollision={true}
                allowOverlap={false}
                rowHeight={30}
                margin={[10, 40]}
                cols={12}
                useCSSTransforms={true}
                isDraggable={true}
                isResizable={true}
                isDroppable={false}
                width={width}
                style={{
                  
                  width: `${width}px`,
                  height: `${height}px`,
                  overflowY: "auto",
                  overflowX: "hidden",
                }}
                {...props?.gridLayoutProps}
                onDragStop={(layout, oldItem, newItem, placeholder, event, element) => {
                  props.gridLayoutProps.onDragStop?.(
                    layout,
                    oldItem,
                    newItem,
                    placeholder,
                    event,
                    element,
                  );
                  if (!oldItem || !newItem) return;
                  if (oldItem.x === newItem.x && oldItem.y === newItem.y) {
                    props.handleFocusWidget(String(newItem.i));
                  }
                }}
              >
                {props?.widgets?.map((widget) => (
                  <div key={widget?.id} className="bg-background rounded-md">
                    {props?.currentWidgetFocusId === widget.id ? (
                      <div className="absolute !z-50 -top-[25px]  tracking-wider font-medium left-0.5 flex items-center gap-1.5 text-[0.6rem] text-white rounded-b-none rounded p-1.5 px-2 bg-blue-500">
                        <p>{WidgetNameByWidgetType[widget.type]}</p>
                        {/* <div className="cursor-pointer rounded hover:drop-shadow-md p-0.5 hover:text-red-500 hover:bg-white">
                        <Trash2Icon
                          size={13}
                          className="text-inherit"
                          onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            props.removeItem(widget.id);
                          }}
                        />
                      </div> */}
                      </div>
                    ) : null}

                    <RenderWidgets
                      isView={false}
                      currentWidgetFocusId={props.currentWidgetFocusId}
                      handleFocusWidget={props.handleFocusWidget}
                
                      widget={widget}
                      removeItem={props.removeItem}
                    />
                  </div>
                ))}
              </GridLayout>
            );
          }}
        </AutoSizer>
      ) : (
        <div className="h-full z-10 absolute text-black w-full flex items-center justify-center font-semibold text-xl tracking-wider">
          Add your widgets.
        </div>
      )}
    </div>
  );
}

export default GridEditorLayout;

