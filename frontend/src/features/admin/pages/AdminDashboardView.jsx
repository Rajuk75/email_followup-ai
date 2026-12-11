"use client";

import { useAdminDashboard } from "../hooks/useAdminDashboard";

export default function AdminDashboardView() {
  const { health } = useAdminDashboard();

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500 uppercase">
            Role Access
          </p>
          <p className="mt-2 text-xl font-bold text-purple-700">Full Admin</p>
        </div>
        <div
          id="health"
          className="rounded-xl border border-slate-200 bg-white p-5"
        >
          <p className="text-xs font-medium text-slate-500 uppercase">
            Backend Health
          </p>
          <p className="mt-2 text-xl font-bold text-slate-900">
            {health ? (health.success ? "Healthy" : "Offline") : "Checking..."}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500 uppercase">
            Admin Capabilities
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Users, Logs &amp; System Config
          </p>
        </div>
      </div>
    </div>
  );
}
