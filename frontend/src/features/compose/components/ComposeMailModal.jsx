"use client";

import { useState } from "react";
import { useComposeMail } from "../hooks/useComposeMail";

const INPUT_CLS =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none";

export function ComposeMailForm({ onSuccess, onCancel }) {
  const {
    to,
    setTo,
    cc,
    setCc,
    bcc,
    setBcc,
    subject,
    setSubject,
    body,
    setBody,
    followUpDays,
    setFollowUpDays,
    sendHour,
    setSendHour,
    maxAttempts,
    setMaxAttempts,
    sending,
    handleSend,
    aiPrompt,
    setAiPrompt,
    tone,
    setTone,
    generatingAi,
    handleGenerateWithAi,
  } = useComposeMail(onSuccess);

  const [showCcBcc, setShowCcBcc] = useState(false);
  const [showAiBox, setShowAiBox] = useState(true);

  return (
    <form onSubmit={handleSend} className="space-y-4">
      <div>
        <div className="mb-1 flex items-center justify-between">
          <label className="block text-sm font-medium text-slate-700">To</label>
          <button
            type="button"
            onClick={() => setShowCcBcc((prev) => !prev)}
            className="text-xs font-medium text-blue-600 hover:underline"
          >
            {showCcBcc ? "Hide CC / BCC" : "+ CC / BCC"}
          </button>
        </div>
        <input
          type="email"
          required
          value={to}
          onChange={(e) => setTo(e.target.value)}
          placeholder="client@company.com"
          className={INPUT_CLS}
        />
      </div>

      {showCcBcc && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              CC
            </label>
            <input
              type="text"
              value={cc}
              onChange={(e) => setCc(e.target.value)}
              placeholder="cc1@company.com, cc2@company.com"
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              BCC
            </label>
            <input
              type="text"
              value={bcc}
              onChange={(e) => setBcc(e.target.value)}
              placeholder="bcc@company.com"
              className={INPUT_CLS}
            />
          </div>
        </div>
      )}

      <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-700">
            ✨ Write with AI
          </span>
          <button
            type="button"
            onClick={() => setShowAiBox((prev) => !prev)}
            className="text-xs font-medium text-blue-600 hover:underline"
          >
            {showAiBox ? "Hide" : "Open"}
          </button>
        </div>

        {showAiBox && (
          <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="e.g. Send project proposal & ask for a 15-min call this week"
              className={INPUT_CLS}
            />
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none sm:w-36"
            >
              <option value="professional">Professional</option>
              <option value="friendly">Friendly</option>
              <option value="concise">Concise</option>
              <option value="persuasive">Persuasive</option>
            </select>
            <button
              type="button"
              onClick={handleGenerateWithAi}
              disabled={generatingAi}
              className="shrink-0 rounded-md bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {generatingAi ? "Generating..." : "Generate"}
            </button>
          </div>
        )}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Subject
        </label>
        <input
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Project proposal & next steps"
          className={INPUT_CLS}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Follow-up Every
          </label>
          <select
            value={followUpDays}
            onChange={(e) => setFollowUpDays(Number(e.target.value))}
            className={INPUT_CLS}
          >
            <option value={0}>Every 1 min (Test)</option>
            <option value={1}>Every 1 day</option>
            <option value={2}>Every 2 days</option>
            <option value={3}>Every 3 days</option>
            <option value={5}>Every 5 days</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Send Time
          </label>
          <select
            value={sendHour}
            onChange={(e) => setSendHour(Number(e.target.value))}
            className={INPUT_CLS}
          >
            <option value={8}>8:00 AM</option>
            <option value={9}>9:00 AM</option>
            <option value={10}>10:00 AM</option>
            <option value={12}>12:00 PM</option>
            <option value={15}>3:00 PM</option>
            <option value={18}>6:00 PM</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Max Follow-ups
          </label>
          <select
            value={maxAttempts}
            onChange={(e) => setMaxAttempts(Number(e.target.value))}
            className={INPUT_CLS}
          >
            <option value={1}>1 time</option>
            <option value={2}>2 times</option>
            <option value={3}>3 times</option>
            <option value={5}>5 times</option>
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Message
        </label>
        <textarea
          rows={6}
          required
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Hi, sharing the updated proposal..."
          className={INPUT_CLS}
        />
      </div>

      <div className="flex items-center justify-end gap-2 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={sending}
          className="rounded-md bg-[#0F172A] px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
        >
          {sending ? "Sending..." : "Send & Track"}
        </button>
      </div>
    </form>
  );
}

export default function ComposeMailModal({ isOpen, onClose, onSuccess }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-slate-200 bg-white p-6">
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Send &amp; Track Mail
            </h2>
            <p className="text-xs text-slate-500">
              Send an email and auto-schedule follow-ups if no reply is received.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        <ComposeMailForm
          onSuccess={() => {
            if (onSuccess) onSuccess();
            onClose();
          }}
          onCancel={onClose}
        />
      </div>
    </div>
  );
}
