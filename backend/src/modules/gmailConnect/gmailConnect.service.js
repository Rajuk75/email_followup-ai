import { google } from "googleapis";
import config from "../../config/config.js";
import logger from "../../utils/logger.js";
import { decryptText, encryptText } from "../../utils/crypto.js";
import { generateAccessToken, verifyAccessToken } from "../../utils/jwt.js";
import gmailConnectRepo from "./gmailConnect.repo.js";

const GMAIL_SCOPES = [
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.compose",
];

class GmailConnectService {
  createOAuthClient() {
    const { CLIENT_ID, CLIENT_SECRET, REDIRECT_URI } = config.GOOGLE;

    if (!CLIENT_ID || !CLIENT_SECRET || !REDIRECT_URI) {
      throw new Error(
        "Missing GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, or GOOGLE_REDIRECT_URI in .env"
      );
    }

    const oauth2Client = new google.auth.OAuth2(
      CLIENT_ID,
      CLIENT_SECRET,
      REDIRECT_URI
    );
    logger.debug(
      `gmailConnect.service.js >>>> OAuth2Client created (clientId: ${oauth2Client._clientId}, redirectUri: ${oauth2Client.redirectUri})`
    );
    return oauth2Client;
  }

  getGoogleAuthUrl(userId = null) {
    const oauth2Client = this.createOAuthClient();
    const state = userId ? generateAccessToken({ userId }) : undefined;

    logger.debug(
      `gmailConnect.service.js >>>> Generating Google Auth URL (userId: ${userId || "auto"})`
    );

    return oauth2Client.generateAuthUrl({
      access_type: "offline",
      prompt: "consent",
      scope: GMAIL_SCOPES,
      ...(state ? { state } : {}),
    });
  }

  async handleGoogleCallback(code, state = null) {
    let userId = null;
    if (state) {
      try {
        const decoded = verifyAccessToken(String(state));
        userId = decoded.userId || null;
      } catch {
        logger.warn("gmailConnect.service.js >>>> Invalid or expired OAuth state");
      }
    }

    logger.debug("gmailConnect.service.js >>>> Exchanging OAuth code for tokens");
    const oauth2Client = this.createOAuthClient();
    const { tokens } = await oauth2Client.getToken(String(code));
    oauth2Client.setCredentials(tokens);

    const gmail = google.gmail({ version: "v1", auth: oauth2Client });
    const profileRes = await gmail.users.getProfile({ userId: "me" });
    const emailAddress = profileRes.data.emailAddress;

    const encryptedRefreshToken = tokens.refresh_token
      ? encryptText(tokens.refresh_token)
      : null;

    const account = await gmailConnectRepo.upsertEmailAccount({
      userId,
      emailAddress,
      accessToken: tokens.access_token || null,
      encryptedRefreshToken,
      tokenExpiry: tokens.expiry_date ? new Date(tokens.expiry_date) : null,
    });

    logger.info("gmailConnect.service.js >>>> Gmail connected & saved to PostgreSQL", {
      accountId: account.id,
      emailAddress,
      hasRefreshToken: Boolean(tokens.refresh_token),
    });

    return {
      accountId: account.id,
      emailAddress,
      hasRefreshToken: Boolean(tokens.refresh_token),
    };
  }

  buildAuthorizedClient(account) {
    const oauth2Client = this.createOAuthClient();
    const refreshToken = account.encryptedRefreshToken
      ? decryptText(account.encryptedRefreshToken)
      : undefined;

    oauth2Client.setCredentials({
      access_token: account.accessToken || undefined,
      refresh_token: refreshToken,
      expiry_date: account.tokenExpiry
        ? account.tokenExpiry.getTime()
        : undefined,
    });

    oauth2Client.on("tokens", async (newTokens) => {
      try {
        if (newTokens.access_token) {
          await gmailConnectRepo.updateAccessToken(account.id, {
            accessToken: newTokens.access_token,
            tokenExpiry: newTokens.expiry_date
              ? new Date(newTokens.expiry_date)
              : null,
          });
        }
      } catch (err) {
        logger.error(
          `gmailConnect.service.js >>>> Failed to persist refreshed token: ${err.message}`
        );
      }
    });

    return oauth2Client;
  }

  async getAuthenticatedClient(userId = null) {
    const account = userId
      ? await gmailConnectRepo.getActiveAccountByUser(userId)
      : await gmailConnectRepo.getLatestActiveAccount();
    if (!account) {
      logger.debug("gmailConnect.service.js >>>> No active EmailAccount found");
      return null;
    }
    return { account, authClient: this.buildAuthorizedClient(account) };
  }

  async getAllActiveClients() {
    const accounts = await gmailConnectRepo.getActiveAccounts();
    return accounts.map((account) => ({
      account,
      authClient: this.buildAuthorizedClient(account),
    }));
  }

  async listConnectedAccounts(userId) {
    return gmailConnectRepo.listByUser(userId);
  }
}

export default new GmailConnectService();
