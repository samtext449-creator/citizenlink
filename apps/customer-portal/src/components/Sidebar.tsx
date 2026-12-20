"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import {
  House, Sparkles, Workflow, FileText, LayoutGrid, FileCheck2,
  Link2, CreditCard, UserRound, CircleHelp, X,
  ChevronDown, Settings, LogOut,
} from "lucide-react";

export const navigation = [
  { name: "Overview", icon: House, href: "/dashboard" },
  { name: "Solora AI", icon: Sparkles, href: "/solora" },
  { name: "Workflows", icon: Workflow, href: "/workflows" },
  { name: "My Tax Profile", icon: FileText, href: "/dashboard?page=My%20Tax%20Profile" },
  { name: "Self Service", icon: LayoutGrid, href: "/self-service" },
  { name: "My Submissions", icon: FileCheck2, href: "/dashboard?page=My%20Submissions" },
  { name: "Linked Accounts", icon: Link2, href: "/dashboard?page=Linked%20Accounts" },
  { name: "My Subscription", icon: CreditCard, href: "/dashboard?page=My%20Subscription" },
  { name: "Profile", icon: UserRound, href: "/dashboard?page=Profile" },
  { name: "Help & Support", icon: CircleHelp, href: "/dashboard?page=Help%20%26%20Support" },
];

type SidebarProps = {
  user?: any;
  userPlan?: string;
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
  onSignOut: () => void;
};

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Sidebar({
  user, userPlan = "Free Plan", collapsed, setCollapsed,
  mobileOpen, setMobileOpen, onSignOut,
}: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!profileOpen) return;
    function onDown(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [profileOpen]);

  const fullName = user?.full_name || [user?.first_name, user?.last_name].filter(Boolean).join(" ");
  const displayName = fullName || user?.business_name || user?.email?.split("@")[0] || "User";
  const userInitials = getInitials(displayName);
  const userEmail = user?.email || "user@example.com";

  const pageParam = searchParams.get("page") || "";

  function isActive(href: string) {
    if (href.includes("?page=")) {
      if (pathname !== "/dashboard") return false;
      const targetPage = decodeURIComponent(href.split("?page=")[1]);
      return pageParam === targetPage;
    }

    if (href === "/dashboard") {
      return pathname === "/dashboard" && !pageParam;
    }

    return pathname === href || pathname.startsWith(href + "/");
  }

  function go(href: string) {
    setMobileOpen(false);
    setProfileOpen(false);
    router.push(href);
  }

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex flex-col
          border-r border-slate-200 bg-white transition-all duration-300
          ${collapsed ? "w-[76px]" : "w-[260px]"}
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >
        <div className="flex h-14 items-center justify-between border-b border-slate-100 px-5">
          <div className="flex items-center gap-3 overflow-hidden">
            {!collapsed ? (
              <div>
                <h1 className="text-xl font-bold leading-tight tracking-tight text-[#0B1B36]">
                  Taxflow<span className="text-blue-600">.</span>
                </h1>
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Tax Automation
                </p>
              </div>
            ) : (
              <div className="mx-auto text-xl font-bold tracking-tight text-[#0B1B36]">
                T<span className="text-blue-600">.</span>
              </div>
            )}
          </div>

          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-6">
          {!collapsed && (
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
              Main Menu
            </p>
          )}

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <button
                  key={item.name}
                  onClick={() => go(item.href)}
                  className={`
                    group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all
                    ${active
                      ? "bg-[#0B1B36] text-white shadow-sm shadow-[#0B1B36]/10"
                      : "text-slate-500 hover:bg-blue-50 hover:text-[#0B1B36]"}
                    ${collapsed ? "justify-center" : ""}
                  `}
                >
                  <Icon size={20} strokeWidth={active ? 2.3 : 1.8} className="shrink-0" />
                  {!collapsed && <span className="whitespace-nowrap">{item.name}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-slate-100 p-3">
          <div ref={profileRef} className="relative">
            {profileOpen && (
              <div className="absolute bottom-full left-0 z-50 mb-2 w-60 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                <div className="flex items-center gap-3 px-2.5 py-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0B1B36] text-xs font-bold text-white">
                    {userInitials}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{displayName}</p>
                    <p className="truncate text-xs text-slate-500">{userEmail}</p>
                  </div>
                </div>
                <div className="my-1 border-t border-slate-100" />
                <button
                  onClick={() => go("/dashboard?page=Profile")}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-[#0B1B36]"
                >
                  <UserRound size={17} /> Profile
                </button>
                <button
                  onClick={() => go("/dashboard?page=Profile")}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-[#0B1B36]"
                >
                  <Settings size={17} /> Settings
                </button>
                <div className="my-1 border-t border-slate-100" />
                <button
                  onClick={onSignOut}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-[#0B1B36]"
                >
                  <LogOut size={17} /> Log out
                </button>
              </div>
            )}

            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className={`flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-slate-100 ${
                collapsed ? "justify-center" : ""
              }`}
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0B1B36] text-xs font-bold text-white">
                {userInitials}
              </div>
              {!collapsed && (
                <>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">{displayName}</p>
                    <p className="truncate text-[11px] text-slate-400">{userPlan}</p>
                  </div>
                  <ChevronDown
                    size={16}
                    className={`shrink-0 text-slate-400 transition-transform ${profileOpen ? "rotate-180" : ""}`}
                  />
                </>
              )}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
