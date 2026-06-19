"use client";

import { cn } from "@/lib/utils";

export function SkeletonBase({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl bg-white/[0.04] border border-white/10 shadow-[inset_1px_1px_0_rgba(255,255,255,0.05)]",
        className
      )}
      {...props}
    />
  );
}

export function SkeletonText({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse h-4 bg-white/[0.08] rounded-md", className)}
      {...props}
    />
  );
}

export function SkeletonDashboard() {
  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header Skeleton */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <SkeletonText className="h-7 w-56 bg-white/[0.12]" />
          <SkeletonText className="h-4 w-44" />
        </div>
        <SkeletonBase className="h-10 w-32" />
      </div>

      {/* Stats Cards Skeleton */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <SkeletonBase key={i} className="p-5 h-28 flex flex-col justify-between" />
        ))}
      </div>

      {/* Main Grid Skeleton */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Department Progress List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between pb-2">
            <SkeletonText className="h-5 w-40 bg-white/[0.1]" />
            <SkeletonText className="h-4 w-20" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <SkeletonBase key={i} className="p-5 h-44 space-y-4 flex flex-col justify-between" />
            ))}
          </div>
        </div>

        {/* Sidebar Activity Panels */}
        <div className="space-y-6">
          {/* My Tasks */}
          <SkeletonBase className="p-5 space-y-4">
            <SkeletonText className="h-5 w-28 bg-white/[0.1]" />
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex justify-between items-center gap-3">
                  <div className="space-y-2 flex-1">
                    <SkeletonText className="h-4 w-3/4" />
                    <SkeletonText className="h-3 w-1/2" />
                  </div>
                  <SkeletonBase className="h-6 w-12 rounded-full shrink-0" />
                </div>
              ))}
            </div>
          </SkeletonBase>

          {/* Recent Activity */}
          <SkeletonBase className="p-5 space-y-4">
            <SkeletonText className="h-5 w-32 bg-white/[0.1]" />
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex gap-3">
                  <SkeletonBase className="h-8 w-8 rounded-full shrink-0" />
                  <div className="space-y-2 flex-1">
                    <SkeletonText className="h-3.5 w-full" />
                    <SkeletonText className="h-3 w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          </SkeletonBase>
        </div>
      </div>
    </div>
  );
}

export function SkeletonBoard() {
  return (
    <div className="flex flex-col h-[calc(100vh-200px)] space-y-6">
      {/* Board Header Skeleton */}
      <div className="space-y-2">
        <SkeletonText className="h-7 w-48 bg-white/[0.12]" />
        <SkeletonText className="h-4 w-72" />
      </div>

      {/* Kanban Board Columns Skeleton */}
      <div className="flex-1 overflow-x-auto pb-4">
        <div className="flex gap-4 h-full min-w-fit">
          {[...Array(3)].map((_, colIndex) => (
            <div
              key={colIndex}
              className="w-72 shrink-0 flex flex-col rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-sm p-3 space-y-3"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between px-1">
                <SkeletonText className="h-4 w-28 bg-white/[0.1]" />
                <SkeletonBase className="h-5 w-7 rounded-full" />
              </div>

              {/* Task Cards */}
              <div className="space-y-2 flex-1">
                {[...Array(colIndex === 0 ? 3 : colIndex === 1 ? 2 : 1)].map((_, cardIndex) => (
                  <SkeletonBase key={cardIndex} className="p-4 space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <SkeletonText className="h-4 w-5/6" />
                    </div>
                    <SkeletonText className="h-3 w-full" />
                    <div className="flex justify-between items-center pt-2">
                      <SkeletonBase className="h-5 w-16 rounded-full" />
                      <div className="flex gap-1">
                        <SkeletonBase className="h-6 w-6 rounded-full" />
                      </div>
                    </div>
                  </SkeletonBase>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SkeletonAuth() {
  return (
    <div className="w-full max-w-md space-y-6 p-6">
      {/* Logo Skeleton */}
      <div className="flex items-center gap-2">
        <SkeletonBase className="h-9 w-9 rounded-lg" />
        <SkeletonText className="h-5 w-32 bg-white/[0.12]" />
      </div>

      {/* Welcome Title */}
      <div className="space-y-2 pt-4">
        <SkeletonText className="h-10 w-2/3 bg-white/[0.12]" />
        <SkeletonText className="h-4 w-3/4" />
      </div>

      {/* Form Fields */}
      <div className="space-y-4 pt-4">
        <div className="space-y-2">
          <SkeletonText className="h-4 w-24" />
          <SkeletonBase className="h-12 w-full rounded-2xl" />
        </div>
        <div className="space-y-2">
          <SkeletonText className="h-4 w-20" />
          <SkeletonBase className="h-12 w-full rounded-2xl" />
        </div>
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <SkeletonBase className="h-4 w-4 rounded" />
            <SkeletonText className="h-3 w-28" />
          </div>
          <SkeletonText className="h-3 w-24" />
        </div>
        <SkeletonBase className="h-14 w-full rounded-2xl bg-white/[0.08]" />
      </div>
    </div>
  );
}
