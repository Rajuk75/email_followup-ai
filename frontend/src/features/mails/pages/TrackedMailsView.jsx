"use client";

import { Fragment, useState } from "react";
import ComposeMailModal from "@/features/compose/components/ComposeMailModal";
import { useTrackedMails } from "../hooks/useTrackedMails";

const STATUS_BADGE = {
  waiting_for_reply: "bg-amber-50 text-amber-700",
  needs_reply: "bg-emerald-50 text-emerald-700",
  fyi: "bg-slate-100 text-slate-700",
};

const MSG_BADGE = {
  initial: "bg-slate-200 text-slate-700",
  followup: "bg-amber-100 text-amber-700",
  reply: "bg-emerald-100 text-emerald-700",
};

function DateTimeCell({ isoDate, fallback }) {
  if (!isoDate) {
    return <span className="text-xs text-slate-500">{fallback || "-"}</span>;
  }

  const d = new Date(isoDate);
  const dateStr = d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const timeStr = d.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="space-y-1 text-xs text-slate-600">
      <div className="flex items-center gap-1.5 font-medium text-slate-700">
        <svg
          className="h-3.5 w-3.5 shrink-0 text-slate-400"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
        <span>{dateStr}</span>
      </div>
      <div className="flex items-center gap-1.5 text-slate-500">
        <svg
          className="h-3.5 w-3.5 shrink-0 text-slate-400"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <span>{timeStr}</span>
      </div>
    </div>
  );
}

export default function TrackedMailsView() {
  const {
    filtered,
    filter,
    setFilter,
    expandedId,
    toggleExpand,
    loading,
    refreshMails,
    replyMap,
    setReplyText,
    replyingId,
    generatingId,
    handleGenerateAiReply,
    handleSendReply,
  } = useTrackedMails();
  const [isComposeOpen, setIsComposeOpen] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900">Tracked Mails</h2>
        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: "all", label: "All" },
            { key: "waiting_for_reply", label: "Waiting" },
            { key: "needs_reply", label: "Needs Reply" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                filter === tab.key
                  ? "bg-[#0F172A] text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setIsComposeOpen(true)}
            className="rounded-xl bg-[#0F172A] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            + Send Mail
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3.5">Email &amp; Subject</th>
                <th className="px-5 py-3.5">Sent At</th>
                <th className="px-5 py-3.5">Next Follow-up</th>
                <th className="px-5 py-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-8 text-center text-sm text-slate-500"
                  >
                    Loading tracked mails...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-8 text-center text-sm text-slate-500"
                  >
                    No tracked mails found.
                  </td>
                </tr>
              ) : (
                filtered.map((mail) => {
                  const isExpanded = expandedId === mail.id;
                  const followUpDone =
                    mail.followUpStatus === "resolved" ||
                    mail.followUpStatus === "reminded";

                  return (
                    <Fragment key={mail.id}>
                      <tr
                        onClick={() => toggleExpand(mail.id)}
                        className="cursor-pointer transition hover:bg-slate-50"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2 font-medium text-slate-900">
                            <svg
                              className="h-3.5 w-3.5 shrink-0 text-slate-400"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={1.8}
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                              />
                            </svg>
                            <span>{mail.to}</span>
                          </div>
                          <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                            <svg
                              className="h-3.5 w-3.5 shrink-0 text-slate-400"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={1.8}
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M7 8h10M7 12h6m-8 8h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                              />
                            </svg>
                            <span>{mail.subject}</span>
                          </div>
                        </td>

                        <td className="px-5 py-3.5">
                          <DateTimeCell
                            isoDate={mail.sentAtIso}
                            fallback={mail.sentAt}
                          />
                        </td>

                        <td className="px-5 py-3.5">
                          {followUpDone ? (
                            <span className="text-xs font-medium text-emerald-600">
                              {mail.followUpDue}
                            </span>
                          ) : (
                            <DateTimeCell
                              isoDate={mail.followUpDueIso}
                              fallback={mail.followUpDue}
                            />
                          )}
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                STATUS_BADGE[mail.status] ||
                                "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {mail.status.replaceAll("_", " ")}
                            </span>
                            <span className="text-xs text-slate-400">
                              {isExpanded ? "▲" : "▼"}
                            </span>
                          </div>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr className="bg-slate-50/70">
                          <td colSpan={4} className="px-5 py-3.5">
                            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                              <div className="border-b border-slate-200 px-5 py-3">
                                <div className="text-xs text-slate-500">
                                  Subject:{" "}
                                  <span className="text-sm font-semibold text-slate-900">
                                    {mail.subject}
                                  </span>
                                </div>
                                <div className="mt-0.5 text-xs text-slate-500">
                                  To: <span className="font-medium text-slate-700">{mail.to}</span>
                                </div>
                              </div>

                              <div className="divide-y divide-slate-200">
                                {mail.messages.map((msg) => {
                                  const isMe = msg.isFromMe ?? msg.from === "You";
                                  return (
                                    <div
                                      key={msg.id}
                                      className={`px-5 py-3.5 ${
                                        isMe ? "bg-slate-100/70" : "bg-white"
                                      }`}
                                    >
                                      <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                                        <div className="flex min-w-0 items-center gap-1.5">
                                          <span className="truncate font-semibold text-slate-800">
                                            {msg.from}
                                          </span>
                                          <span className="text-slate-300">·</span>
                                          <span className="shrink-0">{msg.time}</span>
                                        </div>
                                        {msg.messageType && (
                                          <span
                                            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                                              MSG_BADGE[msg.messageType] ||
                                              "bg-slate-200 text-slate-700"
                                            }`}
                                          >
                                            {msg.messageType}
                                          </span>
                                        )}
                                      </div>
                                      <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-800">
                                        {msg.text}
                                      </p>
                                    </div>
                                  );
                                })}
                              </div>

                              <div className="border-t border-slate-200 bg-slate-50/50 px-5 py-3.5">
                                <textarea
                                  rows={3}
                                  value={replyMap[mail.id] || ""}
                                  onChange={(e) => setReplyText(mail.id, e.target.value)}
                                  placeholder="Write a reply or generate with AI..."
                                  className="w-full resize-y rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                                />
                                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleGenerateAiReply(mail)}
                                    disabled={generatingId === mail.id}
                                    className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                                  >
                                    {generatingId === mail.id
                                      ? "Generating..."
                                      : "✨ Generate AI Reply"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleSendReply(mail)}
                                    disabled={replyingId === mail.id}
                                    className="rounded-md bg-[#0F172A] px-4 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                                  >
                                    {replyingId === mail.id ? "Sending..." : "Send Reply"}
                                  </button>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ComposeMailModal
        isOpen={isComposeOpen}
        onClose={() => setIsComposeOpen(false)}
        onSuccess={refreshMails}
      />
    </div>
  );
}
