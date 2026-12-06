"use client";

import React from "react";
import { Drawer } from "antd";

export type ZtDrawerPropsT = {
  content: React.ReactNode | React.ReactElement | React.ReactNode[];
  title?: React.ReactNode | React.ReactElement | React.ReactNode[] | string;
  footer?: React.ReactNode | React.ReactElement | React.ReactNode[];
  open: boolean;
  direction?: "top" | "left" | "right" | "bottom";
  contentClassName?: string;
  disable?: boolean;
  footerClassName?: string;
  titleClassName?: string;
  hideOverlay?: boolean;
  onClose: () => void;
};

function ZtDrawer({
  open,
  direction = "right",
  contentClassName = "",
  content,
  title,
  footer,
  footerClassName = "",
  titleClassName = "",
  hideOverlay,
  onClose,
}: ZtDrawerPropsT) {
  const side = direction === "left" || direction === "right";

  return (
    <Drawer
      title={title}
      footer={footer || null}
      open={open}
      placement={direction}
      onClose={onClose}
      width={side ? 320 : undefined}
      height={side ? undefined : "100%"}
      mask={!hideOverlay}
      maskClosable={!hideOverlay}
      destroyOnClose
      classNames={{
        header: titleClassName,
        footer: footerClassName,
      }}
      styles={{
        body: {
          padding: 0,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        },
      }}
    >
      <div className={`flex min-h-0 flex-1 flex-col overflow-hidden ${contentClassName}`}>
        {content}
      </div>
    </Drawer>
  );
}

export default ZtDrawer;
