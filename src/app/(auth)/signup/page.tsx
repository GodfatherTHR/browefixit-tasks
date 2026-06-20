"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { signUp } from "../actions";
import { Eye, EyeOff } from "lucide-react";
import { SkeletonAuth } from "@/components/ui/Skeleton";

/* ── Glass input wrapper (matches sign-in) ── */
const GlassInputWrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="rounded-2xl border border-white/10 bg-white/[0.05] backdrop-blur-sm transition-colors focus-within:border-brand-400/70 focus-within:bg-brand-500/10">
    {children}
  </div>
);

function SignupInner() {
  const params = useSearchParams();
  const error = params.get("error");
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="h-[100dvh] flex flex-col md:flex-row w-[100dvw] bg-[#030303] text-white">
      {/* Left: form */}
      <section className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="flex flex-col gap-6">
            {/* Logo */}
            <div className="animate-element animate-delay-50 flex items-center gap-2.5 mb-2">
              <img src="https://res.cloudinary.com/dkeqcvoqi/image/upload/v1781943381/new-logo_nhsjpc.png" alt="BWFi Logo" className="h-9 w-9 object-contain" />
              <span className="text-lg font-bold text-white">
                Browefixit Tasks
              </span>
            </div>

            <h1 className="animate-element animate-delay-100 text-4xl md:text-5xl font-semibold leading-tight">
              <span className="font-light text-white tracking-tighter">
                Create your account
              </span>
            </h1>
            <p className="animate-element animate-delay-200 text-white/55">
              Join your team on Browefixit Tasks.
            </p>

            {error && (
              <div className="animate-element animate-delay-200 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-4">
                {error}
              </div>
            )}

            <form className="space-y-5" action={signUp}>
              <div className="animate-element animate-delay-300">
                <label className="text-sm font-medium text-white/55 mb-1.5 block">
                  Full Name
                </label>
                <GlassInputWrapper>
                  <input
                    name="fullName"
                    type="text"
                    required
                    placeholder="Your name"
                    autoComplete="name"
                    className="w-full bg-transparent text-sm text-white placeholder:text-white/30 p-4 rounded-2xl focus:outline-none"
                  />
                </GlassInputWrapper>
              </div>

              <div className="animate-element animate-delay-400">
                <label className="text-sm font-medium text-white/55 mb-1.5 block">
                  Email Address
                </label>
                <GlassInputWrapper>
                  <input
                    name="email"
                    type="email"
                    required
                    placeholder="you@browefixit.com"
                    autoComplete="email"
                    className="w-full bg-transparent text-sm text-white placeholder:text-white/30 p-4 rounded-2xl focus:outline-none"
                  />
                </GlassInputWrapper>
              </div>

              <div className="animate-element animate-delay-500">
                <label className="text-sm font-medium text-white/55 mb-1.5 block">
                  Password
                </label>
                <GlassInputWrapper>
                  <div className="relative">
                    <input
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="At least 6 characters"
                      autoComplete="new-password"
                      minLength={6}
                      className="w-full bg-transparent text-sm text-white placeholder:text-white/30 p-4 pr-12 rounded-2xl focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-3 flex items-center"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5 text-white/40 hover:text-white transition-colors" />
                      ) : (
                        <Eye className="w-5 h-5 text-white/40 hover:text-white transition-colors" />
                      )}
                    </button>
                  </div>
                </GlassInputWrapper>
                <p className="text-xs text-white/35 mt-2">
                  Must be at least 6 characters.
                </p>
              </div>

              <button
                type="submit"
                className="animate-element animate-delay-600 w-full rounded-2xl bg-brand-500 py-4 font-medium text-white hover:bg-brand-600 transition-colors shadow-[0_8px_30px_rgba(255,77,31,0.3)]"
              >
                Create account
              </button>
            </form>

            <p className="animate-element animate-delay-700 text-center text-sm text-white/40">
              Already have an account?{" "}
              <a
                href="/login"
                className="text-brand-400 hover:underline transition-colors"
              >
                Sign in
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* Right: hero image */}
      <section className="hidden md:block flex-1 relative p-4">
        <div
          className="animate-slide-right animate-delay-300 absolute inset-4 rounded-3xl bg-cover bg-center"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=2160&q=80)",
          }}
        >
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-t from-black/60 via-transparent to-black/20" />
        </div>
      </section>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="h-screen w-screen bg-[#030303] flex items-center justify-center">
          <SkeletonAuth />
        </div>
      }
    >
      <SignupInner />
    </Suspense>
  );
}
