import axios from "axios";
import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { fileURLToPath } from "url";
import { config } from "../config/env.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.join(__dirname, "../..");
const PROJECT_ROOT = path.join(BACKEND_ROOT, "..");
const GENERATED_DIR = path.join(BACKEND_ROOT, config.generatedDir);

const DEFAULT_NEGATIVE_PROMPT =
  "blurry, oversaturated, low quality, distorted shapes, noise, bad lighting, watermark, text, out of frame";

function normalizeComfyUrl(url) {
  return url.replace(/\/+$/, "");
}

function getWorkflowPath() {
  if (path.isAbsolute(config.comfyuiWorkflowPath)) {
    return config.comfyuiWorkflowPath;
  }
  return path.join(PROJECT_ROOT, config.comfyuiWorkflowPath);
}

export function getWorkflowFilePath() {
  return getWorkflowPath();
}

export function loadWorkflowTemplate() {
  const workflowPath = getWorkflowPath();
  if (!fs.existsSync(workflowPath)) {
    throw new Error(`ComfyUI workflow not found at ${workflowPath}`);
  }
  return JSON.parse(fs.readFileSync(workflowPath, "utf-8"));
}

export async function checkComfyUIConnection(comfyUrl = config.comfyuiUrl) {
  if (!comfyUrl) {
    return { connected: false, message: "COMFYUI_URL is not configured" };
  }

  try {
    const baseUrl = normalizeComfyUrl(comfyUrl);
    const response = await axios.get(`${baseUrl}/system_stats`, { timeout: 8000 });
    return {
      connected: true,
      message: "ComfyUI instance is reachable",
      url: baseUrl,
      stats: response.data,
    };
  } catch (err) {
    return {
      connected: false,
      message: err.message || "ComfyUI instance unreachable",
      url: comfyUrl,
    };
  }
}

async function uploadReferenceImage(baseUrl, referenceFilePath) {
  const fileBuffer = fs.readFileSync(referenceFilePath);
  const filename = path.basename(referenceFilePath);
  const formData = new FormData();
  formData.append("image", new Blob([fileBuffer]), filename);
  formData.append("overwrite", "true");

  const response = await fetch(`${baseUrl}/upload/image`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(`ComfyUI upload failed (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  if (!data?.name) {
    throw new Error("ComfyUI image upload did not return a filename");
  }

  return data.name;
}

function buildWorkflow(prompt, uploadedImageName) {
  const workflow = loadWorkflowTemplate();

  if (workflow["1"]?.class_type === "LoadImage") {
    workflow["1"].inputs.image = uploadedImageName;
  }

  if (workflow["2"]?.class_type === "CLIPTextEncode") {
    workflow["2"].inputs.text = prompt;
  }

  if (workflow["3"]?.class_type === "CLIPTextEncode") {
    workflow["3"].inputs.text = DEFAULT_NEGATIVE_PROMPT;
  }

  if (workflow["4"]?.class_type === "CheckpointLoaderSimple") {
    workflow["4"].inputs.ckpt_name = config.comfyuiCheckpoint;
  }

  if (workflow["6"]?.class_type === "KSampler") {
    workflow["6"].inputs.seed = Math.floor(Math.random() * 1_000_000_000);
    workflow["6"].inputs.denoise = config.comfyuiDenoise;
  }

  return workflow;
}

async function queuePrompt(baseUrl, workflow) {
  const clientId = randomUUID();
  const response = await axios.post(
    `${baseUrl}/prompt`,
    { prompt: workflow, client_id: clientId },
    { timeout: 30000 }
  );

  if (response.data?.node_errors && Object.keys(response.data.node_errors).length > 0) {
    throw new Error(`ComfyUI node errors: ${JSON.stringify(response.data.node_errors)}`);
  }

  if (!response.data?.prompt_id) {
    throw new Error("ComfyUI did not return a prompt_id");
  }

  return response.data.prompt_id;
}

async function waitForCompletion(baseUrl, promptId) {
  const started = Date.now();

  while (Date.now() - started < config.comfyuiTimeoutMs) {
    const response = await axios.get(`${baseUrl}/history/${promptId}`, { timeout: 15000 });
    const entry = response.data?.[promptId];

    if (entry?.outputs) {
      return entry.outputs;
    }

    await sleep(config.comfyuiPollIntervalMs);
  }

  throw new Error(`ComfyUI generation timed out after ${config.comfyuiTimeoutMs}ms`);
}

function extractOutputImage(outputs) {
  for (const nodeOutput of Object.values(outputs)) {
    if (nodeOutput?.images?.length) {
      return nodeOutput.images[0];
    }
  }
  return null;
}

async function downloadOutputImage(baseUrl, imageMeta, outputFilename) {
  const response = await axios.get(`${baseUrl}/view`, {
    params: {
      filename: imageMeta.filename,
      subfolder: imageMeta.subfolder || "",
      type: imageMeta.type || "output",
    },
    responseType: "arraybuffer",
    timeout: 60000,
  });

  const outputPath = path.join(GENERATED_DIR, outputFilename);
  fs.writeFileSync(outputPath, response.data);
  return `/generated/${outputFilename}`;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function generateViaComfyUI(prompt, referenceFilePath, productName = "Product") {
  if (!config.comfyuiUrl) {
    return null;
  }

  if (!referenceFilePath || !fs.existsSync(referenceFilePath)) {
    throw new Error("ComfyUI Img2Img requires a local reference image file");
  }

  const baseUrl = normalizeComfyUrl(config.comfyuiUrl);
  console.log(`[ComfyUI] Uploading reference image for ${productName}...`);

  const uploadedName = await uploadReferenceImage(baseUrl, referenceFilePath);
  const workflow = buildWorkflow(prompt, uploadedName);
  const promptId = await queuePrompt(baseUrl, workflow);

  console.log(`[ComfyUI] Queued prompt ${promptId}, waiting for Img2Img + upscale...`);
  const outputs = await waitForCompletion(baseUrl, promptId);
  const imageMeta = extractOutputImage(outputs);

  if (!imageMeta) {
    throw new Error("ComfyUI completed but no output image was found");
  }

  const ext = path.extname(imageMeta.filename) || ".png";
  const outputFilename = `comfy_${Date.now()}_${Math.random().toString(36).substring(2, 8)}${ext}`;
  const publicPath = await downloadOutputImage(baseUrl, imageMeta, outputFilename);

  console.log(`[ComfyUI] Saved output to ${publicPath}`);
  return publicPath;
}

export function resolveLocalReferencePath(referenceImagePath) {
  if (!referenceImagePath) return null;

  if (referenceImagePath.startsWith("/uploads/")) {
    const localPath = path.join(BACKEND_ROOT, config.uploadsDir, path.basename(referenceImagePath));
    return fs.existsSync(localPath) ? localPath : null;
  }

  if (referenceImagePath.startsWith("http://") || referenceImagePath.startsWith("https://")) {
    return null;
  }

  const absolutePath = path.isAbsolute(referenceImagePath)
    ? referenceImagePath
    : path.join(BACKEND_ROOT, referenceImagePath);

  return fs.existsSync(absolutePath) ? absolutePath : null;
}
