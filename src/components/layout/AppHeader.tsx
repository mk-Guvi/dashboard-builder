import React from "react";
import Image from "next/image";

import ztMbLogo from "../../../public/images/zt-logo.svg";

import { Menu } from "lucide-react";
import { useDrawer } from "@/app/providers/drawerProvider";
import MobileDrawerContent from "./MobileDrawerContent";

function AppHeader({ name, email }: { name: string; email: string }) {
  const { handleState } = useDrawer();

  const openModal = () => {
    handleState({
      open: true,
      content: <MobileDrawerContent name={name} email={email} />,
      contentClassName: "w-full",
      direction: "left",
      title: (
        <div className="flex items-center gap-1.5">
          <Image
            src={ztMbLogo.src}
            alt="zt"
            width={33}
            height={33}
            className=" object-contain"
          />
          <span className="text-2xl font-semibold leading-none tracking-tight text-[#292E3C]">
            _Boards
          </span>
        </div>
      ),
    });
  };

  return (
    <header className="flex md:hidden items-center border w-10/12 bg-background fixed top-3 left-1/2 drop-shadow-lg -translate-x-1/2 z-40  gap-4 py-[0.6rem] px-[1.5rem]  rounded-full">
      <div className="flex flex-1 items-center gap-1.5">
        <Image
          src={ztMbLogo.src}
          alt="zt"
          width={33}
          height={33}
          className=" object-contain"
        />
        <span className="text-2xl font-semibold leading-none tracking-tight text-[#292E3C]">
          _Boards
        </span>
      </div>

      <Menu onClick={openModal} />
    </header>
  );
}

export default AppHeader;
