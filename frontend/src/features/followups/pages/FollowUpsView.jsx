"use client";

import { useFollowUps } from "../hooks/useFollowUps";
import { showSuccess } from "@/utils/notification";

export default function FollowUpsView() {
  const { items, handleResolve, handleSnooze } = useFollowUps();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Follow-ups</h2>
        <p className="text-sm text-slate-500">
          AI-drafted follow-ups for emails waiting on a reply.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
          All caught up! No pending follow-ups.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    {item.subject || item.thread?.subject || "Follow-up"}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {item.recipient || "Tracked thread"} · {item.dueAt}
                  </p>
                </div>
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                  {item.status}
                </span>
              </div>

              {item.aiDraftReply && (
                <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                  <p className="mb-1 text-xs font-semibold text-slate-500">
                    AI Suggested Follow-up:
                  </p>
                  {item.aiDraftReply}
                </div>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={() => showSuccess("Follow-up sent!")}
                  className="rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Send Follow-up
                </button>
                <button
                  onClick={() => handleSnooze(item.id)}
                  className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Snooze 2d
                </button>
                <button
                  onClick={() => handleResolve(item.id)}
                  className="rounded-lg border border-green-300 px-3.5 py-1.5 text-xs font-medium text-green-700 hover:bg-green-50"
                >
                  Resolve
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
