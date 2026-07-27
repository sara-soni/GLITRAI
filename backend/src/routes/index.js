import express from "express";
import healthRoutes from "./health.routes.js";
import jobsRoutes from "./jobs.routes.js";
import comfyuiRoutes from "./comfyui.routes.js";

const router = express.Router();

router.use("/health", healthRoutes);
router.use("/jobs", jobsRoutes);
router.use("/comfyui", comfyuiRoutes);

export default router;
