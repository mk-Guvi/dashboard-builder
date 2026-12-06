"use client";

import { useState } from "react";
import Link from "next/link";
import { MoreVertical } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const itemClass = "flex w-full rounded-md px-3 py-2 text-left text-sm hover:bg-gray-100";

export function ReportActionsMenu({
  reportName,
  viewHref,
  onEdit,
  onDelete,
}: {
  reportName: string;
  viewHref?: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);

  return (
    <Popover open={menuOpen} onOpenChange={setMenuOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`${reportName} actions`}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-foreground hover:bg-gray-100"
        >
          <MoreVertical size={16} />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" side="bottom" sideOffset={6} className="z-50 w-36 p-1">
        {viewHref ? (
          <Link href={viewHref} className={itemClass} onClick={close}>
            View
          </Link>
        ) : null}
        <button
          type="button"
          className={itemClass}
          onClick={() => {
            close();
            onEdit();
          }}
        >
          Edit
        </button>
        <button
          type="button"
          className="flex w-full rounded-md px-3 py-2 text-left text-sm hover:bg-red-50 hover:text-red-700"
          onClick={() => {
            close();
            onDelete();
          }}
        >
          Delete
        </button>
      </PopoverContent>
    </Popover>
  );
}
