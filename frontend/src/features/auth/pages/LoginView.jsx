"use client";

import LoginForm from "../components/LoginForm";
import { useLogin } from "../hooks/useLogin";

export default function LoginView() {
  const { email, setEmail, password, setPassword, loading, handleSubmit } =
    useLogin();

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-slate-900">
            Email AI Assistant
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Sign in to manage follow-ups &amp; reminders
          </p>
        </div>

        <LoginForm
          email={email}
          setEmail={setEmail}
          password={password}
          setPassword={setPassword}
          loading={loading}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
