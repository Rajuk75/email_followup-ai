"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { loginUser } from "../api/auth.api";
import { getDashboardPath, getSession, saveSession } from "@/lib/auth";
import { showError, showSuccess } from "@/utils/notification";

export function useLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const session = getSession();
    if (session?.accessToken && session?.user) {
      router.replace(getDashboardPath(session.user.role));
    }
  }, [router]);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await loginUser({ email, password });
      const { user, accessToken, refreshToken } = res.data;
      saveSession({ user, accessToken, refreshToken });
      showSuccess(res.message || "Login successful");
      router.replace(getDashboardPath(user.role));
    } catch (err) {
      showError(err.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  }

  return { email, setEmail, password, setPassword, loading, handleSubmit };
}
