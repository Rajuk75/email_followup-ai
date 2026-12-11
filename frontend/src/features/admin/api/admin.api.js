import callApi from "@/api/callApi";

export async function getServerHealth() {
  return callApi({
    endpoint: "health",
    method: "GET",
    skipVersionPrefix: true,
  })
    .then((r) => r.data)
    .catch(() => ({ success: false }));
}
