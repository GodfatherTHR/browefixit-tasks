import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number; // 0-100
  className?: string;
  color?: string; // override tailwind bg color
  showLabel?: boolean;
  size?: "sm" | "md";
}

export function ProgressBar({
  value,
  className,
  color,
  showLabel = false,
  size = "md",
}: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, value));
  // Color based on progress if not overridden
  const autoColor =
    pct >= 75
      ? "bg-emerald-500"
      : pct >= 50
        ? "bg-blue-500"
        : pct >= 25
          ? "bg-amber-500"
          : "bg-slate-400";

  return (
    <div className={cn("w-full", className)}>
      <div
        className={cn(
          "w-full rounded-full bg-slate-200 overflow-hidden",
          size === "sm" ? "h-1.5" : "h-2.5"
        )}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500",
            color || autoColor
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <div className="mt-1 text-xs text-slate-500">{pct}% complete</div>
      )}
    </div>
  );
}
