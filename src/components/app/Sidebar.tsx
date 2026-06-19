"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { signOut } from "@/app/(auth)/actions";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";
import { Profile, Department } from "@/lib/types";

interface SidebarProps {
  profile: Profile;
  departments: Department[];
  isAdmin: boolean;
}

const navItems = [
  { href: "/app", label: "Dashboard", icon: HomeIcon },
  { href: "/app/boards", label: "Boards", icon: BoardIcon },
  { href: "/app/departments", label: "Departments", icon: DeptIcon },
  { href: "/app/profile", label: "Profile", icon: ProfileIcon },
];

export function Sidebar({ profile, departments, isAdmin }: SidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile top bar */}
      <div className="lg:hidden sticky top-0 z-30 flex items-center justify-between h-14 px-4 bg-black/70 backdrop-blur-xl border-b border-white/10">
        <Link href="/app" className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-md bg-brand-500 flex items-center justify-center text-white text-sm font-bold shadow-[0_0_16px_rgba(255,77,31,0.4)]">
            B
          </div>
          <span className="font-bold text-white">Tasks</span>
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-white/60 hover:bg-white/[0.08] hover:text-white transition-colors"
          aria-label="Toggle menu"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {mobileOpen ? (
              <>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </>
            ) : (
              <>
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </>
            )}
          </svg>
        </button>
      </div>

      {/* Backdrop on mobile */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-30 bg-black/60 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed lg:sticky top-0 left-0 z-40 h-screen w-64 shrink-0",
          "border-r border-white/10",
          "bg-[#0a0a0a]/80 backdrop-blur-2xl",
          "flex flex-col transition-transform",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Brand */}
        <div className="h-16 flex items-center gap-2 px-5 border-b border-white/10">
          <div className="h-8 w-8 rounded-lg bg-brand-500 flex items-center justify-center text-white font-bold shadow-[0_0_20px_rgba(255,77,31,0.4)]">
            B
          </div>
          <span className="font-bold text-white">Browefixit Tasks</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => {
            const active =
              item.href === "/app"
                ? pathname === "/app"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                  active
                    ? "bg-brand-500/15 text-brand-400 border border-brand-500/20 shadow-[0_0_12px_rgba(255,77,31,0.1)]"
                    : "text-white/50 hover:bg-white/[0.06] hover:text-white/80 border border-transparent"
                )}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}

          {/* Departments quick list */}
          {departments.length > 0 && (
            <div className="pt-5">
              <p className="px-3 pb-2 text-[11px] font-semibold text-white/30 uppercase tracking-wider">
                Your Departments
              </p>
              {departments.map((dept) => {
                const active = pathname === `/app/departments/${dept.id}`;
                return (
                  <Link
                    key={dept.id}
                    href={`/app/departments/${dept.id}`}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition-all duration-200",
                      active
                        ? "bg-white/[0.08] text-white"
                        : "text-white/45 hover:bg-white/[0.05] hover:text-white/70"
                    )}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full shadow-[0_0_8px_currentColor]"
                      style={{ backgroundColor: dept.color, color: dept.color }}
                    />
                    <span className="truncate">{dept.name}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </nav>

        {/* User card */}
        <div className="p-3 border-t border-white/10">
          <Link
            href="/app/profile"
            className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-white/[0.06] transition-colors"
          >
            <Avatar name={profile.full_name} src={profile.avatar_url} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-white truncate">
                {profile.full_name || "User"}
              </p>
              <p className="text-xs text-white/40 truncate">
                {isAdmin ? "Admin" : "Member"}
              </p>
            </div>
          </Link>
          <form action={signOut}>
            <button
              type="submit"
              className="mt-1 w-full flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-white/40 hover:bg-white/[0.06] hover:text-white/70 transition-colors"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Sign out
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}

/* --- Icons --- */
function HomeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" />
    </svg>
  );
}
function BoardIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="6" height="18" rx="1" />
      <rect x="10" y="3" width="6" height="12" rx="1" />
      <rect x="17" y="3" width="4" height="8" rx="1" />
    </svg>
  );
}
function DeptIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}
function ProfileIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}
