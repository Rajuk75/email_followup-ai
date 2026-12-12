import logger from "../utils/logger.js";
import gmailConnectService from "../modules/gmailConnect/gmailConnect.service.js";
import gmailRepo from "../modules/gmail/gmail.repo.js";
import gmailService from "../modules/gmail/gmail.service.js";
import llmClient from "../ai/llm/llmClient.js";
import { buildEmailContext } from "../ai/rag/contextBuilder.js";
import { buildFollowUpPrompt } from "../ai/prompts/followUpPrompt.js";

const FOLLOWUP_INTERVAL_MS = 60 * 1000; // Every 60 seconds
let isFollowUpRunning = false;
let followUpTimer = null;

function fallbackFollowUpBody(thread) {
  return `Hi,\n\nJust following up on my previous email regarding "${thread.subject}". Let me know if you had a chance to review it.\n\nBest regards`;
}

async function buildFollowUpBody(followUp, thread) {
  if (followUp.aiDraftReply) return followUp.aiDraftReply;

  try {
    const { threadHistory } = await buildEmailContext({ thread });
    const prompt = buildFollowUpPrompt({
      subject: thread.subject,
      previousMessages: threadHistory,
      attemptNumber: followUp.attemptCount + 1,
    });

    const aiText = await llmClient.generateText(prompt);
    if (aiText) {
      logger.debug(`followUpScheduler.js >>>> Generated AI follow-up #${followUp.attemptCount + 1} for thread ${thread.id}`);
      return aiText;
    }
  } catch (err) {
    logger.warn(`followUpScheduler.js >>>> AI generation failed, using fallback: ${err.message}`);
  }

  return fallbackFollowUpBody(thread);
}

function getRecipientEmail(thread) {
  const myEmail = thread.account.emailAddress.toLowerCase();
  const participants = Array.isArray(thread.participants) ? thread.participants : [];
  const otherParticipant = participants.find((p) => p.toLowerCase() !== myEmail);
  return otherParticipant || thread.messages?.[0]?.toEmail || null;
}

async function runFollowUpSender() {
  if (isFollowUpRunning) {
    logger.debug("followUpScheduler.js >>>> Previous follow-up run still active, skipping");
    return;
  }

  isFollowUpRunning = true;
  try {
    const dueFollowUps = await gmailRepo.getDueFollowUps(new Date());
    if (dueFollowUps.length === 0) {
      logger.debug("followUpScheduler.js >>>> No due follow-ups at this time");
      return;
    }

    for (const followUp of dueFollowUps) {
      try {
        const { thread } = followUp;
        if (thread.category !== "waiting_for_reply") {
          await gmailRepo.markFollowUpResolved(followUp.id);
          continue;
        }

        const claimed = await gmailRepo.claimDueFollowUp(followUp.id, new Date());
        if (!claimed) {
          logger.debug(`followUpScheduler.js >>>> Follow-up ${followUp.id} already claimed, skipping`);
          continue;
        }

        const recipient = getRecipientEmail(thread);

        if (!recipient) {
          logger.warn(`followUpScheduler.js >>>> No recipient found for thread ${thread.id}`);
          continue;
        }

        const authClient = gmailConnectService.buildAuthorizedClient(thread.account);
        const bodyText = await buildFollowUpBody(followUp, thread);
        const lastMessage = thread.messages?.[thread.messages.length - 1];

        const sent = await gmailService.replyToEmail(authClient, {
          to: recipient,
          subject: thread.subject,
          body: bodyText,
          threadId: thread.gmailThreadId,
          messageId: lastMessage?.rfcMessageId || undefined,
        });

        await gmailRepo.recordFollowUpSent({
          followUp,
          thread,
          gmailMessageId: sent.id,
          rfcMessageId: sent.rfcMessageId || null,
          fromEmail: thread.account.emailAddress,
          toEmail: recipient,
          bodyText,
        });
      } catch (itemErr) {
        logger.error(
          `followUpScheduler.js >>>> Failed follow-up ${followUp.id}: ${itemErr.message}`
        );
      }
    }
  } catch (err) {
    logger.error(`followUpScheduler.js >>>> Follow-up worker failed: ${err.message}`);
  } finally {
    isFollowUpRunning = false;
  }
}

export function startFollowUpScheduler() {
  if (followUpTimer) return;
  logger.info(
    `followUpScheduler.js >>>> Auto Follow-up worker started (interval: ${FOLLOWUP_INTERVAL_MS / 1000}s)`
  );
  followUpTimer = setInterval(runFollowUpSender, FOLLOWUP_INTERVAL_MS);
}
