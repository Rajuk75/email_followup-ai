"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

function NavIcon({ name, active }) {
  const cls = `h-4 w-4 shrink-0 ${active ? "text-white" : "text-slate-500"}`;
  switch (name) {
    case "dashboard":
      return (
        <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
        </svg>
      );
    case "compose":
      return (
        <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
        </svg>
      );
    case "mails":
      return (
        <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      );
    case "followups":
      return (
        <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    case "reminders":
      return (
        <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
      );
    default:
      return (
        <svg className={cls} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      );
  }
}

const USER_NAV = [
  { label: "Dashboard", href: "/dashboard", icon: "dashboard" },
  { label: "Send Mail", href: "/dashboard/compose", icon: "compose" },
  { label: "Tracked Mails", href: "/dashboard/mails", icon: "mails" },
];

const ADMIN_NAV = [
  { label: "Dashboard", href: "/admin/dashboard", icon: "dashboard" },
  { label: "System Health", href: "/admin/dashboard#health", icon: "default" },
];

export default function Sidebar({ role, isOpen, isCollapsed, onClose }) {
  const pathname = usePathname();
  const navItems = role === "admin" ? ADMIN_NAV : USER_NAV;

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 bg-slate-900/30 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-3 left-3 z-40 flex flex-col rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-all duration-200 lg:static lg:inset-auto lg:my-3 lg:ml-3 ${
          isOpen ? "translate-x-0" : "-translate-x-[120%] lg:translate-x-0"
        } ${isCollapsed ? "lg:w-[72px]" : "w-60"}`}
      >
        <div className="flex h-14 items-center justify-between px-4">
          <Link href={role === "admin" ? "/admin/dashboard" : "/dashboard"} className="flex items-center gap-2 overflow-hidden">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0F172A] text-xs font-bold text-white">
              M
            </span>
            {!isCollapsed && (
              <span className="truncate text-lg font-extrabold tracking-tight text-slate-900">
                Mail<span className="text-slate-500">AI</span>
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          >
            ✕
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                title={isCollapsed ? item.label : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${
                  isActive
                    ? "bg-[#0F172A] text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                } ${isCollapsed ? "justify-center px-2" : ""}`}
              >
                <NavIcon name={item.icon} active={isActive} />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-3">
          <div
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-500 ${
              isCollapsed ? "justify-center px-2" : ""
            }`}
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
            {!isCollapsed && <span>Auto-Sync On</span>}
          </div>
        </div>
      </aside>
    </>
  );
}
