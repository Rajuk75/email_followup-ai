"use client";

import { useReminders } from "../hooks/useReminders";

export default function RemindersView() {
  const {
    reminders,
    title,
    setTitle,
    remindAt,
    setRemindAt,
    handleAdd,
    handleDone,
    handleDelete,
  } = useReminders();

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-3 text-base font-semibold text-slate-900">
          Create Reminder
        </h2>
        <form onSubmit={handleAdd} className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Follow up with client..."
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none sm:col-span-2"
          />
          <div className="flex gap-2">
            <input
              type="datetime-local"
              required
              value={remindAt}
              onChange={(e) => setRemindAt(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-2 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Add
            </button>
          </div>
        </form>
      </div>

      <div className="space-y-2">
        {reminders.map((rem) => (
          <div
            key={rem.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"
          >
            <div>
              <p
                className={`text-sm font-medium ${
                  rem.status === "done"
                    ? "text-slate-400 line-through"
                    : "text-slate-900"
                }`}
              >
                {rem.title}
              </p>
              <p className="text-xs text-slate-500">{rem.remindAt}</p>
            </div>
            <div className="flex gap-2">
              {rem.status !== "done" && (
                <button
                  onClick={() => handleDone(rem.id)}
                  className="rounded-lg border border-green-300 px-3 py-1 text-xs font-medium text-green-700 hover:bg-green-50"
                >
                  Done
                </button>
              )}
              <button
                onClick={() => handleDelete(rem.id)}
                className="rounded-lg border border-red-200 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
