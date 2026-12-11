import axios from "axios";
import { clearSession, getSession } from "@/lib/auth";

export const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
const API_URL = BASE_URL.endsWith("/v1") ? BASE_URL : `${BASE_URL}/v1`;

let isRedirecting401 = false;

export default async function callApi({
  endpoint,
  method = "GET",
  body,
  responseType = "json",
  skipVersionPrefix = false,
}) {
  try {
    const session = getSession();
    const headers = {};

    if (session?.accessToken) {
      headers.Authorization = `Bearer ${session.accessToken}`;
    }

    if (body && !(body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
    }

    const cleanEndpoint = endpoint.startsWith("/") ? endpoint.slice(1) : endpoint;
    const baseUrl = skipVersionPrefix ? BASE_URL : API_URL;

    const response = await axios({
      url: `${baseUrl}/${cleanEndpoint}`,
      method,
      data: body,
      headers,
      withCredentials: true,
      responseType,
      timeout: 300000,
    });

    return response;
  } catch (e) {
    const rawData = e.response?.data?.data;
    const errorMsg =
      e.response?.data?.message ||
      (typeof rawData === "string" ? rawData : rawData?.message) ||
      e.response?.data?.error ||
      "API CALL Failed";

    if (e.response?.status === 401 && typeof window !== "undefined") {
      clearSession();

      if (!isRedirecting401 && window.location.pathname !== "/login") {
        isRedirecting401 = true;
        setTimeout(() => {
          isRedirecting401 = false;
          window.location.href = "/login";
        }, 1000);
      }
    }

    throw new Error(errorMsg);
  }
}
