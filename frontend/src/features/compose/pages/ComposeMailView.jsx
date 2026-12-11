"use client";

import { ComposeMailForm } from "../components/ComposeMailModal";

export default function ComposeMailView() {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-slate-900">
          Send &amp; Track Mail
        </h2>
        <p className="text-sm text-slate-500">
          Send an email and auto-schedule follow-ups if no reply is received.
        </p>
      </div>

      <ComposeMailForm />
    </div>
  );
}
