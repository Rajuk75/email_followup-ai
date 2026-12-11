"use client";

import { useEffect, useState } from "react";
import {
  getFollowUps,
  resolveFollowUp,
  snoozeFollowUp,
} from "../api/followups.api";
import { showInfo, showSuccess } from "@/utils/notification";

export function useFollowUps() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    getFollowUps().then(setItems);
  }, []);

  async function handleResolve(id) {
    try {
      await resolveFollowUp(id);
      showSuccess("Follow-up resolved");
    } catch {
      showInfo("Demo mode: Marked as resolved");
    }
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  async function handleSnooze(id) {
    try {
      await snoozeFollowUp(id, 2);
      showSuccess("Snoozed for 2 days");
    } catch {
      showInfo("Demo mode: Snoozed for 2 days");
    }
  }

  return { items, handleResolve, handleSnooze };
}
