"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

export function LoginForm({ mode = "login" }: { mode?: "login" | "signup" }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const signup = mode === "signup";

  return (
    <div className="rounded-xl border bg-card p-6 text-card-foreground shadow-none">
      <div className="mb-6 text-center">
        <h1 className="text-xl font-medium">{signup ? "Create an account" : "Welcome back"}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {signup
            ? "Use your email and a password of at least 8 characters."
            : "Sign in with your email and password."}
        </p>
      </div>
      <form
        className="flex flex-col gap-4"
        onSubmit={async (event) => {
          event.preventDefault();
          setPending(true);
          setError(null);
          const form = new FormData(event.currentTarget);
          const email = String(form.get("email") ?? "");
          const password = String(form.get("password") ?? "");
          const result = signup
            ? await authClient.signUp.email({
                name: String(form.get("name") ?? ""),
                email,
                password,
              })
            : await authClient.signIn.email({ email, password });
          setPending(false);
          if (result.error) {
            setError(result.error.message ?? (signup ? "Could not create the account." : "Could not sign in."));
            return;
          }
          router.push("/");
          router.refresh();
        }}
      >
        {signup ? (
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" required autoComplete="name" placeholder="Your name" />
          </div>
        ) : null}
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" placeholder="m@example.com" required autoComplete="email" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            maxLength={128}
            placeholder={signup ? "At least 8 characters" : "Password"}
            autoComplete={signup ? "new-password" : "current-password"}
          />
        </div>
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? (signup ? "Creating" : "Signing in") : signup ? "Create account" : "Login"}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          {signup ? (
            <>
              Already have an account?{" "}
              <Link href="/login" className="text-foreground underline underline-offset-4">
                Sign in
              </Link>
            </>
          ) : (
            <>
              Don&apos;t have an account?{" "}
              <Link href="/signup" className="text-foreground underline underline-offset-4">
                Sign up
              </Link>
            </>
          )}
        </p>
      </form>
    </div>
  );
}
