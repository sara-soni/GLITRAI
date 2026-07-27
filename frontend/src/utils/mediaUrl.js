import { env } from "../config/env.js";

export function resolveMediaUrl(value) {
  if (!value) return value;

  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  if (value.startsWith("/")) {
    const baseUrl = (env.backendUrl || window.location.origin).replace(/\/$/, "");
    return `${baseUrl}${value}`;
  }

  return value;
}
