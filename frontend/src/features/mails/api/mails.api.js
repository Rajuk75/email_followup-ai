import callApi from "@/api/callApi";

export const DUMMY_TRACKED_MAILS = [
  {
    id: "t1",
    to: "rohan@acme.in",
    subject: "Quotation for Website Redesign",
    status: "waiting_for_reply",
    sentAt: "2 days ago",
    followUpDue: "Today",
    aiSummary: "Sent pricing & timeline. Waiting for Rohan's approval.",
    messages: [
      {
        id: "m1",
        from: "You",
        text: "Hi Rohan, please find the quotation attached. Let me know your thoughts!",
        time: "Dec 4, 11:00 AM",
      },
    ],
  },
  {
    id: "t2",
    to: "priya@techcorp.com",
    subject: "API Integration Demo",
    status: "needs_reply",
    sentAt: "3 days ago",
    followUpDue: "Replied",
    aiSummary: "Priya asked if we can reschedule the demo to Tuesday 4 PM.",
    messages: [
      {
        id: "m2",
        from: "You",
        text: "Hi Priya, can we connect tomorrow for the API demo?",
        time: "Dec 3, 10:15 AM",
      },
      {
        id: "m3",
        from: "Priya Sharma",
        text: "Hey! Tomorrow is packed—can we do Tuesday 4 PM instead?",
        time: "Dec 5, 2:30 PM",
      },
    ],
  },
];

export async function getTrackedMails() {
  try {
    const res = await callApi({ endpoint: "gmail/tracked-mails", method: "GET" });
    return res.data?.mails || DUMMY_TRACKED_MAILS;
  } catch {
    return DUMMY_TRACKED_MAILS;
  }
}

export async function replyToTrackedMail(payload) {
  const res = await callApi({
    endpoint: "gmail/reply",
    method: "POST",
    body: payload,
  });
  return res.data;
}

export async function generateAiReply(threadId) {
  const res = await callApi({
    endpoint: "ai/generate-reply",
    method: "POST",
    body: { threadId },
  });
  return res.data;
}
