export async function getComfyUIStatus() {
  const res = await fetch("/comfyui/status");
  if (!res.ok) {
    throw new Error("Failed to fetch ComfyUI status");
  }
  return res.json();
}

export function getComfyUIWorkflowDownloadUrl() {
  return "/comfyui/workflow/download";
}
