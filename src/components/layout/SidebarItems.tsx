"use client";
import { useMemo } from "react";
import Link from "next/link";
import { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";
import { buttonVariants } from "../ui/button";
import { useDrawer } from "@/app/providers/drawerProvider";

export type SidebarLinkEntityT = {
  title: string;
  icon?: LucideIcon;
  url?: string;
};
interface NavProps {
  isCollapsed?: boolean;
  className?: string;
  closeGlobalDrawer?: boolean;
  links: {
    group?: { name: string; items: SidebarLinkEntityT[] };
    item?: SidebarLinkEntityT;
  }[];
}

export function SideBarItems({
  links,
  isCollapsed,
  closeGlobalDrawer,
  className = "",
}: NavProps) {
  const { clearState } = useDrawer();
  const selectedItem = useMemo(() => {
    return "Dashboards";
  }, []);

  const onClick = () => {
    if (closeGlobalDrawer) {
      clearState();
    }
  };

  return (
    <TooltipProvider>
      <div
        className={`group flex relative flex-col mt-4  gap-4 py-2  ${className}`}
      >
        <nav className="grid gap-1 ">
          {links.map((linkGroup, groupIndex) =>
            linkGroup.group ? (
              <div key={groupIndex}>
                <div className="font-normal   my-2  text-xs">
                  {linkGroup.group.name}
                </div>
                <div className="flex flex-col  z-10 gap-1.5 w-full ">
                  {linkGroup.group.items.map((linkItem, itemIndex) =>
                    isCollapsed ? (
                      <Tooltip key={itemIndex}>
                        <TooltipTrigger>
                          <Link
                            href={linkItem?.url || "#"}
                            className={cn(
                              buttonVariants({
                                variant: "link-button",
                                size: "sm",
                              }),
                              !isCollapsed && "justify-start",
                              selectedItem === linkItem?.title
                                ? "!bg-primary text-gray-100"
                                : ""
                            )}
                          >
                            {linkItem.icon && (
                              <linkItem.icon className="h-4 w-4" />
                            )}

                            {!isCollapsed && linkItem.title}
                          </Link>
                          <TooltipContent side="right">
                            <p>{linkItem.title}</p>
                          </TooltipContent>
                        </TooltipTrigger>
                      </Tooltip>
                    ) : (
                      <Link
                        key={itemIndex}
                        href={linkItem?.url || "#"}
                        className={cn(
                          buttonVariants({
                            variant: "link-button",
                            size: "sm",
                          }),
                          !isCollapsed && "justify-start",
                          selectedItem === linkItem?.title
                            ? "!bg-primary text-gray-100"
                            : ""
                        )}
                      >
                        {linkItem.icon && <linkItem.icon className="h-4 w-4" />}

                        {!isCollapsed && linkItem.title}
                      </Link>
                    )
                  )}
                </div>
              </div>
            ) : (
              linkGroup.item &&
              (isCollapsed ? (
                <Tooltip key={groupIndex}>
                  <TooltipTrigger>
                    <TooltipContent side="right">
                      <p>{linkGroup.item.title}</p>
                    </TooltipContent>

                    <Link
                      href={linkGroup?.item?.url || "#"}
                      className={cn(
                        "px-2 z-10",
                        buttonVariants({ variant: "link-button", size: "sm" }),
                        !isCollapsed && "justify-start",
                        selectedItem === linkGroup?.item?.title
                          ? "!bg-primary text-gray-100"
                          : ""
                      )}
                    >
                      {linkGroup.item.icon && (
                        <linkGroup.item.icon className="h-4 w-4" />
                      )}

                      {!isCollapsed && linkGroup.item.title}
                    </Link>
                  </TooltipTrigger>
                </Tooltip>
              ) : (
                <Link
                  key={groupIndex}
                  href={linkGroup?.item?.url || "#"}
                  onClick={onClick}
                  className={cn(
                    "px-2 z-10",
                    buttonVariants({ variant: "link-button", size: "sm" }),
                    !isCollapsed && "justify-start",
                    selectedItem === linkGroup?.item?.title
                      ? "!bg-primary text-gray-100"
                      : ""
                  )}
                >
                  {linkGroup.item.icon && (
                    <linkGroup.item.icon className="h-4 w-4" />
                  )}

                  {!isCollapsed && linkGroup.item.title}
                </Link>
              ))
            )
          )}
        </nav>
      </div>
    </TooltipProvider>
  );
}
