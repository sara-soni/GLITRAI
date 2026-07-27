import express from "express";
import upload from "../middleware/upload.js";
import {
  assignmentCreateJob,
  assignmentGetJob,
  assignmentListJobs,
} from "../controllers/assignment.controller.js";
import { assignmentHealth } from "../controllers/health.controller.js";

const router = express.Router();

router.get("/health", assignmentHealth);
router.post("/generate", upload.single("image"), assignmentCreateJob);
router.get("/jobs", assignmentListJobs);
router.get("/jobs/:id", assignmentGetJob);

export default router;
