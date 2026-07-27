import { useComfyUI } from "../hooks/useComfyUI.js";
import { getComfyUIWorkflowDownloadUrl } from "../api/comfyui.js";

const WORKFLOW_NODES = [
  { name: "LoadImage", detail: "Loads the product reference image" },
  { name: "CLIPTextEncode", detail: "Encodes LLM positive + negative prompts" },
  { name: "VAEEncode", detail: "Converts reference image to latent space" },
  { name: "KSampler", detail: "Img2Img denoise ~0.65 — preserves product structure" },
  { name: "UpscaleImageBy", detail: "2x bicubic upscaler for crisp studio detail" },
  { name: "SaveImage", detail: "Exports final creative asset" },
];

export default function ComfyUIPage() {
  const { status, loading, error } = useComfyUI();

  const connectionLabel = loading
    ? "Checking ComfyUI..."
    : status?.connected
      ? "ComfyUI Connected"
      : status?.configured
        ? "ComfyUI Unreachable"
        : "ComfyUI Not Configured";

  const connectionClass = status?.connected
    ? "badge badge-completed"
    : status?.configured
      ? "badge badge-pending"
      : "badge badge-processing";

  return (
    <div className="card">
      <div className="card-title">
        <span>Assignment 2: ComfyUI Img2Img + Upscaler</span>
        <span className={connectionClass}>{connectionLabel}</span>
      </div>

      <p style={{ color: "#9ca3af", marginBottom: "1rem" }}>
        Open-source ComfyUI workflow for product image generation using a reference image and
        LLM-generated text prompt. When connected, Assignment 1 jobs automatically route through
        this Img2Img + upscaler pipeline.
      </p>

      {error && (
        <div className="prompt-box" style={{ marginBottom: "1rem" }}>
          Failed to load ComfyUI status: {error}
        </div>
      )}

      {status && (
        <div style={{ background: "rgba(0,0,0,0.45)", padding: "1rem", borderRadius: "12px", marginBottom: "1.25rem" }}>
          <div style={{ color: "#a5b4fc", fontWeight: 700, marginBottom: "0.5rem" }}>Integration Status</div>
          <ul style={{ color: "#9ca3af", paddingLeft: "1.25rem", lineHeight: 1.8, margin: 0 }}>
            <li>Configured: {status.configured ? "Yes" : "No — set COMFYUI_URL in backend/.env"}</li>
            <li>Connected: {status.connected ? "Yes" : "No"}</li>
            {status.url && <li>URL: {status.url}</li>}
            {status.message && <li>{status.message}</li>}
            {status.workflow && (
              <li>
                Workflow: {status.workflow.type} (denoise {status.workflow.denoise}, {status.workflow.upscale})
              </li>
            )}
          </ul>
        </div>
      )}

      <div style={{ background: "rgba(0,0,0,0.5)", padding: "1.5rem", borderRadius: "12px", marginBottom: "1.25rem" }}>
        <h4 style={{ color: "#a5b4fc", marginBottom: "0.75rem" }}>Workflow Nodes</h4>
        <ul style={{ color: "#9ca3af", paddingLeft: "1.25rem", lineHeight: 1.8, margin: 0 }}>
          {WORKFLOW_NODES.map((node) => (
            <li key={node.name}>
              <code>{node.name}</code>: {node.detail}
            </li>
          ))}
        </ul>
      </div>

      <div style={{ background: "rgba(0,0,0,0.5)", padding: "1.5rem", borderRadius: "12px", marginBottom: "1.25rem" }}>
        <h4 style={{ color: "#a5b4fc", marginBottom: "0.75rem" }}>Setup on Google Colab (Free GPU)</h4>
        <ol style={{ color: "#9ca3af", paddingLeft: "1.25rem", lineHeight: 1.9, margin: 0 }}>
          <li>Open <code>Colab-ComfyUI.ipynb</code> in Google Colab with GPU runtime</li>
          <li>Run all cells — installs ComfyUI, downloads checkpoint, starts ngrok tunnel</li>
          <li>Copy the public ngrok URL from the notebook output</li>
          <li>Set <code>COMFYUI_URL=https://your-ngrok-url</code> in <code>backend/.env</code></li>
          <li>Import the workflow JSON into ComfyUI or let the backend send it via API</li>
          <li>Submit a job with a product reference image on the Generator tab</li>
        </ol>
      </div>

      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
        <a
          href={getComfyUIWorkflowDownloadUrl()}
          download
          className="btn-preset"
          style={{ textDecoration: "none", display: "inline-block" }}
        >
          Download Workflow JSON
        </a>
        <a
          href="/comfyui/workflow"
          target="_blank"
          rel="noreferrer"
          className="btn-preset"
          style={{ textDecoration: "none", display: "inline-block" }}
        >
          View Workflow API
        </a>
      </div>
    </div>
  );
}
