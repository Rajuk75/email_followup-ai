"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getDashboardPath, getSession } from "@/lib/auth";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const session = getSession();
    if (!session?.accessToken || !session?.user) {
      router.replace("/login");
      return;
    }
    router.replace(getDashboardPath(session.user.role));
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-600">
      <p className="text-sm font-medium">Loading...</p>
    </div>
  );
}
