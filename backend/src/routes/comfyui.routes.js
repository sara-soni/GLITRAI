import express from "express";
import {
  getComfyUIStatus,
  getComfyUIWorkflow,
  downloadComfyUIWorkflow,
} from "../controllers/comfyui.controller.js";

const router = express.Router();

router.get("/status", getComfyUIStatus);
router.get("/workflow", getComfyUIWorkflow);
router.get("/workflow/download", downloadComfyUIWorkflow);

export default router;
