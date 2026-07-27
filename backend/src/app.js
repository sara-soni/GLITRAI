import "./config/env.js";
import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { config } from "./config/env.js";
import apiRoutes from "./routes/index.js";
import assignmentRoutes from "./routes/assignment.routes.js";
import comfyuiRoutes from "./routes/comfyui.routes.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const corsOptions =
  config.corsOrigin === "*"
    ? {}
    : { origin: config.corsOrigin.split(",").map((o) => o.trim()) };

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const publicUploads = path.join(__dirname, "..", config.uploadsDir);
const publicGenerated = path.join(__dirname, "..", config.generatedDir);
if (!fs.existsSync(publicUploads)) fs.mkdirSync(publicUploads, { recursive: true });
if (!fs.existsSync(publicGenerated)) fs.mkdirSync(publicGenerated, { recursive: true });

app.use("/uploads", express.static(publicUploads));
app.use("/generated", express.static(publicGenerated));

// Assignment 1 spec routes: POST /generate, GET /jobs/:id, GET /health
app.use(assignmentRoutes);

// Assignment 2 ComfyUI routes
app.use("/comfyui", comfyuiRoutes);
app.get("/comfyui_workflow_img2img_upscale.json", (req, res) => {
  res.redirect("/comfyui/workflow/download");
});

// Versioned REST API
app.use(config.apiPrefix, apiRoutes);

// Serve React frontend in production
const frontendDist = path.join(__dirname, "../public/app");
if (config.nodeEnv === "production" && fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.use((req, res, next) => {
    if (req.method !== "GET") return next();
    if (
      req.path.startsWith("/api") ||
      req.path.startsWith("/uploads") ||
      req.path.startsWith("/generated") ||
      req.path.startsWith("/health") ||
      req.path.startsWith("/jobs") ||
      req.path.startsWith("/generate")
    ) {
      return next();
    }
    res.sendFile(path.join(frontendDist, "index.html"));
  });
} else if (fs.existsSync(path.join(__dirname, "../public/index.html"))) {
  app.use(express.static(path.join(__dirname, "../public")));
}

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
