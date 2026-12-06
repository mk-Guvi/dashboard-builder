"use client";
import React, { useState } from "react";
import ztMbLogo from "../../../public/images/zt-logo.svg";
import collapseIcon from "../../../public/images/collapse-content.svg";

import {
  BarChart,
  Bell,
  Briefcase,
  CircleDollarSign,
  Compass,
  HandCoins,
  HomeIcon,
  Megaphone,
  MessageCircle,
  Monitor,
  PackagePlus,
  Settings2,
  Shell,
  ShieldPlus,
} from "lucide-react";

import Image from "next/image";
import ProfileComponent from "../profile-component";
import { SideBarItems } from "./SidebarItems";
export const sidebarLinks = [
  {
    item: {
      title: "Dashboards",
      icon: BarChart,
      url: "/",
    },
  },
  {
    item: {
      title: "Campign",
      icon: Megaphone,
    },
  },
  {
    item: {
      title: "Products",
      icon: Briefcase,
    },
  },
  {
    item: {
      title: "Discover",
      icon: Compass,
    },
  },
  {
    item: {
      title: "Inbox",
      icon: MessageCircle,
    },
  },
  {
    item: {
      title: "Subscription",
      icon: CircleDollarSign,
    },
  },
  {
    item: {
      title: "Settings",
      icon: Settings2,
    },
  },
];
function AppSidebar({ name, email }: { name: string; email: string }) {
  const [isCollapsed, setCollapsed] = useState(true);
  return (
    <aside
      className={`flex-col relative  border-r hidden md:flex ${
        isCollapsed
          ? "w-[4rem] justify-center items-center py-[1rem] px-[0.6rem]"
          : "w-[16rem] px-[1.3rem] py-[0.5rem]"
      }   transition-all   duration-150 h-full   gap-3`}
    >
      <div
        className={`absolute -right-3.5 top-14 p-1 rounded-full border bg-white cursor-pointer hover:drop-shadow-md`}
        onClick={(e) => {
          e.stopPropagation();
          setCollapsed((prev) => !prev);
        }}
      >
        <Image height={20} width={20} src={collapseIcon.src} alt="collapse" />
      </div>
      <div className={`flex  items-center gap-1.5 ${!isCollapsed ? "pt-3" : "pt-0"}`}>
        <Image
          src={ztMbLogo.src}
          alt="zt"
          width={35}
          height={35}
          className=" object-contain"
        />
        {!isCollapsed ? (
          <span className="text-2xl font-semibold leading-none tracking-tight text-[#292E3C]">
            _Boards
          </span>
        ) : null}
      </div>

      <SideBarItems
        className="flex-1 px-2 sidebar-scroll"
        isCollapsed={isCollapsed}
        links={sidebarLinks}
      />
      <ProfileComponent isAvatarOnly={isCollapsed} name={name} email={email} />
    </aside>
  );
}

export default AppSidebar;
