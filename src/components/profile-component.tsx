"use client";

import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { authClient } from "@/lib/auth-client";

function initials(name: string) {
  const letters = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return letters || "U";
}

function ProfileComponent({
  isAvatarOnly,
  name,
  email,
}: {
  isAvatarOnly: boolean;
  name: string;
  email: string;
}) {
  const router = useRouter();
  const signOut = async () => {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  };

  if (isAvatarOnly) {
    return (
      <button type="button" onClick={signOut} aria-label="Sign out" title="Sign out" className="rounded-full">
        <Avatar className="border border-border">
          <AvatarFallback>{initials(name)}</AvatarFallback>
        </Avatar>
      </button>
    );
  }

  return (
    <div className="flex items-center gap-3 rounded-xl bg-gray-100 px-3 py-2.5 drop-shadow">
      <Avatar className="border border-border">
        <AvatarFallback>{initials(name)}</AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate text-sm font-semibold">{name}</p>
        <p className="truncate text-xs text-gray-600">{email}</p>
        <button type="button" onClick={signOut} className="w-fit text-xs underline underline-offset-2">
          Sign out
        </button>
      </div>
    </div>
  );
}

export default ProfileComponent;
