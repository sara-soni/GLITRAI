import { createJob, getJobById, getAllJobs } from "../services/jobService.js";

export async function createJobHandler(req, res, next) {
  try {
    const productName = req.body.productName || req.body.product_name;
    const description = req.body.description || req.body.product_description;
    const imageUrl = req.body.imageUrl || req.body.product_image;

    if (!productName) {
      return res.status(400).json({
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "productName is required",
        },
      });
    }

    let imagePath = null;
    if (req.file) {
      imagePath = `/uploads/${req.file.filename}`;
    } else if (imageUrl) {
      imagePath = imageUrl;
    }

    const job = await createJob({
      productName,
      description: description || "",
      imagePath,
    });

    res.status(201).json({
      success: true,
      data: job,
    });
  } catch (err) {
    next(err);
  }
}

export async function listJobsHandler(req, res, next) {
  try {
    const jobs = await getAllJobs();
    res.json({
      success: true,
      data: jobs,
      meta: { count: jobs.length },
    });
  } catch (err) {
    next(err);
  }
}

export async function getJobHandler(req, res, next) {
  try {
    const job = await getJobById(req.params.id);
    if (!job) {
      return res.status(404).json({
        success: false,
        error: {
          code: "NOT_FOUND",
          message: "Job not found",
        },
      });
    }

    res.json({
      success: true,
      data: job,
    });
  } catch (err) {
    next(err);
  }
}
