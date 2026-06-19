"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { signIn } from "../actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

function LoginForm() {
  const params = useSearchParams();
  const error = params.get("error");
  const redirect = params.get("redirect") || "/app";

  return (
    <div className="space-y-8">
      <div className="lg:hidden flex items-center gap-2 mb-8">
        <div className="h-9 w-9 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold">
          B
        </div>
        <span className="text-xl font-bold text-slate-900">Browefixit Tasks</span>
      </div>

      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-slate-900">Welcome back</h2>
        <p className="text-slate-500">
          Sign in to manage your team&apos;s tasks and boards.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3">
          {error}
        </div>
      )}

      <form action={signIn} className="space-y-5">
        <input type="hidden" name="redirect" value={redirect} />
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700">Email</label>
          <Input
            type="email"
            name="email"
            required
            placeholder="you@browefixit.com"
            autoComplete="email"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700">Password</label>
          <Input
            type="password"
            name="password"
            required
            placeholder="••••••••"
            autoComplete="current-password"
          />
        </div>

        <Button type="submit" size="lg" className="w-full">
          Sign in
        </Button>
      </form>

      <p className="text-center text-sm text-slate-500">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="text-brand-600 font-medium hover:underline"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="text-slate-400">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
