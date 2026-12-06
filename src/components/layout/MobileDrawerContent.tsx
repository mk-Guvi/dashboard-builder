import React from "react";
import { SideBarItems } from "./SidebarItems"; // Assuming SidebarItems component is correctly imported
import { sidebarLinks } from "./Sidebar";
import ProfileComponent from "../profile-component";

const MobileDrawerContent = ({ name, email }: { name: string; email: string }) => {
  return (
    <div className="flex flex-col p-2 pb-4 h-full">
      <div className="flex-1 overflow-y-auto">
        <SideBarItems
          className="flex-1 px-2 sidebar-scroll"
          isCollapsed={false}
          links={sidebarLinks}
          closeGlobalDrawer
        />
      </div>
      <ProfileComponent isAvatarOnly={false} name={name} email={email} />
    </div>
  );
};

export default MobileDrawerContent;
