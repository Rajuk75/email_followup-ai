const STORAGE_KEY = "email_ai_session";

export function saveSession({ user, accessToken, refreshToken }) {
  if (typeof window === "undefined") return;
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ user, accessToken, refreshToken })
  );
}

export function getSession() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}

export function getDashboardPath(role) {
  return role === "admin" ? "/admin/dashboard" : "/dashboard";
}
