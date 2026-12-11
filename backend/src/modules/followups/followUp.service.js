import followUpRepo from "./followUp.repo.js";

class FollowUpService {
  async getFollowUps(userId, status) {
    return followUpRepo.listByUser(userId, status);
  }

  async createFollowUp(userId, { threadId, dueAt, aiDraftReply }) {
    return followUpRepo.create({ userId, threadId, dueAt, aiDraftReply });
  }

  async resolveFollowUp(id, userId) {
    const existing = await followUpRepo.findByIdAndUser(id, userId);
    if (!existing) {
      const err = new Error("Follow-up not found");
      err.status = 404;
      throw err;
    }
    return followUpRepo.updateStatus(id, { status: "resolved" });
  }

  async snoozeFollowUp(id, userId, days = 2) {
    const existing = await followUpRepo.findByIdAndUser(id, userId);
    if (!existing) {
      const err = new Error("Follow-up not found");
      err.status = 404;
      throw err;
    }
    const nextDue = new Date(Date.now() + Number(days) * 24 * 60 * 60 * 1000);
    return followUpRepo.updateStatus(id, {
      status: "snoozed",
      dueAt: nextDue,
    });
  }
}

export default new FollowUpService();
