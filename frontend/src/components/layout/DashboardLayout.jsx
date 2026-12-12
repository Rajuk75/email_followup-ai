"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { clearSession } from "@/lib/auth";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Header from "./Header";
import Sidebar from "./Sidebar";

export default function DashboardLayout({ allowedRoles, children }) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  function handleLogout() {
    clearSession();
    router.replace("/login");
  }

  function handleToggleSidebar() {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setSidebarOpen((prev) => !prev);
    } else {
      setIsCollapsed((prev) => !prev);
    }
  }

  return (
    <ProtectedRoute allowedRoles={allowedRoles}>
      {(user) => (
        <div className="flex h-screen overflow-hidden bg-[#F4F5F7]">
          <Sidebar
            role={user.role}
            isOpen={sidebarOpen}
            isCollapsed={isCollapsed}
            onClose={() => setSidebarOpen(false)}
          />

          <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-hidden p-3 sm:p-4">
            <Header
              user={user}
              onToggleSidebar={handleToggleSidebar}
              onLogout={handleLogout}
            />

            <main className="flex-1 overflow-y-auto px-1 pb-4 sm:px-2">{children}</main>
          </div>
        </div>
      )}
    </ProtectedRoute>
  );
}
