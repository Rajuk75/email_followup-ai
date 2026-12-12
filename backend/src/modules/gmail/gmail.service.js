import { google } from "googleapis";
import logger from "../../utils/logger.js";
import gmailRepo from "./gmail.repo.js";

class GmailService {
  extractHeader(headers, name) {
    const match = headers?.find(
      (h) => h.name?.toLowerCase() === name.toLowerCase()
    );
    return match?.value || "";
  }

  decodeBase64Url(data) {
    if (!data) return "";
    const normalized = data.replace(/-/g, "+").replace(/_/g, "/");
    return Buffer.from(normalized, "base64").toString("utf8");
  }

  extractBodyText(payload) {
    if (!payload) return "";
    if (payload.mimeType === "text/plain" && payload.body?.data) {
      return this.decodeBase64Url(payload.body.data).trim();
    }
    if (Array.isArray(payload.parts)) {
      for (const part of payload.parts) {
        const text = this.extractBodyText(part);
        if (text) return text;
      }
    }
    if (payload.body?.data) {
      return this.decodeBase64Url(payload.body.data)
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    }
    return "";
  }

  stripQuotedReply(text) {
    if (!text) return "";
    // Remove Gmail "On ... wrote:" quoted block and ">" quote lines
    const withoutOnWrote = text.split(/\r?\nOn\s.+?wrote:\s*\r?\n/i)[0];
    const cleanLines = withoutOnWrote
      .split(/\r?\n/)
      .filter((line) => !line.trim().startsWith(">"));
    const cleaned = cleanLines.join("\n").trim();
    return cleaned || text.trim();
  }

  buildRawEmail({ to, cc, bcc, subject, body, inReplyTo, references }) {
    const headers = [`To: ${to}`];
    if (cc) headers.push(`Cc: ${cc}`);
    if (bcc) headers.push(`Bcc: ${bcc}`);
    headers.push(`Subject: ${subject}`);
    headers.push("Content-Type: text/plain; charset=utf-8");

    if (inReplyTo) headers.push(`In-Reply-To: ${inReplyTo}`);
    if (references) headers.push(`References: ${references}`);

    const rawMessage = [...headers, "", body].join("\r\n");
    return Buffer.from(rawMessage)
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  }

  async sendAndTrackEmail(
    { account, authClient },
    userId,
    { to, cc, bcc, subject, body, followUpDays = 2, sendHour = 9, maxAttempts = 3 }
  ) {
    logger.debug(`gmail.service.js >>>> Sending tracked email to: ${to}`);
    const gmail = google.gmail({ version: "v1", auth: authClient });
    const raw = this.buildRawEmail({ to, cc, bcc, subject, body });

    const sendRes = await gmail.users.messages.send({
      userId: "me",
      requestBody: { raw },
    });

    const { id: gmailMessageId, threadId: gmailThreadId } = sendRes.data;
    const sentMeta = await gmail.users.messages.get({
      userId: "me",
      id: gmailMessageId,
      format: "metadata",
      metadataHeaders: ["Message-ID"],
    });
    const rfcMessageId =
      this.extractHeader(sentMeta.data.payload?.headers, "Message-ID") || null;

    const saved = await gmailRepo.saveSentEmailRecord({
      userId,
      accountId: account.id,
      fromEmail: account.emailAddress,
      toEmail: to,
      subject,
      bodyText: body,
      gmailThreadId,
      gmailMessageId,
      rfcMessageId,
      intervalDays: followUpDays,
      sendHour,
      maxAttempts,
    });

    logger.info(
      `gmail.service.js >>>> Sent & tracked email ${gmailMessageId} (thread: ${gmailThreadId})`
    );
    return {
      gmailMessageId,
      gmailThreadId,
      ...saved,
    };
  }

