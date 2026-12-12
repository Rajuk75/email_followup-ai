import prisma from "../../db/prisma.js";
import logger from "../../utils/logger.js";

export function computeNextFollowUpDate(intervalDays = 2, sendHour = 9) {
  const days = Number(intervalDays);
  if (days === 0) {
    return new Date(Date.now() + 60 * 1000); // 1-minute test mode
  }
  const next = new Date();
  next.setDate(next.getDate() + days);
  next.setHours(Number(sendHour), 0, 0, 0);
  return next;
}

class GmailRepo {
  async saveSentEmailRecord({
    userId,
    accountId,
    fromEmail,
    toEmail,
    subject,
    bodyText,
    gmailThreadId,
    gmailMessageId,
    rfcMessageId = null,
    intervalDays = 2,
    sendHour = 9,
    maxAttempts = 3,
  }) {
    const now = new Date();
    const dueAt = computeNextFollowUpDate(intervalDays, sendHour);

    const thread = await prisma.emailThread.upsert({
      where: {
        accountId_gmailThreadId: {
          accountId,
          gmailThreadId,
        },
      },
      update: {
        subject,
        category: "waiting_for_reply",
        lastMessageAt: now,
        lastSenderEmail: fromEmail,
      },
      create: {
        userId,
        accountId,
        gmailThreadId,
        subject,
        participants: [fromEmail, toEmail],
        category: "waiting_for_reply",
        priority: "medium",
        lastMessageAt: now,
        lastSenderEmail: fromEmail,
      },
    });

    const message = await prisma.emailMessage.create({
      data: {
        userId,
        threadId: thread.id,
        gmailMessageId,
        rfcMessageId,
        fromEmail,
        toEmail,
        bodyText,
        snippet: bodyText.slice(0, 140),
        messageType: "initial",
        isFromMe: true,
        sentAt: now,
      },
    });

    const followUp = await prisma.followUp.create({
      data: {
        userId,
        threadId: thread.id,
        dueAt,
        intervalDays: Number(intervalDays),
        sendHour: Number(sendHour),
        maxAttempts: Number(maxAttempts),
        status: "pending",
      },
    });

    logger.debug(
      `gmail.repo.js >>>> Saved thread ${thread.id}, initial message ${message.id}, followUp ${followUp.id} (dueAt: ${dueAt.toISOString()})`
    );

    return { thread, message, followUp };
  }

  async findThreadWithMessages(userId, threadId) {
    return prisma.emailThread.findFirst({
      where: { id: threadId, userId },
      include: {
        messages: {
          orderBy: { sentAt: "asc" },
        },
      },
    });
  }

  async saveOutgoingReplyRecord({
    userId,
    accountId,
    gmailThreadId,
    gmailMessageId,
    rfcMessageId = null,
    fromEmail,
    toEmail,
    bodyText,
  }) {
    const now = new Date();
    const thread = await prisma.emailThread.findUnique({
      where: {
        accountId_gmailThreadId: {
          accountId,
          gmailThreadId,
        },
      },
    });

    if (!thread) {
      return null;
    }

    const [message] = await prisma.$transaction([
      prisma.emailMessage.create({
        data: {
          userId,
          threadId: thread.id,
          gmailMessageId,
          rfcMessageId,
          fromEmail,
          toEmail,
          bodyText,
          snippet: bodyText.slice(0, 140),
          messageType: "reply",
          isFromMe: true,
          sentAt: now,
        },
      }),
      prisma.emailThread.update({
        where: { id: thread.id },
        data: {
          category: "waiting_for_reply",
          lastMessageAt: now,
          lastSenderEmail: fromEmail,
        },
      }),
    ]);

    return message;
  }

