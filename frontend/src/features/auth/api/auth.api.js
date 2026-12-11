import callApi from "@/api/callApi";

export async function loginUser({ email, password }) {
  const res = await callApi({
    endpoint: "auth/login",
    method: "POST",
    body: { email, password },
  });
  return res.data;
}
