import { createJob, getJobById, getAllJobs } from "../services/jobService.js";

function formatJob(job) {
  return {
    id: job.id,
    jobId: job.id,
    status: job.status,
    productName: job.productName,
    description: job.description,
    imagePath: job.imagePath,
    prompt: job.prompt,
    outputImage: job.outputImage,
    error: job.error,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
  };
}

export async function assignmentCreateJob(req, res, next) {
  try {
    const productName = req.body.productName || req.body.product_name;
    const description = req.body.description || req.body.product_description;
    const imageUrl = req.body.imageUrl || req.body.product_image;

    if (!productName) {
      return res.status(400).json({ error: "productName is required" });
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
      ...formatJob(job),
      message: "Job created successfully",
    });
  } catch (err) {
    next(err);
  }
}

export async function assignmentListJobs(req, res, next) {
  try {
    const jobs = await getAllJobs();
    res.json(jobs.map(formatJob));
  } catch (err) {
    next(err);
  }
}

export async function assignmentGetJob(req, res, next) {
  try {
    const job = await getJobById(req.params.id);
    if (!job) {
      return res.status(404).json({ error: "Job not found" });
    }
    res.json(formatJob(job));
  } catch (err) {
    next(err);
  }
}
