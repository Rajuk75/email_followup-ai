import callApi from "@/api/callApi";

export const DUMMY_REMINDERS = [
  {
    id: "r1",
    title: "Call Rohan if quotation not approved by 5 PM",
    remindAt: "Today, 5:00 PM",
    status: "pending",
  },
  {
    id: "r2",
    title: "Send API documentation to Priya",
    remindAt: "Tomorrow, 10:00 AM",
    status: "pending",
  },
];

export async function getReminders() {
  try {
    const res = await callApi({ endpoint: "get-all-reminders", method: "GET" });
    return res.data?.reminders?.length ? res.data.reminders : DUMMY_REMINDERS;
  } catch {
    return DUMMY_REMINDERS;
  }
}

export async function createReminder(payload) {
  return callApi({
    endpoint: "create-reminder",
    method: "POST",
    body: payload,
  });
}

export async function completeReminder(id) {
  return callApi({ endpoint: `complete-reminder/${id}`, method: "PATCH" });
}

export async function deleteReminder(id) {
  return callApi({ endpoint: `delete-reminder/${id}`, method: "DELETE" });
}
