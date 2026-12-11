"use client";

import { useEffect, useState } from "react";
import { getServerHealth } from "../api/admin.api";

export function useAdminDashboard() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    getServerHealth().then(setHealth);
  }, []);

  return { health };
}
