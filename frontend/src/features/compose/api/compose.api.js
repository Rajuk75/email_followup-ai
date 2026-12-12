import callApi from "@/api/callApi";

export async function sendTrackedMail(payload) {
  const res = await callApi({
    endpoint: "gmail/send",
    method: "POST",
    body: payload,
  });
  return res.data;
}

export async function draftEmailWithAi(payload) {
  const res = await callApi({
    endpoint: "ai/draft-email",
    method: "POST",
    body: payload,
  });
  return res.data;
}
