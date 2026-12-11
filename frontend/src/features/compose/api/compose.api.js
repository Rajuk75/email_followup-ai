import callApi from "@/api/callApi";

export async function sendTrackedMail(payload) {
  const res = await callApi({
    endpoint: "gmail/send",
    method: "POST",
    body: payload,
  });
  return res.data;
}
