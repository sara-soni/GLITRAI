import { useState, useEffect, useCallback } from "react";
import { getJobs, createJob } from "../api/client.js";
import { env } from "../config/env.js";

export function useJobs(pollInterval = env.pollIntervalMs) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchJobs = useCallback(async () => {
    try {
      const data = await getJobs();
      setJobs(data);
      setError(null);
    } catch (err) {
      console.error("Failed to fetch jobs:", err);
      setError(err.message);
    }
  }, []);

  const submitJob = useCallback(
    async (formData) => {
      setLoading(true);
      setError(null);
      try {
        await createJob(formData);
        await fetchJobs();
        return true;
      } catch (err) {
        setError(err.message);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [fetchJobs]
  );

  useEffect(() => {
    fetchJobs();
    if (pollInterval <= 0) return undefined;

    const interval = setInterval(fetchJobs, pollInterval);
    return () => clearInterval(interval);
  }, [fetchJobs, pollInterval]);

  return { jobs, loading, error, fetchJobs, submitJob };
}
