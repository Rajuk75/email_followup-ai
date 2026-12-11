"use client";

import { useState } from "react";
import { sendTrackedMail } from "../api/compose.api";
import { showError, showSuccess } from "@/utils/notification";

export function useComposeMail(onSuccess) {
  const [to, setTo] = useState("");
  const [cc, setCc] = useState("");
  const [bcc, setBcc] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [followUpDays, setFollowUpDays] = useState(2);
  const [sendHour, setSendHour] = useState(9);
  const [maxAttempts, setMaxAttempts] = useState(3);
  const [sending, setSending] = useState(false);

  async function handleSend(e) {
    e.preventDefault();
    setSending(true);
    try {
      const res = await sendTrackedMail({
        to,
        cc: cc.trim() || undefined,
        bcc: bcc.trim() || undefined,
        subject,
        body,
        followUpDays,
        sendHour,
        maxAttempts,
      });
      showSuccess(res.message || "Mail sent & added to Tracked Mails!");
      setTo("");
      setCc("");
      setBcc("");
      setSubject("");
      setBody("");
      if (onSuccess) onSuccess();
    } catch (err) {
      showError(err.message || "Failed to send mail");
    } finally {
      setSending(false);
    }
  }

  return {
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
  };
}
