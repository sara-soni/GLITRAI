import { useState, useEffect, useCallback } from "react";
import { getComfyUIStatus } from "../api/comfyui.js";
import { env } from "../config/env.js";

export function useComfyUI(pollInterval = env.pollIntervalMs) {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    try {
      const data = await getComfyUIStatus();
      setStatus(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    if (pollInterval <= 0) return undefined;
    const interval = setInterval(refresh, pollInterval);
    return () => clearInterval(interval);
  }, [refresh, pollInterval]);

  return { status, loading, error, refresh };
}
