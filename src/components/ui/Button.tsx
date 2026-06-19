"use client";

import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type Size = "sm" | "md" | "lg" | "icon";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

const variants: Record<Variant, string> = {
  primary:
    "bg-brand-500/80 text-white backdrop-blur-xl border border-brand-400/30 hover:bg-brand-500 hover:border-brand-400/50 hover:shadow-[0_0_24px_rgba(255,77,31,0.35)] active:bg-brand-600",
  secondary:
    "bg-white/[0.07] text-white/80 backdrop-blur-xl border border-white/10 hover:bg-white/[0.12] hover:border-white/20 hover:text-white active:bg-white/[0.16]",
  ghost:
    "text-white/60 hover:bg-white/[0.08] hover:text-white/90 active:bg-white/[0.12] backdrop-blur-sm",
  danger:
    "bg-red-500/70 text-white backdrop-blur-xl border border-red-400/30 hover:bg-red-500/90 hover:border-red-400/50 hover:shadow-[0_0_18px_rgba(239,68,68,0.3)] active:bg-red-600",
  outline:
    "border border-white/15 bg-white/[0.04] text-white/80 backdrop-blur-xl hover:bg-white/[0.09] hover:border-white/25 hover:text-white active:bg-white/[0.14]",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-base",
  icon: "h-9 w-9",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#030303]",
          "disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {loading && (
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        )}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
