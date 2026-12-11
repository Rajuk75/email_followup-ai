import reminderRepo from "./reminder.repo.js";

class ReminderService {
  async getReminders(userId, status) {
    return reminderRepo.listByUser(userId, status);
  }

  async createReminder(userId, { threadId, title, remindAt, channel }) {
    return reminderRepo.create({ userId, threadId, title, remindAt, channel });
  }

  async completeReminder(id, userId) {
    const existing = await reminderRepo.findByIdAndUser(id, userId);
    if (!existing) {
      const err = new Error("Reminder not found");
      err.status = 404;
      throw err;
    }
    return reminderRepo.markDone(id);
  }

  async deleteReminder(id, userId) {
    const existing = await reminderRepo.findByIdAndUser(id, userId);
    if (!existing) {
      const err = new Error("Reminder not found");
      err.status = 404;
      throw err;
    }
    return reminderRepo.remove(id);
  }
}

export default new ReminderService();
