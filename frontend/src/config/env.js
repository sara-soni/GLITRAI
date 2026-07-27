export const env = {
  apiBase: import.meta.env.VITE_API_BASE || import.meta.env.VITE_BACKEND_URL || "http://localhost:5000",
  backendUrl: import.meta.env.VITE_BACKEND_URL || "http://localhost:5000",
  devPort: Number(import.meta.env.VITE_DEV_PORT) || 3000,
  pollIntervalMs: Number(import.meta.env.VITE_POLL_INTERVAL_MS) || 3000,
};
