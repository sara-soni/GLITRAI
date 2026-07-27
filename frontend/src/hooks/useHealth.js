import { useState, useEffect, useCallback } from "react";
import { getHealth } from "../api/client.js";
import { env } from "../config/env.js";

export function useHealth(pollInterval = env.pollIntervalMs) {
  const [healthStatus, setHealthStatus] = useState("Checking...");

  const checkHealth = useCallback(async () => {
    try {
      const payload = await getHealth();
      if (payload.status === "OK" || payload.data?.status === "OK") {
        setHealthStatus("Backend Online");
      } else {
        setHealthStatus("Backend Error");
      }
    } catch {
      setHealthStatus("Backend Offline");
    }
  }, []);

  useEffect(() => {
    checkHealth();
    if (pollInterval <= 0) return undefined;

    const interval = setInterval(checkHealth, pollInterval);
    return () => clearInterval(interval);
  }, [checkHealth, pollInterval]);

  return { healthStatus, checkHealth };
}
