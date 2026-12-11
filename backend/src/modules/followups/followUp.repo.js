import prisma from "../../db/prisma.js";

class FollowUpRepo {
  async listByUser(userId, status) {
    return prisma.followUp.findMany({
      where: {
        userId,
        ...(status ? { status } : {}),
      },
      include: {
        thread: {
          select: {
            id: true,
            gmailThreadId: true,
            subject: true,
            aiSummary: true,
            category: true,
            priority: true,
          },
        },
      },
      orderBy: { dueAt: "asc" },
    });
  }

  async create({ userId, threadId, dueAt, aiDraftReply }) {
    return prisma.followUp.create({
      data: {
        userId,
        threadId,
        dueAt: new Date(dueAt),
        aiDraftReply: aiDraftReply || null,
      },
    });
  }

  async findByIdAndUser(id, userId) {
    return prisma.followUp.findFirst({
      where: { id, userId },
    });
  }

  async updateStatus(id, data) {
    return prisma.followUp.update({
      where: { id },
      data,
    });
  }
}

export default new FollowUpRepo();
