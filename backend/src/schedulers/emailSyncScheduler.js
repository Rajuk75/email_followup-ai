import logger from "../utils/logger.js";
import gmailConnectService from "../modules/gmailConnect/gmailConnect.service.js";
import gmailRepo from "../modules/gmail/gmail.repo.js";
import gmailService from "../modules/gmail/gmail.service.js";

const SYNC_INTERVAL_MS = 60 * 1000; // Every 60 seconds
let isSyncRunning = false;
let syncTimer = null;

async function runReplyTracker() {
  if (isSyncRunning) {
    logger.debug("emailSyncScheduler.js >>>> Previous reply sync still running, skipping");
    return;
  }

  isSyncRunning = true;
  try {
    const waitingThreads = await gmailRepo.getWaitingThreads();
    if (waitingThreads.length === 0) {
      logger.debug("emailSyncScheduler.js >>>> No waiting_for_reply threads to check");
      return;
    }

    for (const thread of waitingThreads) {
      try {
        const authClient = gmailConnectService.buildAuthorizedClient(thread.account);
        const newReplies = await gmailService.syncTrackedThreadReplies(authClient, thread);
        if (newReplies > 0) {
          logger.info(
            `emailSyncScheduler.js >>>> Detected ${newReplies} new reply(ies) on thread ${thread.gmailThreadId}`
          );
        }
      } catch (threadErr) {
        logger.error(
          `emailSyncScheduler.js >>>> Failed checking thread ${thread.gmailThreadId}: ${threadErr.message}`
        );
      }
    }
  } catch (err) {
    logger.error(`emailSyncScheduler.js >>>> Reply tracker failed: ${err.message}`);
  } finally {
    isSyncRunning = false;
  }
}

export function startEmailSyncScheduler() {
  if (syncTimer) return;
  logger.info(
    `emailSyncScheduler.js >>>> Reply Tracker started (interval: ${SYNC_INTERVAL_MS / 1000}s)`
  );
  syncTimer = setInterval(runReplyTracker, SYNC_INTERVAL_MS);
}
