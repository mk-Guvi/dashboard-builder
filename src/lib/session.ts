import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function getCurrentUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
}

export function unauthorized() {
  return NextResponse.json(
    { data: null, reportList: null, error: { code: "401", message: "Sign in required." } },
    { status: 401 },
  );
}