  async listTrackedMailsByUser(userId) {
    return prisma.emailThread.findMany({
      where: { userId },
      include: {
        messages: {
          orderBy: { sentAt: "asc" },
        },
        followUps: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
      orderBy: { lastMessageAt: "desc" },
    });
  }

  async getWaitingThreads() {
    return prisma.emailThread.findMany({
      where: {
        category: "waiting_for_reply",
        account: { status: "active" },
      },
      include: {
        account: true,
        messages: {
          select: { gmailMessageId: true },
        },
      },
    });
  }

  async saveIncomingReplyAndResolveFollowUp({
    userId,
    threadId,
    gmailMessageId,
    rfcMessageId,
    fromEmail,
    toEmail,
    bodyText,
    snippet,
    sentAt,
  }) {
    await prisma.$transaction([
      prisma.emailMessage.create({
        data: {
          userId,
          threadId,
          gmailMessageId,
          rfcMessageId,
          fromEmail,
          toEmail,
          bodyText,
          snippet,
          messageType: "reply",
          isFromMe: false,
          sentAt,
        },
      }),
      prisma.emailThread.update({
        where: { id: threadId },
        data: {
          category: "needs_reply",
          lastMessageAt: sentAt,
          lastSenderEmail: fromEmail,
        },
      }),
      prisma.followUp.updateMany({
        where: { threadId, status: "pending" },
        data: { status: "resolved" },
      }),
    ]);

    logger.info(
      `gmail.repo.js >>>> Saved reply ${gmailMessageId} & resolved pending follow-ups for thread ${threadId}`
    );
  }

  async getDueFollowUps(now = new Date()) {
    return prisma.followUp.findMany({
      where: {
        status: "pending",
        dueAt: { lte: now },
        thread: {
          account: { status: "active" },
        },
      },
      include: {
        thread: {
          include: {
            account: true,
            messages: {
              orderBy: { sentAt: "asc" },
            },
          },
        },
      },
      orderBy: { dueAt: "asc" },
    });
  }

  async markFollowUpResolved(followUpId) {
    return prisma.followUp.update({
      where: { id: followUpId },
      data: { status: "resolved" },
    });
  }

  async claimDueFollowUp(followUpId, now = new Date()) {
    // Atomic row-level lease (5 min) prevents duplicate sends across multiple workers
    const leaseUntil = new Date(now.getTime() + 5 * 60 * 1000);
    const res = await prisma.followUp.updateMany({
      where: {
        id: followUpId,
        status: "pending",
        dueAt: { lte: now },
      },
      data: { dueAt: leaseUntil },
    });
    return res.count === 1;
  }

  async recordFollowUpSent({
    followUp,
    thread,
    gmailMessageId,
    rfcMessageId = null,
    fromEmail,
    toEmail,
    bodyText,
  }) {
    const now = new Date();
    const nextAttempt = followUp.attemptCount + 1;
    const isFinalAttempt = nextAttempt >= followUp.maxAttempts;
    const nextDueAt = computeNextFollowUpDate(
      followUp.intervalDays,
      followUp.sendHour
    );

    await prisma.$transaction([
      prisma.emailMessage.create({
        data: {
          userId: followUp.userId,
          threadId: thread.id,
          gmailMessageId,
          rfcMessageId,
          fromEmail,
          toEmail,
          bodyText,
          snippet: bodyText.slice(0, 140),
          messageType: "followup",
          isFromMe: true,
          sentAt: now,
        },
      }),
      prisma.emailThread.update({
        where: { id: thread.id },
        data: {
          lastMessageAt: now,
          lastSenderEmail: fromEmail,
        },
      }),
      prisma.followUp.update({
        where: { id: followUp.id },
        data: {
          attemptCount: nextAttempt,
          status: isFinalAttempt ? "reminded" : "pending",
          ...(isFinalAttempt ? {} : { dueAt: nextDueAt }),
        },
      }),
    ]);

    logger.info(
      `gmail.repo.js >>>> Follow-up #${nextAttempt} saved for thread ${thread.id} (${
        isFinalAttempt ? "max attempts reached" : `next due: ${nextDueAt.toISOString()}`
      })`
    );
  }
}

export default new GmailRepo();
