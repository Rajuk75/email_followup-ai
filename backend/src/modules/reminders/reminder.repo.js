import prisma from "../../db/prisma.js";

class ReminderRepo {
  async listByUser(userId, status) {
    return prisma.reminder.findMany({
      where: {
        userId,
        ...(status ? { status } : {}),
      },
      orderBy: { remindAt: "asc" },
    });
  }

  async create({ userId, threadId, title, remindAt, channel }) {
    return prisma.reminder.create({
      data: {
        userId,
        threadId: threadId || null,
        title,
        remindAt: new Date(remindAt),
        channel: channel || "dashboard",
      },
    });
  }

  async findByIdAndUser(id, userId) {
    return prisma.reminder.findFirst({
      where: { id, userId },
    });
  }

  async markDone(id) {
    return prisma.reminder.update({
      where: { id },
      data: { status: "done" },
    });
  }

  async remove(id) {
    return prisma.reminder.delete({
      where: { id },
    });
  }
}

export default new ReminderRepo();
