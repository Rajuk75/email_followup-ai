"use client";

import StatsCards from "../components/StatsCards";
import { useDashboard } from "../hooks/useDashboard";

export default function UserDashboardView() {
  const { accounts, waitingCount, repliedCount, loading } = useDashboard();

  return (
    <div className="space-y-6">
      <StatsCards
        accountsCount={accounts.length}
        waitingCount={waitingCount}
        repliedCount={repliedCount}
        loading={loading}
      />

      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900">
          Connected Gmail Accounts
        </h2>
        {accounts.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">
            No Gmail account connected yet. Click &quot;Connect Gmail&quot; in the
            header.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {accounts.map((acc) => (
              <li
                key={acc.id}
                className="flex items-center justify-between py-2.5 text-sm"
              >
                <span className="font-medium text-slate-800">
                  {acc.emailAddress}
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                  {acc.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
