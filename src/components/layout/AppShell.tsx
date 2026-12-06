"use client";

import AppHeader from "@/components/layout/AppHeader";
import AppSidebar from "@/components/layout/Sidebar";

export default function AppShell({
  children,
  name,
  email,
}: {
  children: React.ReactNode;
  name: string;
  email: string;
}) {
  return (
    <div className="flex h-full w-full flex-col sidebar-scroll md:flex-row">
      <AppSidebar name={name} email={email} />
      <AppHeader name={name} email={email} />
      <div className="h-full flex-1 overflow-y-auto overflow-x-hidden p-6 pt-24 md:px-[1.3rem] md:py-[1rem]">
        {children}
      </div>
    </div>
  );
}
