"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getDashboardPath, getSession } from "@/lib/auth";

export default function ProtectedRoute({ allowedRoles, children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const session = getSession();
    if (!session?.accessToken || !session?.user) {
      router.replace("/login");
      return;
    }

    if (allowedRoles && !allowedRoles.includes(session.user.role)) {
      router.replace(getDashboardPath(session.user.role));
      return;
    }

    setUser(session.user);
  }, [allowedRoles, router]);

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-500">
        <p className="text-sm font-medium">Checking access...</p>
      </div>
    );
  }

  return typeof children === "function" ? children(user) : children;
}
