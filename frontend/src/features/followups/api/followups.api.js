import callApi from "@/api/callApi";

export const DUMMY_FOLLOWUPS = [
  {
    id: "f1",
    recipient: "rohan@acme.in",
    subject: "Quotation for Website Redesign",
    dueAt: "Due Today",
    status: "pending",
    aiDraftReply:
      "Hi Rohan, just following up on the quotation I shared 2 days ago. Let me know if you have any questions!",
  },
  {
    id: "f2",
    recipient: "hr@startup.io",
    subject: "Invoice #1042 Payment Status",
    dueAt: "Due Tomorrow",
    status: "pending",
    aiDraftReply:
      "Hi Team, checking in on Invoice #1042 sent earlier this week. Please let me know the expected clearance date.",
  },
];

export async function getFollowUps() {
  try {
    const res = await callApi({ endpoint: "followups", method: "GET" });
    return res.data?.followUps?.length ? res.data.followUps : DUMMY_FOLLOWUPS;
  } catch {
    return DUMMY_FOLLOWUPS;
  }
}

export async function resolveFollowUp(id) {
  return callApi({ endpoint: `followups/${id}/resolve`, method: "PATCH" });
}

export async function snoozeFollowUp(id, days = 2) {
  return callApi({
    endpoint: `followups/${id}/snooze`,
    method: "PATCH",
    body: { days },
  });
}
