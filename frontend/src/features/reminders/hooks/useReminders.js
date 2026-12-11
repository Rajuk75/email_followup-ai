"use client";

import { useEffect, useState } from "react";
import {
  completeReminder,
  createReminder,
  deleteReminder,
  getReminders,
} from "../api/reminders.api";
import { showInfo, showSuccess } from "@/utils/notification";

export function useReminders() {
  const [reminders, setReminders] = useState([]);
  const [title, setTitle] = useState("");
  const [remindAt, setRemindAt] = useState("");

  useEffect(() => {
    getReminders().then(setReminders);
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    if (!title || !remindAt) return;
    try {
      const res = await createReminder({ title, remindAt });
      const created = res.data?.reminder || {
        id: String(Date.now()),
        title,
        remindAt,
        status: "pending",
      };
      setReminders((prev) => [created, ...prev]);
      showSuccess("Reminder added!");
    } catch {
      setReminders((prev) => [
        { id: String(Date.now()), title, remindAt, status: "pending" },
        ...prev,
      ]);
      showInfo("Demo mode: Reminder added locally");
    }
    setTitle("");
    setRemindAt("");
  }

  async function handleDone(id) {
    try {
      await completeReminder(id);
      showSuccess("Marked as done");
    } catch {
      showInfo("Demo mode: Marked as done");
    }
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "done" } : r))
    );
  }

  async function handleDelete(id) {
    try {
      await deleteReminder(id);
      showSuccess("Reminder deleted");
    } catch {
      showInfo("Demo mode: Removed");
    }
    setReminders((prev) => prev.filter((r) => r.id !== id));
  }

  return {
    reminders,
    title,
    setTitle,
    remindAt,
    setRemindAt,
    handleAdd,
    handleDone,
    handleDelete,
  };
}
