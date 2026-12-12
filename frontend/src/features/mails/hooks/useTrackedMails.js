"use client";

import { useCallback, useEffect, useState } from "react";
import {
  generateAiReply,
  getTrackedMails,
  replyToTrackedMail,
} from "../api/mails.api";
import { showError, showSuccess } from "@/utils/notification";

export function useTrackedMails() {
  const [mails, setMails] = useState([]);
  const [filter, setFilter] = useState("all");
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [replyMap, setReplyMap] = useState({});
  const [replyingId, setReplyingId] = useState(null);
  const [generatingId, setGeneratingId] = useState(null);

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

  function setReplyText(id, text) {
    setReplyMap((prev) => ({ ...prev, [id]: text }));
  }

  async function handleGenerateAiReply(mail) {
    setGeneratingId(mail.id);
    try {
      const res = await generateAiReply(mail.id);
      if (res?.data?.reply) {
        setReplyText(mail.id, res.data.reply);
        showSuccess("AI reply generated!");
      }
    } catch (err) {
      showError(err.message || "Failed to generate AI reply");
    } finally {
      setGeneratingId(null);
    }
  }

  async function handleSendReply(mail) {
    const body = (replyMap[mail.id] || "").trim();
    if (!body) {
      showError("Please enter a reply message");
      return;
    }

    const lastMsg = mail.messages?.[mail.messages.length - 1];
    setReplyingId(mail.id);
    try {
      const res = await replyToTrackedMail({
        to: mail.to,
        subject: mail.subject,
        body,
        threadId: mail.gmailThreadId,
        messageId: lastMsg?.rfcMessageId || undefined,
      });
      showSuccess(res.message || "Reply sent!");
      setReplyText(mail.id, "");
      refreshMails();
    } catch (err) {
      showError(err.message || "Failed to send reply");
    } finally {
      setReplyingId(null);
    }
  }

  return {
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
  };
}
