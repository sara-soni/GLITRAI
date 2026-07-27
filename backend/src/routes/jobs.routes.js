import express from "express";
import upload from "../middleware/upload.js";
import {
  createJobHandler,
  listJobsHandler,
  getJobHandler,
} from "../controllers/jobs.controller.js";

const router = express.Router();

router.get("/", listJobsHandler);
router.post("/", upload.single("image"), createJobHandler);
router.get("/:id", getJobHandler);

export default router;
