"use client";

import { useCallback, useEffect, useState } from "react";
import { getTrackedMails } from "../api/mails.api";

export function useTrackedMails() {
  const [mails, setMails] = useState([]);
  const [filter, setFilter] = useState("all");
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshMails = useCallback(() => {
    setLoading(true);
    getTrackedMails()
      .then((list) => setMails(list))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    refreshMails();
  }, [refreshMails]);

  const filtered =
    filter === "all" ? mails : mails.filter((m) => m.status === filter);

  function toggleExpand(id) {
    setExpandedId((prev) => (prev === id ? null : id));
  }

  return {
    filtered,
    filter,
    setFilter,
    expandedId,
    toggleExpand,
    loading,
    refreshMails,
  };
}
