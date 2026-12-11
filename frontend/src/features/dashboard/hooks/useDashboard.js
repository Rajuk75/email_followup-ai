"use client";

import { useEffect, useState } from "react";
import {
  getConnectedAccounts,
  getTrackedMailsSummary,
} from "../api/dashboard.api";

export function useDashboard() {
  const [accounts, setAccounts] = useState([]);
  const [mails, setMails] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getConnectedAccounts().catch(() => null),
      getTrackedMailsSummary().catch(() => null),
    ])
      .then(([accRes, mailRes]) => {
        setAccounts(accRes?.data?.data || []);
        setMails(mailRes?.data?.mails || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const waitingCount = mails.filter(
    (m) => m.status === "waiting_for_reply"
  ).length;
  const repliedCount = mails.filter((m) => m.status === "needs_reply").length;

  return { accounts, mails, waitingCount, repliedCount, loading };
}
