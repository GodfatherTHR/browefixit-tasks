import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  color?: string; // tailwind class fragment e.g. "bg-blue-100 text-blue-700"
}

export function Badge({
  className,
  color = "bg-slate-100 text-slate-700",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
        color,
        className
      )}
      {...props}
    />
  );
}
