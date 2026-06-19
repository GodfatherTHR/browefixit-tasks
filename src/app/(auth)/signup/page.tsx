"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { signUp } from "../actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

function SignupForm() {
  const params = useSearchParams();
  const error = params.get("error");

  return (
    <div className="space-y-8">
      <div className="lg:hidden flex items-center gap-2 mb-8">
        <div className="h-9 w-9 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold">
          B
        </div>
        <span className="text-xl font-bold text-slate-900">Browefixit Tasks</span>
      </div>

      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-slate-900">Create your account</h2>
        <p className="text-slate-500">
          Join your team on Browefixit Tasks.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3">
          {error}
        </div>
      )}

      <form action={signUp} className="space-y-5">
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700">Full name</label>
          <Input
            type="text"
            name="fullName"
            required
            placeholder="Your name"
            autoComplete="name"
          />
        </div>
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
            placeholder="At least 6 characters"
            autoComplete="new-password"
            minLength={6}
          />
          <p className="text-xs text-slate-400">
            Must be at least 6 characters.
          </p>
        </div>

        <Button type="submit" size="lg" className="w-full">
          Create account
        </Button>
      </form>

      <p className="text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link
          href="/login"
          className="text-brand-600 font-medium hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="text-slate-400">Loading...</div>}>
      <SignupForm />
    </Suspense>
  );
}