  async getTrackedMails(userId) {
    const threads = await gmailRepo.listTrackedMailsByUser(userId);
    return threads.map((t) => {
      const recipient =
        (Array.isArray(t.participants) &&
          t.participants.find((p) => p !== t.lastSenderEmail)) ||
        t.messages?.[0]?.toEmail ||
        "";
      const latestFollowUp = t.followUps?.[0];

      return {
        id: t.id,
        gmailThreadId: t.gmailThreadId,
        to: recipient,
        subject: t.subject,
        status: t.category,
        sentAt: t.lastMessageAt ? t.lastMessageAt.toLocaleDateString() : "",
        sentAtIso: t.lastMessageAt ? t.lastMessageAt.toISOString() : null,
        followUpDue: latestFollowUp
          ? latestFollowUp.status === "resolved"
            ? "Resolved"
            : latestFollowUp.status === "reminded"
              ? "Completed"
              : `Due ${latestFollowUp.dueAt.toLocaleString()}`
          : "No follow-up",
        followUpDueIso: latestFollowUp?.dueAt
          ? latestFollowUp.dueAt.toISOString()
          : null,
        followUpStatus: latestFollowUp?.status || null,
        aiSummary: t.aiSummary || "Tracked email waiting for reply.",
        messages: t.messages.map((m) => ({
          id: m.id,
          messageType: m.messageType,
          isFromMe: m.isFromMe,
          rfcMessageId: m.rfcMessageId,
          from: m.isFromMe ? "You" : m.fromEmail,
          text: this.stripQuotedReply(m.bodyText || m.snippet || ""),
          time: m.sentAt ? m.sentAt.toLocaleString() : "",
        })),
      };
    });
  }

  async replyToEmail(authClient, { userId, account, to, subject, body, threadId, messageId }) {
    logger.debug(
      `gmail.service.js >>>> Sending reply to: ${to}, threadId: ${threadId}`
    );
    const gmail = google.gmail({ version: "v1", auth: authClient });
    const replySubject = subject.toLowerCase().startsWith("re:")
      ? subject
      : `Re: ${subject}`;

    const raw = this.buildRawEmail({
      to,
      subject: replySubject,
      body,
      inReplyTo: messageId,
      references: messageId,
    });

    const res = await gmail.users.messages.send({
      userId: "me",
      requestBody: {
        raw,
        threadId,
      },
    });

    const sentMeta = await gmail.users.messages.get({
      userId: "me",
      id: res.data.id,
      format: "metadata",
      metadataHeaders: ["Message-ID"],
    });
    const sentRfcMessageId =
      this.extractHeader(sentMeta.data.payload?.headers, "Message-ID") || null;

    if (userId && account) {
      await gmailRepo.saveOutgoingReplyRecord({
        userId,
        accountId: account.id,
        gmailThreadId: threadId,
        gmailMessageId: res.data.id,
        rfcMessageId: sentRfcMessageId,
        fromEmail: account.emailAddress,
        toEmail: to,
        bodyText: body,
      });
    }

    logger.info(
      `gmail.service.js >>>> Reply sent in thread ${threadId}, id: ${res.data.id}`
    );
    return { ...res.data, rfcMessageId: sentRfcMessageId };
  }

  async syncTrackedThreadReplies(authClient, thread) {
    const gmail = google.gmail({ version: "v1", auth: authClient });
    const res = await gmail.users.threads.get({
      userId: "me",
      id: thread.gmailThreadId,
      format: "full",
    });

    const gmailMessages = res.data.messages || [];
    const knownIds = new Set(thread.messages.map((m) => m.gmailMessageId));
    const myEmail = thread.account.emailAddress.toLowerCase();
    let newRepliesCount = 0;

    for (const msg of gmailMessages) {
      if (knownIds.has(msg.id)) continue;

      const headers = msg.payload?.headers || [];
      const fromHeader = this.extractHeader(headers, "From");
      const toHeader = this.extractHeader(headers, "To");
      const rfcMessageId = this.extractHeader(headers, "Message-ID");
      const isFromMe = fromHeader.toLowerCase().includes(myEmail);

      if (isFromMe) continue;

      const rawBodyText = this.extractBodyText(msg.payload) || msg.snippet || "";
      const bodyText = this.stripQuotedReply(rawBodyText);
      const sentAt = msg.internalDate
        ? new Date(Number(msg.internalDate))
        : new Date();

      await gmailRepo.saveIncomingReplyAndResolveFollowUp({
        userId: thread.userId,
        threadId: thread.id,
        gmailMessageId: msg.id,
        rfcMessageId,
        fromEmail: fromHeader,
        toEmail: toHeader || thread.account.emailAddress,
        bodyText,
        snippet: msg.snippet || bodyText.slice(0, 140),
        sentAt,
      });

      newRepliesCount += 1;
    }

    return newRepliesCount;
  }
}

export default new GmailService();
