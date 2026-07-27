import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.join(__dirname, "../../.env") });

function readNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const config = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: readNumber(process.env.PORT, 5000),

  apiPrefix: process.env.API_PREFIX || "/api/v1",

  databaseUrl: process.env.DATABASE_URL || "",
  enablePrisma:
    process.env.ENABLE_PRISMA !== "false" && Boolean(process.env.DATABASE_URL),

  geminiApiKey: process.env.GEMINI_API_KEY || "",
  geminiModel: process.env.GEMINI_MODEL || "gemini-2.5-flash",

  comfyuiUrl: process.env.COMFYUI_URL || "",
  comfyuiWorkflowPath: process.env.COMFYUI_WORKFLOW_PATH || "comfyui/comfyui_workflow_img2img_upscale.json",
  comfyuiCheckpoint: process.env.COMFYUI_CHECKPOINT || "v1-5-pruned-emaonly.safetensors",
  comfyuiDenoise: readNumber(process.env.COMFYUI_DENOISE, 0.65),
  comfyuiPollIntervalMs: readNumber(process.env.COMFYUI_POLL_INTERVAL_MS, 2000),
  comfyuiTimeoutMs: readNumber(process.env.COMFYUI_TIMEOUT_MS, 300000),

  corsOrigin: process.env.CORS_ORIGIN || "*",

  uploadMaxSizeMb: readNumber(process.env.UPLOAD_MAX_SIZE_MB, 10),
  uploadsDir: process.env.UPLOADS_DIR || "public/uploads",
  generatedDir: process.env.GENERATED_DIR || "public/generated",
};

export function isGeminiConfigured() {
  return Boolean(config.geminiApiKey && config.geminiApiKey !== "YOUR_GEMINI_API_KEY");
}

export function isComfyUIConfigured() {
  return Boolean(config.comfyuiUrl);
}
