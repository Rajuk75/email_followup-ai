"use client";

export default function StatsCards({
  accountsCount,
  waitingCount,
  repliedCount,
  loading,
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <p className="text-xs font-medium text-slate-500 uppercase">
          Connected Accounts
        </p>
        <p className="mt-2 text-2xl font-bold text-slate-900">
          {loading ? "..." : accountsCount}
        </p>
      </div>
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <p className="text-xs font-medium text-slate-500 uppercase">
          Waiting for Reply
        </p>
        <p className="mt-2 text-2xl font-bold text-amber-600">
          {loading ? "..." : waitingCount}
        </p>
      </div>
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <p className="text-xs font-medium text-slate-500 uppercase">
          Replies Received
        </p>
        <p className="mt-2 text-2xl font-bold text-emerald-600">
          {loading ? "..." : repliedCount}
        </p>
      </div>
    </div>
  );
}
