import callApi from "@/api/callApi";
import { showNotification } from "@/utils/notification";

export async function getConnectedAccounts() {
  try {
    return await callApi({
      endpoint: "gmail/accounts",
      method: "GET",
    });
  } catch (error) {
    showNotification(error.message, "error");
    throw error;
  }
}

export async function getTrackedMailsSummary() {
  try {
    return await callApi({
      endpoint: "gmail/tracked-mails",
      method: "GET",
    });
  } catch (error) {
    showNotification(error.message, "error");
    throw error;
  }
}
