import prisma from "../../db/prisma.js";
import logger from "../../utils/logger.js";

class GmailConnectRepo {
  async upsertEmailAccount({
    userId,
    emailAddress,
    accessToken,
    encryptedRefreshToken,
    tokenExpiry,
  }) {
    let targetUserId = userId;
    if (!targetUserId) {
      const user = await prisma.user.upsert({
        where: { email: emailAddress },
        update: {},
        create: { email: emailAddress },
      });
      targetUserId = user.id;
    }

    const account = await prisma.emailAccount.upsert({
      where: {
        userId_emailAddress: {
          userId: targetUserId,
          emailAddress,
        },
      },
      update: {
        accessToken,
        tokenExpiry,
        status: "active",
        ...(encryptedRefreshToken ? { encryptedRefreshToken } : {}),
      },
      create: {
        userId: targetUserId,
        provider: "gmail",
        emailAddress,
        accessToken,
        encryptedRefreshToken,
        tokenExpiry,
        status: "active",
      },
    });

    logger.debug(
      `gmailConnect.repo.js >>>> Saved EmailAccount (id: ${account.id}, userId: ${targetUserId}, email: ${emailAddress})`
    );
    return account;
  }

  async getLatestActiveAccount() {
    return prisma.emailAccount.findFirst({
      where: { status: "active" },
      orderBy: { updatedAt: "desc" },
    });
  }

  async getActiveAccountByUser(userId) {
    return prisma.emailAccount.findFirst({
      where: { userId, status: "active" },
      orderBy: { updatedAt: "desc" },
    });
  }

  async getActiveAccounts() {
    return prisma.emailAccount.findMany({
      where: { status: "active" },
      orderBy: { updatedAt: "desc" },
    });
  }

  async listByUser(userId) {
    return prisma.emailAccount.findMany({
      where: { userId },
      select: {
        id: true,
        provider: true,
        emailAddress: true,
        status: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: "desc" },
    });
  }

  async updateAccessToken(accountId, { accessToken, tokenExpiry }) {
    await prisma.emailAccount.update({
      where: { id: accountId },
      data: { accessToken, tokenExpiry },
    });
    logger.debug(
      `gmailConnect.repo.js >>>> Updated refreshed access_token for account ${accountId}`
    );
  }
}

export default new GmailConnectRepo();
