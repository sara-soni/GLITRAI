import {
  checkComfyUIConnection,
  loadWorkflowTemplate,
  getWorkflowFilePath,
} from "../services/comfyuiService.js";
import { config, isComfyUIConfigured } from "../config/env.js";

export async function getComfyUIStatus(req, res) {
  if (!isComfyUIConfigured()) {
    return res.json({
      configured: false,
      connected: false,
      message: "Set COMFYUI_URL in backend/.env to connect Assignment 1 with ComfyUI",
      workflow: {
        type: "Img2Img + UpscaleImageBy",
        nodes: ["LoadImage", "CLIPTextEncode", "VAEEncode", "KSampler", "UpscaleImageBy", "SaveImage"],
      },
    });
  }

  const status = await checkComfyUIConnection();
  res.json({
    configured: true,
    connected: status.connected,
    message: status.message,
    url: status.url,
    workflow: {
      type: "Img2Img + UpscaleImageBy",
      denoise: config.comfyuiDenoise,
      upscale: "2.0x bicubic",
      checkpoint: config.comfyuiCheckpoint,
    },
  });
}

export function getComfyUIWorkflow(req, res) {
  try {
    res.json(loadWorkflowTemplate());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export function downloadComfyUIWorkflow(req, res) {
  try {
    loadWorkflowTemplate();
    res.download(getWorkflowFilePath(), "comfyui_workflow_img2img_upscale.json");
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
