import { env } from "../config/env.js";

class ApiError extends Error {
  constructor(message, status, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function apiUrl(path) {
  const base = env.apiBase.replace(/\/$/, "");
  return base ? `${base}${path}` : path;
}

async function parseResponse(res) {
  const payload = await res.json().catch(() => null);

  if (!res.ok) {
    const message = payload?.error?.message || payload?.error || "Request failed";
    throw new ApiError(message, res.status, payload?.error?.code || "REQUEST_FAILED");
  }

  return payload;
}

export async function getHealth() {
  const res = await fetch(apiUrl("/health"));
  return parseResponse(res);
}

export async function getJobs() {
  const res = await fetch(apiUrl("/jobs"));
  const payload = await parseResponse(res);
  return Array.isArray(payload) ? payload : payload.data;
}

export async function getJob(id) {
  const res = await fetch(apiUrl(`/jobs/${id}`));
  const payload = await parseResponse(res);
  return payload.data ?? payload;
}

export async function createJob(formData) {
  const res = await fetch(apiUrl("/generate"), {
    method: "POST",
    body: formData,
  });
  const payload = await parseResponse(res);
  return payload.data ?? payload;
}

export { ApiError };
